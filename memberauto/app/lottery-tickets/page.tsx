"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { usePageSessionKeepAlive } from "@/hooks/useSessionKeepAlive";
import {
  Clock,
  CheckCircle,
  XCircle,
  Trophy,
  Search,
  RefreshCw,
  ArrowLeft,
  Calendar,
  DollarSign,
  FileText,
  Loader2,
  Filter,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { betService } from "@/services/bet";

interface TicketItem {
  type: string;
  number: string;
  amount: number;
  category?: string;
  label?: string | { th?: string; en?: string };
  potentialWinning: number;
  rate: number;
  isWinning?: boolean;
  winningAmount?: number;
}

interface LotteryTicket {
  _id?: string;
  betId?: string;
  id?: string;
  orderId?: string;
  userId: string;
  lotteryId: string;
  lotteryName: string;
  lotteryType?: string;
  drawDate: string;
  drawTime?: string;
  items: TicketItem[];
  totalAmount: number;
  potentialWinnings: number;
  actualWinnings?: number;
  status: "pending" | "completed" | "open" | "closed";
  winStatus?: "pending" | "won" | "lost" | "cancelled";
  createdAt: string;
  updatedAt?: string;
}

export default function LotteryTicketsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser } = useAuth();

  // ดึง lud จาก URL parameter
  const ludFromUrl = searchParams?.get("lud") || "";

  // ลองดึง lud จาก session storage (fallback)
  const [ludFromSession, setLudFromSession] = useState<string>("");

  // รวม lud จาก URL และ session
  const lud = ludFromUrl || ludFromSession;

  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<LotteryTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [externalUser, setExternalUser] = useState<{
    id: string;
    username?: string;
    name?: string;
    remainCredit?: number;
  } | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(false);

  // ดึง lud จาก session storage (ถ้ามี)
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const extSession = localStorage.getItem("ext_session");
        if (extSession) {
          const session = JSON.parse(extSession);
          if (session?.lud) {
            console.log(
              "📦 [lottery-tickets] Found lud from session storage:",
              session.lud
            );
            setLudFromSession(session.lud);
          }
        }
      } catch (err) {
        console.error("Error reading session storage:", err);
      }
    }
  }, []);

  // เปิดใช้งาน session keep alive สำหรับหน้าสลาก
  usePageSessionKeepAlive({
    refreshInterval: 2 * 60 * 1000, // 2 minutes (เหมือนหน้า betting)
    enabled: true,
    pageName: "lottery-tickets",
  });

  // โหลดข้อมูลผู้ใช้จาก lud (สำหรับ LINE OA) - แต่ไม่บังคับ
  useEffect(() => {
    if (lud && !currentUser?.id && !externalUser?.id) {
      setIsLoadingUser(true);
      const loadExternalUser = async () => {
        try {
          console.log(
            "🔄 [lottery-tickets] Loading external user for lud:",
            lud
          );
          const res = await fetch(
            "https://api.ultra7.uk/api/lottery/ensure-and-period",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ lud, name: lud }),
            }
          );
          if (res.ok) {
            const data = await res.json();
            if (data?.user) {
              const u = data.user;
              console.log(
                "✅ [lottery-tickets] External user loaded:",
                u.id || u.userId
              );
              setExternalUser({
                id: u.id || u.userId,
                username: u.username || lud,
                name: u.name || u.username || lud,
                remainCredit: u.remainCredit || 0,
              });
            }
          }
        } catch (err) {
          console.error(
            "❌ [lottery-tickets] Error loading external user:",
            err
          );
        } finally {
          setIsLoadingUser(false);
        }
      };
      loadExternalUser();
    } else {
      setIsLoadingUser(false);
    }
  }, [lud, currentUser?.id, externalUser?.id]);

  // ดึงข้อมูลผู้ใช้ - ใช้ lud โดยตรงถ้ายังไม่มี externalUser หรือ currentUser
  // เพราะ API สามารถใช้ lud เป็น userId ได้โดยตรง
  const userId = externalUser?.id || currentUser?.id || lud || undefined;

  console.log("👤 [lottery-tickets] User ID resolved:", {
    userId,
    externalUser: externalUser?.id,
    currentUser: currentUser?.id,
    lud,
    ludFromUrl,
    ludFromSession,
  });

  // ฟังก์ชันดึงข้อมูล lottery tickets
  const fetchTickets = useCallback(async () => {
    // รอให้โหลดข้อมูลผู้ใช้เสร็จก่อน
    if (isLoadingUser) {
      console.log("⏳ [lottery-tickets] Waiting for user data to load...");
      return;
    }

    console.log("🔍 [lottery-tickets] fetchTickets called with:", {
      userId,
      externalUser: externalUser?.id,
      currentUser: currentUser?.id,
      lud,
      isLoadingUser,
      page,
      statusFilter,
      searchTerm,
    });

    if (!userId) {
      console.warn("⚠️ [lottery-tickets] No userId found", {
        lud,
        ludFromUrl,
        ludFromSession,
        externalUser: externalUser?.id,
        currentUser: currentUser?.id,
      });
      setIsLoading(false);
      setError(
        "ไม่พบข้อมูลผู้ใช้ กรุณาเข้าสู่ระบบหรือตรวจสอบ URL (ต้องมี parameter ?lud=...)"
      );
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      console.log("🚀 [lottery-tickets] Fetching tickets for userId:", userId);

      // สร้าง parameters สำหรับ API
      const apiParams = {
        userId,
        page,
        limit: 20,
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: searchTerm || undefined,
      };

      console.log("📋 [lottery-tickets] API Request Parameters:", apiParams);
      console.log("🔗 [lottery-tickets] API Endpoint: /bets/tickets");

      const response = await betService.getLotteryTickets(
        userId,
        page,
        20,
        statusFilter !== "all" ? statusFilter : undefined,
        searchTerm || undefined
      );

      console.log(
        "📦 [lottery-tickets] API Response (Full):",
        JSON.stringify(response, null, 2)
      );
      console.log("📊 [lottery-tickets] API Response Summary:", {
        success: response.success,
        message: response.message,
        hasData: !!response.data,
        ticketsCount: response.data?.tickets?.length || 0,
        pagination: response.data?.pagination,
      });

      if (response.data?.tickets) {
        console.log(
          "🎫 [lottery-tickets] Raw Tickets Data:",
          response.data.tickets
        );
        console.log(
          "📄 [lottery-tickets] First Ticket Details:",
          response.data.tickets[0] || null
        );
      }

      if (response.success && response.data) {
        const tickets = response.data.tickets || [];
        console.log(
          "✅ [lottery-tickets] Tickets loaded:",
          tickets.length,
          "items"
        );

        // Normalize ข้อมูลเพื่อป้องกัน undefined
        const normalizedTickets = tickets.map((ticket: any) => ({
          ...ticket,
          totalAmount: ticket.totalAmount ?? 0,
          potentialWinnings: ticket.potentialWinnings ?? 0,
          actualWinnings: ticket.actualWinnings ?? 0,
          items: (ticket.items || []).map((item: any) => ({
            ...item,
            amount: item.amount ?? 0,
            rate: item.rate ?? 0,
            potentialWinning: item.potentialWinning ?? 0,
            winningAmount: item.winningAmount ?? 0,
          })),
        }));

        console.log("✅ [lottery-tickets] Normalized Tickets:", {
          count: normalizedTickets.length,
          tickets: normalizedTickets,
          firstTicket: normalizedTickets[0] || null,
        });

        setTickets(normalizedTickets);
        setTotalPages(response.data.pagination?.pages || 1);
      } else {
        console.warn(
          "⚠️ [lottery-tickets] API returned error:",
          response.message
        );
        setError(response.message || "ไม่สามารถดึงข้อมูลได้");
        setTickets([]);
        setFilteredTickets([]);
      }
    } catch (err: any) {
      console.error("❌ [lottery-tickets] Error fetching tickets:", err);
      setError(err.message || "เกิดข้อผิดพลาดในการดึงข้อมูล");
      setTickets([]);
      setFilteredTickets([]);
    } finally {
      setIsLoading(false);
    }
  }, [
    userId,
    page,
    statusFilter,
    searchTerm,
    isLoadingUser,
    externalUser,
    currentUser,
    lud,
  ]);

  useEffect(() => {
    // รอให้โหลดข้อมูลผู้ใช้เสร็จก่อนถึงจะ fetch tickets
    console.log("🔄 [lottery-tickets] useEffect triggered:", {
      isLoadingUser,
      userId,
      hasFetchTickets: !!fetchTickets,
    });

    if (!isLoadingUser) {
      console.log(
        "✅ [lottery-tickets] User loading complete, calling fetchTickets"
      );
      fetchTickets();
    } else {
      console.log("⏳ [lottery-tickets] Still loading user, waiting...");
    }
  }, [fetchTickets, isLoadingUser, userId]);

  // Filter tickets เมื่อ statusFilter เปลี่ยน
  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredTickets(tickets);
    } else {
      const filtered = tickets.filter((ticket) => {
        const winStatus = ticket.winStatus || "pending";
        return winStatus === statusFilter;
      });
      setFilteredTickets(filtered);
    }
  }, [statusFilter, tickets]);

  // ฟังก์ชันสำหรับแสดงสถานะ
  const getStatusBadge = (ticket: LotteryTicket) => {
    const winStatus = ticket.winStatus || "pending";

    if (winStatus === "won") {
      return (
        <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white border-green-600 shadow-md px-3 py-1">
          <Trophy className="h-4 w-4 mr-1.5" />
          <span className="font-semibold">ถูกรางวัล</span>
        </Badge>
      );
    } else if (winStatus === "lost") {
      return (
        <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white border-red-600 shadow-md px-3 py-1">
          <XCircle className="h-4 w-4 mr-1.5" />
          <span className="font-semibold">ไม่ถูกรางวัล</span>
        </Badge>
      );
    } else if (winStatus === "cancelled") {
      return (
        <Badge className="bg-gray-500 text-white border-gray-600 px-3 py-1">
          <XCircle className="h-4 w-4 mr-1.5" />
          <span className="font-semibold">ยกเลิก</span>
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-orange-600 shadow-md px-3 py-1">
          <Clock className="h-4 w-4 mr-1.5" />
          <span className="font-semibold">รอผล</span>
        </Badge>
      );
    }
  };

  // ฟังก์ชันสำหรับแสดง label
  const getLabelText = (
    label: string | { th?: string; en?: string } | undefined
  ): string => {
    if (!label) return "";
    if (typeof label === "string") return label;
    if (typeof label === "object" && label !== null) {
      return label.th || label.en || "";
    }
    return String(label);
  };

  // ฟังก์ชันสำหรับจัดรูปแบบวันที่
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // ฟังก์ชันสำหรับจัดรูปแบบตัวเลข
  const formatNumber = (num: number | undefined | null) => {
    if (num === undefined || num === null || isNaN(num)) {
      return "0";
    }
    return num.toLocaleString("th-TH");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-4 md:py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                กลับ
              </Button>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                <FileText className="h-5 w-5 md:h-6 md:w-6 mr-2 text-blue-600" />
                สลากของฉัน
              </h1>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchTickets}
              disabled={isLoading}
              className="border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", isLoading && "animate-spin")}
              />
              รีเฟรช
            </Button>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ค้นหาด้วยหมายเลขสลาก, ชื่อหวย..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-blue-200 focus:border-blue-400"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white shadow-sm"
              >
                <option value="all">ทั้งหมด</option>
                <option value="pending">รอผล</option>
                <option value="won">ถูกรางวัล</option>
                <option value="lost">ไม่ถูกรางวัล</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {(isLoading || isLoadingUser) && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">
              {isLoadingUser
                ? "กำลังโหลดข้อมูลผู้ใช้..."
                : "กำลังโหลดข้อมูล..."}
            </span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && !isLoadingUser && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
              <p className="text-red-700 font-medium">{error}</p>
              <Button
                variant="outline"
                className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                onClick={fetchTickets}
              >
                ลองอีกครั้ง
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Tickets List */}
        {!isLoading && !isLoadingUser && !error && (
          <>
            {filteredTickets.length === 0 ? (
              <Card className="border-blue-200 bg-white">
                <CardContent className="p-12 text-center">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 text-lg font-medium mb-2">
                    ยังไม่มีรายการแทงหวย
                  </p>
                  <p className="text-gray-400 text-sm">
                    เริ่มแทงหวยเพื่อดูรายการสลากของคุณ
                  </p>
                  <Button
                    className="mt-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                    onClick={() => router.push("/lottery-betting")}
                  >
                    ไปแทงหวย
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredTickets.map((ticket) => (
                  <Card
                    key={ticket._id || ticket.betId || ticket.id}
                    className={cn(
                      "border-2 shadow-md transition-all hover:shadow-lg",
                      ticket.winStatus === "won"
                        ? "border-green-400 bg-gradient-to-br from-green-50 via-white to-white"
                        : ticket.winStatus === "lost"
                        ? "border-red-300 bg-gradient-to-br from-red-50 via-white to-white"
                        : "border-blue-300 bg-gradient-to-br from-blue-50 via-white to-white"
                    )}
                  >
                    <CardContent className="p-4">
                      {/* Header - สถานะและข้อมูลหลัก */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {getStatusBadge(ticket)}
                            <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">
                              #{ticket.betId || ticket._id || ticket.id}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-800 mb-1">
                            {ticket.lotteryName}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-gray-600">
                            <div className="flex items-center">
                              <Calendar className="h-3.5 w-3.5 mr-1" />
                              {formatDate(ticket.drawDate)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ข้อมูลเงิน */}
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-200">
                        <div>
                          <div className="text-xs text-gray-500 mb-1">
                            ยอดเงินแทง
                          </div>
                          <div className="text-base font-bold text-gray-800">
                            ฿{formatNumber(ticket.totalAmount)}
                          </div>
                        </div>
                        {ticket.winStatus === "won" && ticket.actualWinnings ? (
                          <div className="text-right">
                            <div className="text-xs text-green-600 mb-1 font-medium">
                              เงินรางวัลที่ได้รับ
                            </div>
                            <div className="text-lg font-bold text-green-600">
                              ฿{formatNumber(ticket.actualWinnings)}
                            </div>
                          </div>
                        ) : ticket.winStatus === "lost" ? (
                          <div className="text-right">
                            <div className="text-xs text-red-600 mb-1 font-medium">
                              ผลการแทง
                            </div>
                            <div className="text-base font-semibold text-red-600">
                              ไม่ถูกรางวัล
                            </div>
                          </div>
                        ) : (
                          <div className="text-right">
                            <div className="text-xs text-gray-500 mb-1">
                              เงินรางวัลที่อาจได้รับ
                            </div>
                            <div className="text-base font-semibold text-gray-600">
                              ฿{formatNumber(ticket.potentialWinnings)}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1 || isLoading}
                  className="border-blue-200"
                >
                  ก่อนหน้า
                </Button>
                <span className="text-sm text-gray-600 px-4">
                  หน้า {page} จาก {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages || isLoading}
                  className="border-blue-200"
                >
                  ถัดไป
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
