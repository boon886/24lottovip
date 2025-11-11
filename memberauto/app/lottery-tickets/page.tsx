"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
  userId?: string;
  lotteryId?: string;
  lotteryName?: string;
  lotteryType?: string;
  drawDate?: string;
  drawTime?: string;
  items?: TicketItem[];
  totalAmount?: number;
  potentialWinnings?: number;
  actualWinnings?: number;
  status?: "pending" | "completed" | "open" | "closed";
  winStatus?: "pending" | "won" | "lost" | "cancelled";
  createdAt?: string;
  updatedAt?: string;
  // ข้อมูลจาก lotto_bills
  buyer?: any;
  lottoId?: any;
  lottoPeriodId?: any;
  lottoname?: any;
  betTotal?: number;
  betResult?: number;
  betDiscount?: number;
  betRefund?: number;
  note?: string;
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
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [ticketDetails, setTicketDetails] = useState<any>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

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
      };

      console.log("📋 [lottery-tickets] API Request Parameters:", apiParams);
      console.log("🔗 [lottery-tickets] API Endpoint: /bets/tickets");

      const response = await betService.getLotteryTickets(userId, page, 20);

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
        const rawTickets = response.data.tickets || [];
        console.log(
          "✅ [lottery-tickets] Raw tickets loaded:",
          rawTickets.length,
          "items"
        );

        // แปลงข้อมูลตามเงื่อนไข
        // status = "open" → รอผล (pending)
        // status = "closed" → ตรวจผลแล้ว
        //   - betRefund = 0 → ไม่ถูกรางวัล (lost)
        //   - betRefund > 0 → ถูกรางวัล (won) และแสดงจำนวนเงินใน betRefund
        const transformedTickets = rawTickets.map((ticket: any) => {
          const billStatus = ticket.status || "open";
          const betRefund = Number(ticket.betRefund) || 0;
          const betTotal = Number(ticket.betTotal) || 0;

          // กำหนด winStatus และ actualWinnings
          let winStatus: "pending" | "won" | "lost" = "pending";
          let actualWinnings = 0;

          if (billStatus === "open") {
            // กำลังรอผล
            winStatus = "pending";
            actualWinnings = 0;
          } else if (billStatus === "closed" || billStatus === "close") {
            // ตรวจผลแล้ว
            if (betRefund > 0) {
              // ถูกรางวัล
              winStatus = "won";
              actualWinnings = betRefund;
            } else {
              // ไม่ถูกรางวัล
              winStatus = "lost";
              actualWinnings = 0;
            }
          }

          // ดึงชื่อหวย
          let lotteryName = "ไม่ระบุ";
          if (ticket.lottoname) {
            if (Array.isArray(ticket.lottoname)) {
              const nameObj = ticket.lottoname[0];
              if (nameObj && typeof nameObj === "object") {
                lotteryName = nameObj.th || nameObj.en || "ไม่ระบุ";
              } else if (nameObj && typeof nameObj === "string") {
                lotteryName = nameObj;
              }
            } else if (typeof ticket.lottoname === "object") {
              lotteryName =
                ticket.lottoname.th || ticket.lottoname.en || "ไม่ระบุ";
            } else if (typeof ticket.lottoname === "string") {
              lotteryName = ticket.lottoname;
            }
          }

          // กำหนดวันที่ - ใช้ createdAt ถ้า drawDate ไม่มี
          let drawDate = "";
          if (ticket.createdAt) {
            drawDate = new Date(ticket.createdAt).toISOString();
          }

          // คำนวณ potential winnings (ใช้ค่าเริ่มต้น)
          const potentialWinnings = betTotal * 850;

          return {
            _id: ticket._id?.toString() || "",
            id: ticket._id?.toString() || "",
            betId: ticket._id?.toString() || "",
            orderId: ticket._id?.toString() || "",
            userId: ticket.userId?.toString() || ticket.buyer?.toString() || "", // ✅ ใช้ userId (schema ใหม่) หรือ buyer (backward compatibility)
            lotteryId: ticket.lottoId?.toString() || "",
            lotteryName: lotteryName,
            lotteryType: "government",
            drawDate: drawDate,
            drawTime: "15:30",
            items: [],
            totalAmount: betTotal,
            potentialWinnings: potentialWinnings,
            actualWinnings: actualWinnings,
            status: (billStatus === "open" ? "pending" : "completed") as
              | "pending"
              | "completed"
              | "open"
              | "closed",
            winStatus: winStatus,
            createdAt: ticket.createdAt
              ? new Date(ticket.createdAt).toISOString()
              : new Date().toISOString(),
            updatedAt: ticket.updatedAt
              ? new Date(ticket.updatedAt).toISOString()
              : undefined,
            note: ticket.note || "",
            // เก็บข้อมูลเดิมไว้
            betResult: Number(ticket.betResult) || 0,
            betDiscount: Number(ticket.betDiscount) || 0,
            betRefund: betRefund,
          } as LotteryTicket;
        });

        console.log("✅ [lottery-tickets] Transformed Tickets:", {
          count: transformedTickets.length,
          firstTicket: transformedTickets[0] || null,
        });

        setTickets(transformedTickets);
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
  }, [userId, page, isLoadingUser, externalUser, currentUser, lud]);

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

  // ฟังก์ชันสำหรับเปิด dialog และดึงรายละเอียด
  const handleTicketClick = async (ticket: LotteryTicket) => {
    const billId = ticket._id || ticket.betId || ticket.id;
    if (!billId) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่พบ ID ของรายการแทง",
        variant: "destructive",
      });
      return;
    }

    setSelectedTicketId(billId);
    setIsDialogOpen(true);
    setIsLoadingDetails(true);
    setTicketDetails(null);

    try {
      const response = await betService.getTicketDetails(billId);
      if (response.success && response.data) {
        setTicketDetails(response.data);
      } else {
        toast({
          title: "เกิดข้อผิดพลาด",
          description: response.message || "ไม่สามารถดึงข้อมูลรายละเอียดได้",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error fetching ticket details:", error);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error.message || "ไม่สามารถดึงข้อมูลรายละเอียดได้",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDetails(false);
    }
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

          {/* Filter */}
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
                    onClick={() => handleTicketClick(ticket)}
                    className={cn(
                      "border-2 shadow-md transition-all hover:shadow-lg cursor-pointer",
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
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-800">
                              {ticket.lotteryName}
                            </h3>
                            <div className="flex items-center text-xs text-gray-600">
                              <Calendar className="h-3.5 w-3.5 mr-1" />
                              {ticket.drawDate || ticket.createdAt
                                ? formatDate(ticket.createdAt || "")
                                : "-"}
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

        {/* Dialog สำหรับแสดงรายละเอียดรายการแทง */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>รายละเอียดรายการแทง</DialogTitle>
              <DialogDescription>
                หมายเลขสลาก: #{selectedTicketId}
              </DialogDescription>
            </DialogHeader>

            {isLoadingDetails ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-3 text-gray-600">กำลังโหลดข้อมูล...</span>
              </div>
            ) : ticketDetails ? (
              <div className="space-y-4">
                {/* สรุปข้อมูล */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">ยอดเงินแทง</div>
                    <div className="text-base font-bold text-gray-800">
                      ฿{formatNumber(ticketDetails.betTotal)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">ส่วนลด</div>
                    <div className="text-base font-semibold text-gray-700">
                      ฿{formatNumber(ticketDetails.betDiscount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">ผลการแทง</div>
                    <div className="text-base font-semibold text-gray-700">
                      ฿{formatNumber(ticketDetails.betResult)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">เงินรางวัล</div>
                    <div className="text-base font-bold text-green-600">
                      ฿{formatNumber(ticketDetails.betRefund)}
                    </div>
                  </div>
                </div>

                {/* รายการแทง */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">
                    รายการแทง ({ticketDetails.details?.length || 0} รายการ)
                  </h4>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {ticketDetails.details &&
                    ticketDetails.details.length > 0 ? (
                      ticketDetails.details.map(
                        (detail: any, index: number) => (
                          <div
                            key={index}
                            className={cn(
                              "p-3 rounded-lg border",
                              detail.result === 1
                                ? "bg-green-50 border-green-200"
                                : "bg-gray-50 border-gray-200"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-xs font-medium text-gray-600">
                                    {detail.typeofbet || "ไม่ระบุ"}
                                  </span>
                                  {detail.result === 1 && (
                                    <Badge className="bg-green-500 text-white text-xs">
                                      ถูกรางวัล
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 mb-1">
                                  {detail.betnumber &&
                                    detail.betnumber
                                      .split("")
                                      .map((digit: string, i: number) => (
                                        <span
                                          key={i}
                                          className={cn(
                                            "w-6 h-6 rounded text-white flex items-center justify-center text-xs font-bold",
                                            detail.result === 1
                                              ? "bg-gradient-to-b from-green-500 to-green-600"
                                              : "bg-gradient-to-b from-blue-500 to-blue-600"
                                          )}
                                        >
                                          {digit}
                                        </span>
                                      ))}
                                </div>
                                <div className="text-xs text-gray-500">
                                  ราคา: ฿{formatNumber(detail.price)} ×{" "}
                                  {formatNumber(detail.payRate)} = ฿
                                  {formatNumber(
                                    (detail.price || 0) * (detail.payRate || 0)
                                  )}
                                </div>
                                {detail.discount > 0 && (
                                  <div className="text-xs text-gray-500">
                                    ส่วนลด: ฿{formatNumber(detail.discount)}
                                  </div>
                                )}
                                {detail.result === 1 && detail.refund > 0 && (
                                  <div className="text-xs font-semibold text-green-600 mt-1">
                                    ได้รับ: ฿{formatNumber(detail.refund)}
                                  </div>
                                )}
                                {detail.remark && (
                                  <div className="text-xs text-gray-400 mt-1">
                                    {detail.remark}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      )
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        ไม่มีรายการแทง
                      </div>
                    )}
                  </div>
                </div>

                {ticketDetails.note && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-xs text-gray-500 mb-1">หมายเหตุ</div>
                    <div className="text-sm text-gray-700">
                      {ticketDetails.note}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                ไม่พบข้อมูลรายละเอียด
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
