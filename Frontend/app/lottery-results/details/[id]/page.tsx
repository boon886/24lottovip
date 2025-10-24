"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { LotteryResultDetail } from "@/components/lottery/lottery-result-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { lotteryService } from "@/services/lottery";

export default function LotteryResultDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [period, setPeriod] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const periodId = params.id as string;

  useEffect(() => {
    const fetchPeriodDetail = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log("🔍 Fetching period detail for ID:", periodId);

        // ดึงข้อมูลจาก API
        const response = await lotteryService.getLotteryResultByPeriod(
          periodId
        );
        console.log("📦 Period detail response:", response);

        if (response && response.length > 0) {
          setPeriod(response[0]);
        } else {
          setError("ไม่พบข้อมูลผลรางวัล");
        }
      } catch (err) {
        console.error("❌ Error fetching period detail:", err);
        setError("ไม่สามารถดึงข้อมูลผลรางวัลได้");
      } finally {
        setIsLoading(false);
      }
    };

    if (periodId) {
      fetchPeriodDetail();
    }
  }, [periodId]);

  const handleBack = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="mb-6">
          <Skeleton className="h-8 w-1/3 mb-2" />
          <Skeleton className="h-4 w-1/2" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="mb-6">
          <Button variant="ghost" onClick={handleBack} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            กลับ
          </Button>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>เกิดข้อผิดพลาด</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!period) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="mb-6">
          <Button variant="ghost" onClick={handleBack} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            กลับ
          </Button>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>ไม่พบข้อมูล</AlertTitle>
          <AlertDescription>ไม่พบข้อมูลผลรางวัลที่ต้องการ</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="mb-6">
        <Button variant="ghost" onClick={handleBack} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          กลับไปหน้ารายการ
        </Button>

        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">
            รายละเอียดผลรางวัล
          </h1>
          <p className="text-muted-foreground mt-2">
            ตรวจสอบผลรางวัลหวยแบบละเอียด
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <LotteryResultDetail period={period} />
      </div>
    </div>
  );
}
