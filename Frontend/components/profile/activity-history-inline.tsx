"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TransactionHistory, userService } from "@/services/user";
import { useToast } from "@/components/ui/use-toast";
import {
  Activity,
  Loader2,
  ArrowDownRight,
  ArrowUpRight,
  Gamepad2,
  Trophy,
  Settings,
  ChevronLeft,
  ChevronRight,
  History,
  RefreshCw,
} from "lucide-react";

interface ActivityHistoryInlineProps {
  limit?: number;
  showPagination?: boolean;
}

export function ActivityHistoryInline({
  limit = 10,
  showPagination = true,
}: ActivityHistoryInlineProps) {
  const [activityLogs, setActivityLogs] = useState<TransactionHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadActivityLogs();
  }, [currentPage]);

  const loadActivityLogs = async () => {
    setIsLoading(true);
    try {
      console.log("🔄 Loading inline activity logs...");
      const result = await userService.getActivityLogs(
        undefined,
        currentPage,
        limit
      );

      console.log("📊 Inline activity logs result:", result);
      console.log("🔍 API URL used:", result?.data || "not available");

      // ตรวจสอบและป้องกัน undefined
      if (result && result.data && Array.isArray(result.data)) {
        // Debug: ตรวจสอบ lottoBillId ในข้อมูล
        result.data.forEach((item: any, index: number) => {
          if (item.type === "betting" || item.type === "win") {
            console.log(`🎫 Item ${index}:`, {
              type: item.type,
              lottoBillId: item.lottoBillId,
              lottoname: item.lottoname,
              fullItem: item,
            });
          }
        });

        setActivityLogs(result.data);
        setPagination(
          result.pagination || {
            page: 1,
            limit,
            total: result.data.length,
            totalPages: 1,
          }
        );
        console.log(
          "✅ Inline activity logs loaded successfully:",
          result.data.length,
          "items"
        );
      } else {
        console.warn("⚠️ Invalid inline activity logs data structure:", result);
        setActivityLogs([]);
        setPagination({
          page: 1,
          limit,
          total: 0,
          totalPages: 1,
        });
      }
    } catch (error: any) {
      console.error("❌ Error loading inline activity logs:", error);
      setActivityLogs([]);
      setPagination({
        page: 1,
        limit,
        total: 0,
        totalPages: 1,
      });
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดประวัติกิจกรรมได้",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "deposit":
      case "admin_deposit":
        return <ArrowDownRight className="h-4 w-4 text-green-600" />;
      case "withdraw":
      case "admin_withdraw":
        return <ArrowUpRight className="h-4 w-4 text-red-600" />;
      case "betting":
        return <Gamepad2 className="h-4 w-4 text-blue-600" />;
      case "win":
        return <Trophy className="h-4 w-4 text-yellow-600" />;
      case "adjustment":
        return <Settings className="h-4 w-4 text-gray-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActivityText = (activity: TransactionHistory) => {
    // ป้องกัน undefined และ null values
    if (!activity || typeof activity.amount !== "number") {
      return "กิจกรรมไม่ระบุ";
    }

    const amount = Math.abs(activity.amount).toLocaleString("th-TH");

    switch (activity.type) {
      case "deposit":
        return `เติมเงิน ${amount} บาท`;
      case "admin_deposit":
        return `Admin เติมเงิน ${amount} บาท`;
      case "withdraw":
        return `ถอนเงิน ${amount} บาท`;
      case "admin_withdraw":
        return `Admin ถอนเงิน ${amount} บาท`;
      case "betting":
        return `แทงหวย ${amount} บาท ${
          activity.lottoname ? `(${activity.lottoname.name || "หวย"})` : ""
        }${
          activity.lottoBillId
            ? ` • Bill #${activity.lottoBillId.slice(-8)}`
            : ""
        }`;
      case "win":
        return `ถูกรางวัล ${amount} บาท ${
          activity.lottoname ? `(${activity.lottoname.name || "หวย"})` : ""
        }${
          activity.lottoBillId
            ? ` • Bill #${activity.lottoBillId.slice(-8)}`
            : ""
        }`;
      case "adjustment":
        return `ปรับยอด ${
          activity.amount > 0 ? "+" : ""
        }${activity.amount.toLocaleString("th-TH")} บาท`;
      default:
        return activity.note || "กิจกรรมไม่ระบุ";
    }
  };

  const getActivityBadge = (type: string) => {
    const badgeConfig = {
      deposit: {
        variant: "default",
        color: "bg-green-100 text-green-800",
        text: "เติมเงิน",
      },
      admin_deposit: {
        variant: "default",
        color: "bg-green-100 text-green-800",
        text: "Admin เติม",
      },
      withdraw: {
        variant: "destructive",
        color: "bg-red-100 text-red-800",
        text: "ถอนเงิน",
      },
      admin_withdraw: {
        variant: "destructive",
        color: "bg-red-100 text-red-800",
        text: "Admin ถอน",
      },
      betting: {
        variant: "default",
        color: "bg-blue-100 text-blue-800",
        text: "แทงหวย",
      },
      win: {
        variant: "default",
        color: "bg-yellow-100 text-yellow-800",
        text: "ถูกรางวัล",
      },
      adjustment: {
        variant: "secondary",
        color: "bg-gray-100 text-gray-800",
        text: "ปรับยอด",
      },
    };

    const config =
      badgeConfig[type as keyof typeof badgeConfig] || badgeConfig.adjustment;

    return <Badge className={`${config.color} text-xs`}>{config.text}</Badge>;
  };

  const formatCurrency = (amount: number) => {
    if (typeof amount !== "number" || isNaN(amount)) {
      return "0";
    }
    return amount.toLocaleString("th-TH");
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= (pagination?.totalPages || 1)) {
      setCurrentPage(newPage);
    }
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    loadActivityLogs();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <History className="h-5 w-5 mr-2 text-blue-500" />
            ประวัติกิจกรรม
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            className="gap-2"
            disabled={isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            รีเฟรช
          </Button>
        </CardTitle>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 mr-2 text-blue-500 animate-spin" />
            <span>กำลังโหลดข้อมูล...</span>
          </div>
        ) : activityLogs.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="h-10 w-10 mx-auto mb-2 text-gray-400" />
            <p className="text-gray-500">ไม่พบประวัติกิจกรรม</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {activityLogs && activityLogs.length > 0 ? (
                activityLogs.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="flex-shrink-0 p-2 bg-primary-100 rounded-full">
                        {getActivityIcon(activity.type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {getActivityBadge(activity.type)}
                          <span className="text-sm font-medium text-gray-900">
                            {getActivityText(activity)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mb-1">
                          {formatDate(activity.date)}
                        </p>

                        {/* แสดง Bill ID สำหรับการแทงหวย */}
                        {(activity.type === "betting" ||
                          activity.type === "win") && (
                          <div className="mt-1">
                            {activity.lottoBillId ? (
                              <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                🎫 Bill ID: {activity.lottoBillId}
                              </p>
                            ) : (
                              <p className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded">
                                ⚠️ ไม่มี Bill ID (Type: {activity.type})
                              </p>
                            )}
                            {/* Debug info - ลบออกได้เมื่อทดสอบเสร็จ */}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-right ml-4">
                      <div className="text-sm font-medium">
                        <span
                          className={
                            (activity.amount || 0) >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {(activity.amount || 0) >= 0 ? "+" : ""}
                          {formatCurrency(activity.amount || 0)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        ยอดคงเหลือ: {formatCurrency(activity.newCredit || 0)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-gray-500">
                  ไม่มีข้อมูลกิจกรรม
                </div>
              )}
            </div>

            {showPagination && pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="text-sm text-gray-500">
                  หน้า {pagination.page} จาก {pagination.totalPages}
                  <span className="ml-2">
                    (ทั้งหมด {pagination.total} รายการ)
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <span className="text-sm px-3 py-1 bg-gray-100 rounded">
                    {currentPage}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= pagination.totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
