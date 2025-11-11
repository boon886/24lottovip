"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  Trophy,
  Loader2,
  RefreshCw,
  ArrowRight,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buildApiUrl } from "@/utils/apiConfig";
import { useAuth } from "@/contexts/AuthContext";

interface LotteryPeriod {
  _id: string;
  lottoId: string;
  name:
    | string
    | { th?: string; en?: string }
    | Array<{ th?: string; en?: string }>;
  closeAt: string;
  status: "open" | "closed";
  result?: {
    "3บน"?: string;
    "3โต้ด"?: string;
    "2ล่าง"?: string;
    วิ่งบน?: string;
    วิ่งล่าง?: string;
    [key: string]: any;
  };
  day_rounds?: string;
}

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, sessionData, currentUser, authLoading } = useAuth();
  const [periods, setPeriods] = useState<LotteryPeriod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasCheckedSession, setHasCheckedSession] = useState(false);

  // ดึงข้อมูล periods ของวันนี้
  const fetchPeriods = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const url = buildApiUrl("/lottery/periods");

      console.log("🔍 Fetching periods from:", url);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("📦 Periods data received:", data);

      setPeriods(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("❌ Error fetching periods:", err);
      setError(err.message || "เกิดข้อผิดพลาดในการดึงข้อมูล");
      setPeriods([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // ตรวจสอบ session และ redirect ถ้าไม่มี
  useEffect(() => {
    if (!authLoading) {
      const hasSession = isAuthenticated || sessionData || currentUser;

      if (!hasSession) {
        console.log("🚪 No session found, redirecting to thank-you page...");
        router.push("/thank-you");
        return;
      }

      console.log("✅ Session found, loading lottery periods...");
      setHasCheckedSession(true);
      fetchPeriods();
    }
  }, [authLoading, isAuthenticated, sessionData, currentUser, router]);

  // จัดรูปแบบชื่อหวย
  const getLotteryName = (
    name: string | { th?: string; en?: string } | undefined
  ): string => {
    if (!name) return "ไม่ระบุ";
    if (typeof name === "string") return name;
    if (typeof name === "object") {
      return name.th || name.en || "ไม่ระบุ";
    }
    return "ไม่ระบุ";
  };

  // จัดรูปแบบวันที่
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

  // จัดรูปแบบเวลา
  const formatTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  // เรียง periods ตามเวลาปิดหวย (closeAt)
  const sortedPeriods = [...periods].sort((a, b) => {
    const dateA = new Date(a.closeAt).getTime();
    const dateB = new Date(b.closeAt).getTime();
    return dateA - dateB; // เรียงจากน้อยไปมาก (เวลาปิดเร็วสุดก่อน)
  });

  // นับจำนวน periods ตาม status
  const openCount = periods.filter((p) => p.status === "open").length;
  const closedCount = periods.filter((p) => p.status === "closed").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-4 md:py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header - แสดงเฉพาะเมื่อผ่านการตรวจสอบ session แล้ว */}
        {hasCheckedSession && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
                  <Trophy className="h-6 w-6 md:h-8 md:w-8 text-yellow-500" />
                  รายการหวยประจำวัน
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  ข้อมูลหวยแต่ละวันจาก lotto_periods
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsRefreshing(true);
                  fetchPeriods();
                }}
                disabled={isLoading || isRefreshing}
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                <RefreshCw
                  className={cn(
                    "h-4 w-4 mr-2",
                    (isLoading || isRefreshing) && "animate-spin"
                  )}
                />
                รีเฟรช
              </Button>
            </div>

            {/* Summary */}
            <div className="flex gap-4 mb-4">
              <Badge className="bg-green-500 text-white px-3 py-1">
                <CheckCircle className="h-3 w-3 mr-1" />
                เปิดรับแทง: {openCount} รอบ
              </Badge>
              <Badge className="bg-gray-500 text-white px-3 py-1">
                <XCircle className="h-3 w-3 mr-1" />
                ปิดแล้ว: {closedCount} รอบ
              </Badge>
              <Badge className="bg-blue-500 text-white px-3 py-1">
                รวมทั้งหมด: {periods.length} รอบ
              </Badge>
            </div>
          </div>
        )}

        {/* Loading State - แสดงเมื่อกำลังตรวจสอบ session หรือโหลดข้อมูล */}
        {(authLoading || (!hasCheckedSession && isLoading)) && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">
              {authLoading ? "กำลังตรวจสอบ session..." : "กำลังโหลดข้อมูล..."}
            </span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
              <p className="text-red-700 font-medium">{error}</p>
              <Button
                variant="outline"
                className="mt-4 border-red-200 text-red-600 hover:bg-red-50"
                onClick={() => fetchPeriods()}
              >
                ลองอีกครั้ง
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Periods List - แสดงเฉพาะเมื่อผ่านการตรวจสอบ session แล้ว */}
        {hasCheckedSession && !isLoading && !error && (
          <>
            {periods.length === 0 ? (
              <Card className="border-blue-200 bg-white">
                <CardContent className="p-12 text-center">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 text-lg font-medium mb-2">
                    ไม่พบข้อมูลหวยสำหรับวันนี้
                  </p>
                  <p className="text-gray-400 text-sm">
                    กรุณาลองอีกครั้งในภายหลัง
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {sortedPeriods.map((period) => (
                  <Card
                    key={period._id}
                    className={cn(
                      "border-2 shadow-md hover:shadow-lg transition-all cursor-pointer",
                      period.status === "open"
                        ? "border-green-300 bg-gradient-to-br from-green-50 via-white to-white"
                        : "border-gray-300 bg-gradient-to-br from-gray-50 via-white to-white"
                    )}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between mb-2">
                        {period.status === "open" ? (
                          <Badge className="bg-green-500 text-white text-xs">
                            <Clock className="h-3 w-3 mr-1" />
                            เปิดรับแทง
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-500 text-white text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            ปิดแล้ว
                          </Badge>
                        )}
                        <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">
                          #{period._id.slice(-6)}
                        </span>
                      </div>
                      <CardTitle className="text-base font-bold text-gray-800">
                        {Array.isArray(period.name) && period.name.length > 0
                          ? period.name[0]?.th ||
                            period.name[0]?.en ||
                            "ไม่ระบุ"
                          : typeof period.name === "object" &&
                            period.name !== null &&
                            !Array.isArray(period.name)
                          ? (period.name as { th?: string; en?: string }).th ||
                            (period.name as { th?: string; en?: string }).en ||
                            "ไม่ระบุ"
                          : typeof period.name === "string"
                          ? period.name
                          : "ไม่ระบุ"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5" />
                            <span className="text-xs">
                              ปิดรับแทง: {formatTime(period.closeAt)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5" />
                            <span className="text-xs">
                              {new Date(period.closeAt).toLocaleDateString(
                                "th-TH",
                                {
                                  day: "numeric",
                                  month: "short",
                                }
                              )}
                            </span>
                          </div>
                        </div>

                        {/* แสดงผลหวยถ้ามี */}
                        {period.status === "closed" && period.result && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <p className="text-xs font-semibold text-gray-700 mb-1">
                              ผลหวย:
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {period.result["3บน"] && (
                                <Badge className="bg-blue-500 text-white text-xs px-2 py-0.5">
                                  {period.result["3บน"]}
                                </Badge>
                              )}
                              {period.result["2ล่าง"] && (
                                <Badge className="bg-blue-500 text-white text-xs px-2 py-0.5">
                                  {period.result["2ล่าง"]}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}

                        {period.status === "open" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // ดึง lud จาก session (username หรือ id)
                              const ludValue =
                                currentUser?.username ||
                                currentUser?.id ||
                                sessionData?.user?.username ||
                                sessionData?.user?.id ||
                                "";

                              // สร้าง URL พร้อม lud และ pid
                              const url = ludValue
                                ? `/lottery-betting?lud=${encodeURIComponent(
                                    ludValue
                                  )}&pid=${period._id}`
                                : `/lottery-betting?pid=${period._id}`;

                              router.push(url);
                            }}
                            className="w-full mt-3 border-blue-200 text-blue-600 hover:bg-blue-50 text-xs"
                          >
                            แทงหวย
                            <ArrowRight className="h-3 w-3 ml-1" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
