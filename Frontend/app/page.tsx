"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type JWTPayload, type User } from "@/utils/jwt";

import {
  ArrowRight,
  Clock,
  Trophy,
  Star,
  Search,
  Calendar,
  Users,
  Hash,
  Timer,
  Info,
  Sparkles,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  LogOut,
  User as UserIcon,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { useMobile } from "@/hooks/use-mobile";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import type { Lottery } from "@/types/lottery";
import { useAuth } from "@/contexts/AuthContext";
import LotteryAllListGrid from "@/components/lottery-all-list-grid";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import React from "react";
import { HomeHeader } from "@/components/home-header";
import MobileLotterySection from "@/components/mobile-lottery-section";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

interface YeekeeRound {
  id: number;
  roundNumber: number;
  status: string;
  participants: number;
  startTime?: string;
  endTime?: string;
  timeLeftDisplay?: string;
  progress?: number;
  result?: {
    top3?: string;
    bottom2?: string;
  };
}

const YEKKEE_DRAWING_DURATION_MS = 1 * 60 * 1000; // 1 นาที
const YEKKEE_ROUND_DURATION_MS = 15 * 60 * 1000; // 15 นาที
const TOTAL_YEKKEE_ROUNDS = 88;

const pad = (n: number) => n.toString().padStart(2, "0");
const formatTime = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

const MobileYeekeeCard = ({ round }: { round: YeekeeRound }) => {
  if (!round) return null;

  const isDrawing = round.status === "drawing";
  const isOpen = round.status === "open";

  return (
    <Card
      className={`overflow-hidden shadow-md border ${
        isDrawing
          ? "border-amber-200 bg-amber-50"
          : "border-emerald-200 bg-emerald-50"
      }`}
    >
      <div
        className={`h-1.5 ${
          isDrawing
            ? "bg-gradient-to-r from-yellow-400 to-amber-500"
            : "bg-gradient-to-r from-green-400 to-emerald-500"
        }`}
      ></div>
      <CardContent className="p-3">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center mr-2 text-white font-bold text-sm shadow-md ${
                isDrawing ? "bg-amber-500" : "bg-emerald-500"
              }`}
            >
              {round.roundNumber}
            </div>
            <h4
              className={`font-bold ${
                isDrawing ? "text-amber-800" : "text-emerald-800"
              }`}
            >
              รอบที่ {round.roundNumber}
            </h4>
          </div>
          {isDrawing ? (
            <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs">
              กำลังออกผล
            </Badge>
          ) : (
            <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
              เปิดรับแทง
            </Badge>
          )}
        </div>

        {isOpen && round.timeLeftDisplay && (
          <div className="flex items-center text-emerald-700 bg-emerald-100/70 rounded-md p-2 border border-emerald-200 mb-2">
            <Clock className="mr-2 h-4 w-4" />
            <span className="font-medium text-sm">
              เหลือเวลา: {round.timeLeftDisplay}
            </span>
          </div>
        )}

        {isDrawing && (
          <div className="flex items-center justify-center text-amber-700 bg-amber-100/70 rounded-md p-2 border border-amber-200 mb-2">
            <div className="animate-pulse flex items-center">
              <Hash className="h-4 w-4 mr-2" />
              <span className="font-medium text-sm">กำลังคำนวณผลรางวัล...</span>
            </div>
          </div>
        )}

        <Link href={`/lottery-yeekee?round=${round.roundNumber}`}>
          <Button
            size="sm"
            className={`w-full ${
              isDrawing
                ? "bg-amber-500 hover:bg-amber-600"
                : "bg-emerald-500 hover:bg-emerald-600"
            } text-white shadow-sm`}
          >
            {isDrawing ? "ดูการออกผล" : "แทงหวย"}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

interface LotteryApiData {
  _id: string;
  name: { th?: string; en?: string } | string;
  status: string;
  openAt: string;
  closeAt: string;
  round?: number;
  detail?: any;
  limit?: any;
  result?: any;
  img?: string;
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useMobile();
  const { currentUser, jwtPayload, isAuthenticated, authLoading, logout } =
    useAuth();
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [carouselApi, setCarouselApi] = React.useState<any>();
  const [yeekeeActiveTab, setYeekeeActiveTab] = useState("current");
  const totalSlides = 6; // จำนวนภาพทั้งหมด
  const maxIndex = totalSlides - 1; // ดัชนีสูงสุดที่สามารถเลื่อนไปได้
  const [autoplayPaused, setAutoplayPaused] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [yeekeeRounds, setYeekeeRounds] = useState<YeekeeRound[]>([]);
  const [isRedirecting, setIsRedirecting] = useState(true);

  // API Data States
  const [apiLotteries, setApiLotteries] = useState<any[]>([]);
  const [isLoadingApi, setIsLoadingApi] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null);

  // Redirect to lottery-betting page immediately when component mounts
  useEffect(() => {
    // Build query parameters from URL
    const params = new URLSearchParams();

    // Get all existing query parameters (support both old and new format)
    // Old format: lineUserId, periodId
    // New format: lud, pid
    const lineUserId =
      searchParams?.get("lud") || searchParams?.get("lineUserId");
    const periodId = searchParams?.get("pid") || searchParams?.get("periodId");
    const lotteryId = searchParams?.get("id");
    const lotteryType = searchParams?.get("type");

    console.log("📋 URL Parameters:", {
      lud: searchParams?.get("lud"),
      lineUserId: searchParams?.get("lineUserId"),
      pid: searchParams?.get("pid"),
      periodId: searchParams?.get("periodId"),
      resolvedLineUserId: lineUserId,
      resolvedPeriodId: periodId,
    });

    // Keep lud for tracking
    if (lineUserId) params.set("lud", lineUserId);

    // Send pid as id parameter for lottery-betting page
    if (periodId) params.set("id", periodId);
    if (lotteryId) params.set("id", lotteryId);
    if (lotteryType) params.set("type", lotteryType);

    // Add default lottery type if no periodId or id
    if (!periodId && !lotteryId && !params.has("type")) {
      params.set("type", "yeekee");
    }

    // For yeekee type, also set round parameter
    if (periodId && params.get("type") === "yeekee") {
      params.set("round", periodId);
      params.set("lotteryName", "หวยยี่กี");
      params.set("drawDate", new Date().toLocaleDateString("th-TH"));
    }

    // Redirect to lottery-betting page with all query parameters
    const queryString = params.toString();
    const redirectUrl = `/lottery-betting${
      queryString ? `?${queryString}` : ""
    }`;

    console.log("🔄 Redirecting to:", redirectUrl);
    router.push(redirectUrl);
  }, [router, searchParams]);

  const getNextThaiLotteryDrawDate = () => {
    const now = new Date();
    const day = now.getDate();
    const month = now.getMonth();
    const year = now.getFullYear();

    let drawDate: Date;

    if (day < 16) {
      drawDate = new Date(year, month, 16);
    } else {
      drawDate = new Date(year, month + 1, 1);
    }

    return `งวดประจำวันที่ ${drawDate.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`;
  };

  const thaiLotteryDrawDate = useMemo(() => getNextThaiLotteryDrawDate(), []);

  // User Profile Component
  const UserProfileCard = () => {
    // Debug: ตรวจสอบข้อมูล user
    console.log("🔍 UserProfileCard Debug:", {
      isAuthenticated,
      currentUser,
      remainCredit: currentUser?.remainCredit,
      totalCredit: currentUser?.totalCredit,
      usedCredit: currentUser?.usedCredit,
    });

    if (!isAuthenticated || !currentUser) {
      console.log(
        "⚠️ UserProfileCard not showing: isAuthenticated:",
        isAuthenticated,
        "currentUser:",
        currentUser
      );
      return null;
    }

    return (
      <Card className="mb-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                <UserIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg text-green-800">
                  ยินดีต้อนรับ, {currentUser.name || currentUser.username}
                </CardTitle>
                <CardDescription className="text-green-600">
                  เบอร์โทร: {currentUser.phoneNumber || currentUser.username}
                </CardDescription>
              </div>
            </div>
            <div className="text-sm text-green-600">สถานะ: เข้าสู่ระบบแล้ว</div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-white/80 rounded-lg p-3 border border-green-100">
              <div className="flex items-center justify-center mb-1">
                <Wallet className="h-4 w-4 text-green-600 mr-1" />
              </div>
              <div className="text-sm text-green-600">เครดิตคงเหลือ</div>
              <div className="font-bold text-green-800">
                ฿{(currentUser.remainCredit || 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-white/80 rounded-lg p-3 border border-green-100">
              <div className="text-sm text-green-600">เครดิตทั้งหมด</div>
              <div className="font-bold text-green-800">
                ฿{(currentUser.totalCredit || 0).toLocaleString()}
              </div>
            </div>
            <div className="bg-white/80 rounded-lg p-3 border border-green-100">
              <div className="text-sm text-green-600">ใช้ไปแล้ว</div>
              <div className="font-bold text-green-800">
                ฿{(currentUser.usedCredit || 0).toLocaleString()}
              </div>
            </div>
          </div>
          {jwtPayload?.gameId && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-600 mb-1">กำลังเข้าเล่น:</div>
              <div className="font-medium text-blue-800">
                {jwtPayload.gameId}
                {jwtPayload.metadata?.game_id &&
                  ` - ${jwtPayload.metadata.game_id}`}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  // Utility functions for time management
  const formatThaiDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("th-TH", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTimeRemaining = (closeAt: string) => {
    const now = currentTime || new Date();
    const closeTime = new Date(closeAt);
    const diffMs = closeTime.getTime() - now.getTime();

    if (diffMs <= 0) return null;

    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    const totalMinutes = Math.floor(diffMs / (1000 * 60));

    return {
      days,
      hours,
      minutes,
      seconds,
      totalMinutes,
      isExpired: diffMs <= 0,
    };
  };

  const isLotteryExpired = (closeAt: string) => {
    const now = currentTime || new Date();
    const closeTime = new Date(closeAt);

    // ตรวจสอบเวลาจริง ไม่ใช่แค่วัน
    // หวยจะถือว่าหมดเวลา (expired/closed) เมื่อเวลาปัจจุบันเกินเวลาปิดรับแล้ว
    return now >= closeTime;
  };

  // Function to fetch lottery data from API
  const fetchLotteryData = useCallback(async () => {
    try {
      setIsLoadingApi(true);
      setApiError(null);

      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001/api";
      const fullUrl = `${apiUrl}/lottery/periods/categorized`;
      console.log("🔗 Calling API:", fullUrl);
      const response = await fetch(fullUrl);
      console.log(
        "📡 API Response status:",
        response.status,
        response.statusText
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("📥 Raw API Data:", data);
      console.log("📊 API Data Summary:");
      if (Array.isArray(data)) {
        data.forEach((category, index) => {
          console.log(
            `  ${index + 1}. ${category.name}: ${
              category.lottodialy?.length || 0
            } items`
          );
          if (category.name === "หวยต่างประเทศ") {
            console.log("🔍 Foreign lottery details:", category.lottodialy);
          }
        });
      }

      setApiLotteries(data);
      setLastFetchTime(new Date());
      console.log("✅ API Data set to state");
    } catch (error) {
      console.error("Error fetching lottery data:", error);
      setApiError(
        error instanceof Error ? error.message : "Failed to fetch lottery data"
      );
    } finally {
      setIsLoadingApi(false);
    }
  }, []);

  // Authentication is now handled by AuthContext

  useEffect(() => {
    setIsMounted(true);
    fetchLotteryData();
  }, [fetchLotteryData]);

  // Timer to update lottery status every second without refetching data
  useEffect(() => {
    if (!isMounted) return;

    const timer = setInterval(() => {
      // Trigger re-calculation of processedApiData by updating current time
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [isMounted]);

  // สร้างอาร์เรย์ของภาพโปรโมชั่น
  const promotionSlides = [
    {
      id: 1,
      src: "/lottery-promotion-banner-large.png",
      alt: "ฉลองความมันส์ แจกเครดิตฟรี",
      link: "#", // เปลี่ยนเป็น # เพื่อไม่ให้เกิด 404
    },
    {
      id: 2,
      src: "/lottery-jackpot-banner.png",
      alt: "จัดโปรพิเศษ",
      link: "#", // เปลี่ยนเป็น # เพื่อไม่ให้เกิด 404
    },
    {
      id: 3,
      src: "/lottery-referral-program.png",
      alt: "ฝาก 50 รับเลย 100",
      link: "#", // เปลี่ยนเป็น # เพื่อไม่ให้เกิด 404
    },
    {
      id: 5,
      src: "/lottery-jackpot-banner.png",
      alt: "แนะนำเพื่อน รับโบนัส 20%",
      link: "#", // เปลี่ยนเป็น # เพื่อไม่ให้เกิด 404
    },
    {
      id: 6,
      src: "/lottery-referral-program.png",
      alt: "เติมเงินวันนี้ รับเครดิตฟรี",
      link: "#", // เปลี่ยนเป็น # เพื่อไม่ให้เกิด 404
    },
  ];

  const drawingDurationMs = 1 * 60 * 1000; // 1 นาทีสำหรับสถานะ "กำลังออกผล"

  // อัพเดทเวลาทุกๆ 1 วินาที
  useEffect(() => {
    setCurrentTime(new Date()); // Set time on mount
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // อัตโนมัติเลื่อนสไลด์ทุก 5 วินาที
  useEffect(() => {
    if (autoplayPaused) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [maxIndex, autoplayPaused]);

  // ฟังก์ชันเลื่อนสไลด์ไปก่อนหน้า
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? maxIndex : prev - 1));
  };

  // ฟังก์ชันเลื่อนสไลด์ไปถัดไป
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === maxIndex ? 0 : prev + 1));
  };

  // สร้างข้อมูลจำลองสำหรับรอบหวยจับยี่กี
  useEffect(() => {
    if (!isMounted || !currentTime) return;

    const generateRounds = () => {
      const rounds: YeekeeRound[] = [];
      const todayAnchor = new Date(currentTime);
      todayAnchor.setHours(6, 0, 0, 0); // เริ่มนับจาก 06:00 น.

      for (let i = 0; i < TOTAL_YEKKEE_ROUNDS; i++) {
        const roundNumber = i + 1;

        const roundStartTimeMs =
          todayAnchor.getTime() + i * YEKKEE_ROUND_DURATION_MS;
        const bettingEndTimeMs = roundStartTimeMs + YEKKEE_ROUND_DURATION_MS;
        const drawingEndTimeMs = bettingEndTimeMs + YEKKEE_DRAWING_DURATION_MS;

        let status: "open" | "drawing" | "completed" | "upcoming" = "upcoming";
        let timeLeftDisplay: string | undefined = undefined;
        let progress: number | undefined = undefined;

        const existingRound = yeekeeRounds.find((r) => r.id === roundNumber);
        let result: { top3?: string; bottom2?: string } | null | undefined =
          existingRound?.result;

        const nowMs = currentTime.getTime();

        if (nowMs < roundStartTimeMs) {
          status = "upcoming";
        } else if (nowMs >= roundStartTimeMs && nowMs < bettingEndTimeMs) {
          status = "open";
          const remainingMs = bettingEndTimeMs - nowMs;
          const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;
          timeLeftDisplay = `${pad(minutes)}:${pad(seconds)}`;
          progress =
            ((YEKKEE_ROUND_DURATION_MS - remainingMs) /
              YEKKEE_ROUND_DURATION_MS) *
            100;
        } else if (nowMs >= bettingEndTimeMs && nowMs < drawingEndTimeMs) {
          status = "drawing";
          const remainingDrawingMs = drawingEndTimeMs - nowMs;
          progress =
            ((YEKKEE_DRAWING_DURATION_MS - remainingDrawingMs) /
              YEKKEE_DRAWING_DURATION_MS) *
            100;
        } else {
          status = "completed";
          if (!result) {
            // สร้างผลลัพธ์ถ้ายังไม่มี
            result = {
              top3: Math.floor(Math.random() * 1000)
                .toString()
                .padStart(3, "0"),
              bottom2: Math.floor(Math.random() * 100)
                .toString()
                .padStart(2, "0"),
            };
          }
        }

        rounds.push({
          id: roundNumber,
          roundNumber,
          startTime: formatTime(new Date(roundStartTimeMs)),
          endTime: formatTime(new Date(bettingEndTimeMs)),
          status,
          participants:
            existingRound?.participants || Math.floor(Math.random() * 100) + 50,
          timeLeftDisplay,
          progress,
          result,
        });
      }
      setYeekeeRounds(rounds);
    };

    generateRounds();
  }, [isMounted, currentTime]);

  // อัพเดทตัวแปร currentSlide เมื่อ carousel เปลี่ยนสไลด์
  React.useEffect(() => {
    if (!carouselApi) {
      return;
    }

    const onSelect = () => {
      setCurrentSlide(carouselApi.selectedScrollSnap());
    };

    carouselApi.on("select", onSelect);

    onSelect();

    return () => {
      carouselApi.off("select", onSelect);
    };
  }, [carouselApi]);

  // Function to process API data for display - separated from time updates
  const processedApiData = useMemo(() => {
    console.log("🔄 ProcessedApiData useMemo triggered!");
    console.log("  - isLoadingApi:", isLoadingApi);
    console.log("  - apiLotteries.length:", apiLotteries.length);
    console.log("  - currentTime:", currentTime);

    // Show loading or empty state during API fetch
    if (isLoadingApi) {
      console.log("⏳ Still loading API data...");
      return [];
    }

    // If no API data, return empty array
    if (!apiLotteries.length) {
      console.log("❌ No API data available");
      return [];
    }

    console.log("🚀 Processing API data:", apiLotteries.length, "categories");
    console.log(
      "📋 API categories list:",
      apiLotteries.map((cat) => cat.name)
    );

    // Function to convert API category data to frontend format
    const convertCategoryData = (categoryData: any) => {
      if (!categoryData || !categoryData.lottodialy) {
        console.log(
          `❌ No data for category "${categoryData?.name || "Unknown"}"`
        );
        return [];
      }

      console.log(
        `🔄 Converting category "${categoryData.name}":`,
        categoryData.lottodialy.length,
        "items"
      );

      // Extra debug for foreign lottery
      if (categoryData.name === "หวยต่างประเทศ") {
        console.log("🚨 DETAILED FOREIGN LOTTERY DEBUGGING:");
        console.log("  - Raw categoryData:", categoryData);
        console.log("  - lottodialy array:", categoryData.lottodialy);
      }

      // Debug: Show first few items
      if (categoryData.lottodialy.length > 0) {
        console.log(
          `📋 Sample items from ${categoryData.name}:`,
          categoryData.lottodialy.slice(0, 3).map((l: any) => ({
            name: l.lottoName,
            status: l.status,
            close_at: l.close_at,
          }))
        );
      }

      const convertedLotteries = categoryData.lottodialy.map((lottery: any) => {
        // ใช้ currentTime แทน new Date() เพื่อให้ได้เวลาที่อัพเดทแบบ real-time
        const now = currentTime || new Date();
        const isExpired = now > new Date(lottery.close_at);
        const timeRemaining = getTimeRemaining(lottery.close_at);
        const formattedCloseTime = formatThaiDateTime(lottery.close_at);

        // แปลง lottery name object/array เป็น string ก่อน
        let lotteryName = "ไม่ระบุชื่อ";
        const rawName = lottery.lottoName || lottery.dmy;

        if (typeof rawName === "string") {
          lotteryName = rawName;
        } else if (Array.isArray(rawName) && rawName.length > 0) {
          // กรณีที่เป็น array ของ objects เช่น [{th: "ฮานอย สตาร์", en: "ฮานอย สตาร์"}]
          const firstItem = rawName[0];
          if (typeof firstItem === "string") {
            lotteryName = firstItem;
          } else if (firstItem && typeof firstItem === "object") {
            lotteryName = firstItem.th || firstItem.en || "ไม่ระบุชื่อ";
          }
        } else if (rawName && typeof rawName === "object") {
          // กรณีที่เป็น object เดียว เช่น {th: "ฮานอย สตาร์", en: "ฮานอย สตาร์"}
          lotteryName = rawName.th || rawName.en || "ไม่ระบุชื่อ";
        }

        const lotteryData = {
          id: lottery._id || Math.random() * 1000,
          name: lotteryName,
          payout: "900/90/90", // Default payout
          image: lottery.img || "/default.png",
          category: categoryData.name || "อื่นๆ",
          status: isExpired ? "expired" : lottery.status || "open",
          openAt: lottery.open_at,
          closeAt: lottery.close_at,
          formattedCloseTime,
          timeRemaining,
          isLive: true,
          isClosed: isExpired, // ใช้เฉพาะ isExpired ไม่รวม lottery.status
          closeTime: new Date(lottery.close_at),
        };

        // Debug log for foreign lotteries (disabled to reduce console noise)
        // if (categoryData.name === "หวยต่างประเทศ") {
        //   console.log(`🔍 Processing foreign lottery "${lotteryName}":`);
        //   console.log(`  - close_at: ${lottery.close_at}`);
        //   console.log(`  - isExpired: ${isExpired}`);
        //   console.log(`  - isClosed: ${lotteryData.isClosed}`);
        //   console.log(`  - status: ${lotteryData.status}`);
        //   console.log(`  - Final data:`, lotteryData);
        // }

        // Debug log for closed lotteries (disabled to reduce console noise)
        // if (lotteryData.isClosed) {
        //   console.log(`🔴 Closed lottery: ${lotteryName} (${lotteryData.status}) - Close time: ${formattedCloseTime}`);
        // }

        return lotteryData;
      });

      return convertedLotteries;
    };

    // Sort function for lotteries - แบ่งเป็น open และ closed แล้วเรียงตามเงื่อนไข
    const sortLotteriesByStatus = (lotteries: any[]) => {
      const now = new Date();

      // แบ่งหวยออกเป็น 2 กลุ่ม
      const openLotteries = lotteries.filter((l) => !l.isClosed);
      const closedLotteries = lotteries.filter((l) => l.isClosed);

      console.log(
        `📊 Sorting lotteries: ${openLotteries.length} open, ${closedLotteries.length} closed, ${lotteries.length} total`
      );

      // เรียงหวย OPEN: จากเวลาที่เหลือน้อยไปหามาก (ปิดเร็วที่สุดมาก่อน)
      const sortedOpenLotteries = openLotteries.sort((a, b) => {
        if (a.closeTime && b.closeTime) {
          return a.closeTime.getTime() - b.closeTime.getTime();
        }
        return 0;
      });

      // เรียงหวย CLOSED: จากเวลาปิดมากไปหาน้อย (ปิดล่าสุดมาก่อน)
      const sortedClosedLotteries = closedLotteries.sort((a, b) => {
        if (a.closeTime && b.closeTime) {
          return b.closeTime.getTime() - a.closeTime.getTime(); // ใช้ b - a เพื่อเรียงจากมากไปน้อย
        }
        return 0;
      });

      // Debug: แสดงรายละเอียดการเรียง
      console.log(
        `🟢 Open lotteries (${sortedOpenLotteries.length}):`,
        sortedOpenLotteries.map(
          (l) => `${l.name} (${l.status}) - Close: ${l.formattedCloseTime}`
        )
      );
      console.log(
        `🔴 Closed lotteries (${sortedClosedLotteries.length}):`,
        sortedClosedLotteries.map(
          (l) => `${l.name} (${l.status}) - Close: ${l.formattedCloseTime}`
        )
      );

      // รวมกลุ่ม: หวย open มาก่อน, ตามด้วยหวย closed
      const sortedLotteries = [
        ...sortedOpenLotteries,
        ...sortedClosedLotteries,
      ];

      console.log(
        `✅ Final sorted result: OPEN(${sortedOpenLotteries.length}) + CLOSED(${sortedClosedLotteries.length}) = ${sortedLotteries.length} total`
      );

      // Debug: แสดงลำดับสุดท้าย
      console.log(
        `📋 Final order:`,
        sortedLotteries.map(
          (l, i) => `${i + 1}. ${l.name} (${l.isClosed ? "CLOSED" : "OPEN"})`
        )
      );

      return sortedLotteries;
    };

    // Process each category from API data directly
    const result = apiLotteries.map((category: any) => {
      const processedLotteries = sortLotteriesByStatus(
        convertCategoryData(category)
      );

      // แปลง category.name object เป็น string
      let categoryName = "ไม่ระบุชื่อหมวดหมู่";
      if (typeof category.name === "string") {
        categoryName = category.name;
      } else if (category.name && typeof category.name === "object") {
        categoryName =
          category.name.th || category.name.en || "ไม่ระบุชื่อหมวดหมู่";
      }

      console.log(
        `✅ Category "${categoryName}": ${processedLotteries.length} lotteries processed`
      );
      return {
        name: categoryName,
        lotteries: processedLotteries,
      };
    });

    console.log("Processed API categories:", result);
    return result;
  }, [apiLotteries, isLoadingApi, currentTime]);

  // Separate function to get real-time status (called during rendering)
  const getLiveStatus = (lottery: any) => {
    const now = new Date();
    const isExpired = now > new Date(lottery.closeAt);
    const timeRemaining = getTimeRemaining(lottery.closeAt);

    return {
      ...lottery,
      isClosed: isExpired || lottery.status === "closed",
      timeRemaining,
      currentStatus: isExpired ? "closed" : lottery.status || "open",
    };
  };

  // Show loading screen while redirecting
  if (isRedirecting) {
    return (
      <div className="w-full h-screen flex flex-col justify-center items-center bg-gradient-to-b from-blue-500 to-blue-600">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-white"></div>
        <p className="mt-4 text-white text-lg font-medium">
          กำลังไปที่หน้าหวย...
        </p>
      </div>
    );
  }

  if (!isMounted) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <>
      {/* Authentication Status Indicator */}
      {authLoading && (
        <Alert className="mb-4 mx-4 mt-4 border-blue-200 bg-blue-50">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <AlertDescription>กำลังตรวจสอบการเข้าสู่ระบบ...</AlertDescription>
        </Alert>
      )}

      {/* JWT Token Debug Info - Development Only */}
      {process.env.NODE_ENV === "development" && jwtPayload && (
        <Alert className="mb-4 mx-4 mt-4 border-green-200 bg-green-50">
          <UserIcon className="h-4 w-4" />
          <AlertDescription>
            🔐 JWT Debug: User ID: {jwtPayload.userId} | Game:{" "}
            {jwtPayload.gameId} | Expires:{" "}
            {jwtPayload.exp
              ? new Date(jwtPayload.exp * 1000).toLocaleString("th-TH")
              : "Never"}
          </AlertDescription>
        </Alert>
      )}

      {/* API Status Indicator */}
      {apiError && (
        <Alert className="mb-4 mx-4 mt-4 border-orange-200 bg-orange-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            เชื่อมต่อ API ไม่สำเร็จ: {apiError} - กำลังแสดงข้อมูลตัวอย่าง
          </AlertDescription>
        </Alert>
      )}

      {/* Debug Panel - แสดงเฉพาะเมื่อมีข้อมูล API */}

      {isLoadingApi && (
        <div className="mx-4 mt-4 mb-4">
          <div className="flex items-center justify-center p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
            <span className="text-blue-800 font-medium">
              กำลังโหลดข้อมูลหวยล่าสุด...
            </span>
          </div>
        </div>
      )}

      {/* {!isLoadingApi && !apiError && apiLotteries.length > 0 && (
        <div className="mx-4 mt-4 mb-4">
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2 animate-pulse"></div>
              <span className="text-green-800 font-medium">
                ข้อมูลสดจาก API • พบหวย {apiLotteries.length} รายการ
              </span>
            </div>
            <div className="mt-2 text-sm text-green-600">
              อัพเดทล่าสุด: {new Date().toLocaleString("th-TH")}
            </div>
          </div>
        </div>
      )} */}

      {isMobile ? (
        <div className="bg-gray-50 min-h-screen">
          <HomeHeader />

          {/* User Profile Card - Mobile */}
          <div className="px-4 pt-4">
            <UserProfileCard />
          </div>

          {/* Promotion Carousel */}
          <div className="px-4 pt-4 pb-4 bg-white">
            <Carousel
              opts={{ align: "start", loop: true }}
              setApi={setCarouselApi}
              className="relative"
            >
              <CarouselContent className="-ml-4">
                {promotionSlides.map((slide) => (
                  <CarouselItem key={slide.id} className="pl-4 basis-full">
                    <div className="relative h-32 rounded-lg overflow-hidden shadow-sm group">
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        priority={slide.id <= 2}
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      <Link href={slide.link} className="absolute inset-0">
                        <span className="sr-only">ดูโปรโมชั่น {slide.alt}</span>
                      </Link>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="absolute bottom-2 left-0 right-0 flex justify-center space-x-1.5">
                {promotionSlides.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1.5 rounded-full transition-all ${
                      index === currentSlide
                        ? "bg-orange-500 w-4"
                        : "bg-gray-300/80 w-1.5"
                    }`}
                  />
                ))}
              </div>
            </Carousel>
          </div>

          {/* Yeekee Section */}
          <div className="px-4 py-2 mb-2">
            <Card className="overflow-hidden shadow-md bg-white">
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-3 relative">
                <div className="absolute inset-0 bg-[url('/abstract-blue-swirls.png')] opacity-10 bg-cover bg-center"></div>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg font-bold flex items-center">
                      <Hash className="w-5 h-5 mr-1.5" />
                      หวยจับยี่กี
                    </CardTitle>
                    <CardDescription className="text-indigo-100 text-xs mt-0.5">
                      88 รอบ/วัน, ออกทุก 15 นาที
                    </CardDescription>
                  </div>
                  <Link href="/lottery-yeekee">
                    <Badge
                      variant="secondary"
                      className="bg-white/20 text-white hover:bg-white/30"
                    >
                      ดูทั้งหมด <ArrowRight className="ml-1 h-3 w-3" />
                    </Badge>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-3">
                <div className="grid grid-cols-2 gap-2">
                  {yeekeeRounds
                    .filter((r) => ["open", "drawing"].includes(r.status))
                    .slice(0, 2)
                    .map((round) => (
                      <MobileYeekeeCard key={round.id} round={round} />
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lottery Sections */}
          <div className="px-4 space-y-4 pb-20">
            {processedApiData.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                ไม่มีข้อมูลหวยที่จะแสดง
              </div>
            )}
            {processedApiData.map((category, index) => {
              console.log(
                `🎨 Rendering mobile category ${index + 1}: "${
                  category.name
                }" with ${category.lotteries.length} lotteries`
              );

              // Extra debug for foreign lottery
              if (category.name === "หวยต่างประเทศ") {
                console.log("🚨 DEBUGGING FOREIGN LOTTERY:");
                console.log("  - Raw category object:", category);
                console.log("  - Lotteries array:", category.lotteries);
                console.log("  - apiLotteries state:", apiLotteries);
                console.log(
                  "  - processedApiData length:",
                  processedApiData.length
                );
              }

              // กำหนด flagSrc และ theme ตามชื่อ category
              let flagSrc = "/default.png";
              let theme:
                | "thai"
                | "international"
                | "stock"
                | "stock_vip"
                | "daily"
                | "mekong"
                | undefined = undefined;
              let isVip = false;

              if (
                category.name.includes("ไทย") ||
                category.name.includes("รัฐบาล")
              ) {
                flagSrc = "/thailand-flag.png";
                theme = "thai";
              } else if (category.name.includes("แม่โขง")) {
                flagSrc = "/laos-flag.png";
                theme = "mekong";
              } else if (category.name.includes("หุ้น")) {
                theme = "stock";
                if (category.name.includes("VIP")) {
                  theme = "stock_vip";
                  isVip = true;
                }
              } else if (category.name.includes("รายวัน")) {
                theme = "daily";
              } else if (category.name.includes("ต่างประเทศ")) {
                theme = "international";
              }

              return (
                <LotteryAllListGrid
                  key={index}
                  title={category.name}
                  subtitle={
                    index === 0 && category.name.includes("ไทย")
                      ? `${thaiLotteryDrawDate}${
                          !isLoadingApi && apiLotteries.length > 0
                            ? " • ข้อมูลสด"
                            : ""
                        }`
                      : !isLoadingApi && apiLotteries.length > 0
                      ? ""
                      : undefined
                  }
                  flagSrc={flagSrc}
                  lotteries={category.lotteries}
                  initialExpanded={index === 0}
                  theme={theme}
                  isVip={isVip}
                  isMobile={true}
                />
              );
            })}
          </div>
        </div>
      ) : (
        <div className="container mx-auto py-4 px-[5px] lg:px-8">
          <HomeHeader />

          {/* User Profile Card - Desktop */}
          <UserProfileCard />

          <div className="mb-6">
            <Carousel
              opts={{
                align: "start",
                loop: true,
                slidesToScroll: 1,
                containScroll: false,
                dragFree: false,
              }}
              className="relative"
              setApi={setCarouselApi}
            >
              <CarouselContent className="-ml-4 md:-ml-4">
                {promotionSlides.map((slide) => (
                  <CarouselItem
                    key={slide.id}
                    className="pl-4 md:pl-4 basis-1/3 md:basis-1/3"
                  >
                    <div className="relative h-[167.47px] rounded-lg overflow-hidden shadow-md group transition-all duration-300 hover:shadow-lg hover:scale-[1.02]">
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        width={644}
                        height={167.47}
                        priority={slide.id <= 3}
                        className="object-cover w-full h-full rounded-lg transition-transform duration-500 group-hover:scale-105"
                      />

                      <Link href={slide.link} className="absolute inset-0">
                        <span className="sr-only">ดูโปรโมชั่น {slide.alt}</span>
                      </Link>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="absolute left-1 top-1/2 transform -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white w-10 h-10 rounded-full flex items-center justify-center z-30 backdrop-blur-sm transition-all border-0" />
              <CarouselNext className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-black/20 hover:bg-black/40 text-white w-10 h-10 rounded-full flex items-center justify-center z-30 backdrop-blur-sm transition-all border-0" />

              <div className="absolute bottom-3 left-0 right-0 flex justify-center space-x-1.5 z-30">
                {promotionSlides.map((_, index) => {
                  return (
                    <div
                      key={index}
                      className={`h-1.5 rounded-full transition-all ${
                        index === currentSlide
                          ? "bg-orange-500 w-5"
                          : "bg-gray-300 w-1.5 hover:bg-gray-400"
                      }`}
                    />
                  );
                })}
              </div>
            </Carousel>
          </div>

          {/* หวยยี่กี่ */}
          <div className="mb-6">
            <Card className="overflow-hidden shadow-md">
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('/abstract-blue-swirls.png')] opacity-10 bg-cover bg-center"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/50 to-transparent"></div>

                <div className="relative z-10 flex justify-between items-center">
                  <div>
                    <CardTitle className="text-2xl font-bold flex items-center text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]">
                      <Hash className="w-6 h-6 mr-2" />
                      หวยจับยี่กี
                      <Badge className="ml-3 bg-yellow-500/90 text-white font-normal text-sm">
                        ออกทุก 15 นาที
                      </Badge>
                    </CardTitle>
                    <CardDescription className="text-indigo-100 mt-1 text-base drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">
                      88 รอบ/วัน • 00:00-22:00 • จ่ายสูงสุด x90
                    </CardDescription>
                  </div>
                  <Link
                    href="/lottery-yeekee"
                    className="text-white bg-indigo-500/30 hover:bg-indigo-500/50 px-4 py-2 rounded-lg transition-colors flex items-center"
                  >
                    ดูทั้งหมด <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </div>
              </CardHeader>

              <CardContent className="p-6 bg-gradient-to-b from-indigo-50 to-white">
                <div className="mb-4 flex items-center justify-between bg-indigo-100/70 rounded-lg p-3 text-indigo-800 backdrop-blur-sm border border-indigo-200">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2 text-indigo-600" />
                    <span className="font-medium">
                      วันที่{" "}
                      {currentTime
                        ? currentTime.toLocaleDateString("th-TH")
                        : "..."}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 mr-2 text-indigo-600" />
                    <span className="font-medium">
                      {currentTime
                        ? currentTime.toLocaleTimeString("th-TH", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "..:.."}{" "}
                      น.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-6">
                  <div className="flex flex-col items-center bg-white rounded-lg border border-blue-100 p-4 shadow-sm">
                    <span className="text-sm text-blue-600">
                      รอบที่เปิดรับแทง
                    </span>
                    <span className="text-2xl font-bold text-blue-700">
                      {isMounted
                        ? yeekeeRounds.filter((r) => r.status === "open").length
                        : "..."}
                    </span>
                  </div>
                  <div className="flex flex-col items-center bg-white rounded-lg border border-purple-100 p-4 shadow-sm">
                    <span className="text-sm text-purple-600">รอบถัดไป</span>
                    <span className="text-2xl font-bold text-purple-700">
                      #
                      {isMounted
                        ? yeekeeRounds.find((r) => r.status === "upcoming")
                            ?.roundNumber || "-"
                        : "-"}
                    </span>
                  </div>
                  <div className="flex flex-col items-center bg-white rounded-lg border border-emerald-100 p-4 shadow-sm">
                    <span className="text-sm text-emerald-600">
                      ผู้เล่นทั้งหมด
                    </span>
                    <span className="text-2xl font-bold text-emerald-700">
                      1,254
                    </span>
                  </div>
                  <div className="flex flex-col items-center bg-white rounded-lg border border-amber-100 p-4 shadow-sm">
                    <span className="text-sm text-amber-600">
                      มูลค่าการซื้อ
                    </span>
                    <span className="text-2xl font-bold text-amber-700">
                      ฿245,000
                    </span>
                  </div>
                </div>

                <div className="flex border-b border-blue-100 bg-white mb-4">
                  {[
                    { key: "current", label: "รอบปัจจุบัน" },
                    { key: "results", label: "ผลล่าสุด" },
                    { key: "all", label: "ตารางหวยยี่กี 88 รอบ" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      className={`py-3 px-5 text-sm font-medium transition-colors ${
                        yeekeeActiveTab === tab.key
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-500 hover:text-blue-700"
                      }`}
                      onClick={() => setYeekeeActiveTab(tab.key)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {yeekeeActiveTab === "current" ? (
                  <div className="grid grid-cols-2 gap-4">
                    {isMounted &&
                      yeekeeRounds
                        .filter((round) =>
                          ["drawing", "open"].includes(round.status)
                        )
                        .map((round) => (
                          <Card
                            key={round.id}
                            className={`overflow-hidden border ${
                              round.status === "drawing"
                                ? "bg-gradient-to-br from-yellow-50 to-amber-50 border-amber-200"
                                : "bg-gradient-to-br from-green-50 to-emerald-50 border-emerald-200"
                            }`}
                          >
                            <div
                              className={`h-2 bg-gradient-to-r ${
                                round.status === "drawing"
                                  ? "from-yellow-400 to-amber-500"
                                  : "from-green-400 to-emerald-500"
                              }`}
                            ></div>
                            <CardContent className="p-4">
                              <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center">
                                  <div
                                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${
                                      round.status === "drawing"
                                        ? "from-yellow-400 to-amber-500"
                                        : "from-green-400 to-emerald-500"
                                    } flex items-center justify-center mr-3 text-white font-bold text-lg shadow-md`}
                                  >
                                    {round.roundNumber}
                                  </div>
                                  <h4
                                    className={`font-bold text-lg ${
                                      round.status === "drawing"
                                        ? "text-amber-800"
                                        : "text-emerald-800"
                                    }`}
                                  >
                                    รอบที่ {round.roundNumber}
                                  </h4>
                                </div>
                                {round.status === "drawing" ? (
                                  <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-sm px-3 py-1">
                                    กำลังออกผล
                                  </Badge>
                                ) : (
                                  <Badge className="bg-green-100 text-green-700 border-green-200 text-sm px-3 py-1">
                                    เปิดรับแทง
                                  </Badge>
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-3 mb-3">
                                <div
                                  className={`flex items-center ${
                                    round.status === "drawing"
                                      ? "text-amber-700 bg-amber-100/70 border-amber-200"
                                      : "text-emerald-700 bg-emerald-100/70 border-emerald-200"
                                  } rounded-lg p-2 border`}
                                >
                                  <Clock
                                    className={`mr-2 ${
                                      round.status === "drawing"
                                        ? "text-amber-600"
                                        : "text-emerald-600"
                                    }`}
                                  />
                                  <span className="font-medium">
                                    {round.status === "open" &&
                                    round.timeLeftDisplay
                                      ? `เหลือ ${round.timeLeftDisplay}`
                                      : "กำลังออกผล"}
                                  </span>
                                </div>
                                <div
                                  className={`flex items-center ${
                                    round.status === "drawing"
                                      ? "text-amber-700 bg-amber-100/70 border-amber-200"
                                      : "text-emerald-700 bg-emerald-100/70 border-emerald-200"
                                  } rounded-lg p-2 border`}
                                >
                                  <Users
                                    className={`mr-2 ${
                                      round.status === "drawing"
                                        ? "text-amber-600"
                                        : "text-emerald-600"
                                    }`}
                                  />
                                  <span className="font-medium">
                                    {round.participants} คน
                                  </span>
                                </div>
                              </div>

                              {round.status === "drawing" ? (
                                <div className="bg-amber-100 p-3 rounded-lg border border-amber-200 mb-3 flex items-center justify-center">
                                  <div className="animate-pulse">
                                    <div className="flex items-center justify-center">
                                      <div className="h-8 w-8 rounded-full bg-amber-300 flex items-center justify-center">
                                        <Hash className="text-amber-700" />
                                      </div>
                                      <div className="h-8 w-8 rounded-full bg-amber-400 flex items-center justify-center mx-2">
                                        <Hash className="text-amber-800" />
                                      </div>
                                      <div className="h-8 w-8 rounded-full bg-amber-500 flex items-center justify-center">
                                        <Hash className="text-white" />
                                      </div>
                                    </div>
                                  </div>
                                  <span className="font-medium text-amber-800 text-lg ml-3">
                                    กำลังออกผลรางวัล...
                                  </span>
                                </div>
                              ) : (
                                <div className="mb-3">
                                  <div className="w-full bg-emerald-100 rounded-full h-2.5 mb-1">
                                    <div
                                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-2.5 rounded-full"
                                      style={{
                                        width: `${round.progress || 0}%`,
                                      }}
                                    ></div>
                                  </div>
                                  <div className="flex justify-between text-xs text-emerald-700">
                                    <span>เปิดรับแทง</span>
                                    <span>ปิดรับแทง</span>
                                  </div>
                                </div>
                              )}

                              <Link
                                href={`/lottery-yeekee?round=${round.roundNumber}`}
                              >
                                <Button
                                  className={`w-full h-10 ${
                                    round.status === "drawing"
                                      ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
                                      : "bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                                  } text-white shadow-md`}
                                >
                                  {round.status === "drawing"
                                    ? "ดูการออกผล"
                                    : "แทงหวย"}
                                </Button>
                              </Link>
                            </CardContent>
                          </Card>
                        ))}

                    <Card className="overflow-hidden border border-indigo-200 bg-gradient-to-br from-purple-50 to-indigo-50 col-span-2">
                      <CardHeader className="p-4 border-b border-indigo-200 bg-indigo-100/60">
                        <CardTitle className="text-lg font-bold text-indigo-800 flex items-center">
                          <Clock className="w-5 h-5 mr-2 text-indigo-600" />
                          รอบถัดไปที่แทงล่วงหน้าได้
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-4">
                        <div className="grid grid-cols-3 gap-4">
                          {isMounted &&
                            yeekeeRounds
                              .filter((round) => round.status === "upcoming")
                              .slice(0, 3)
                              .map((round) => (
                                <Card
                                  key={round.id}
                                  className="overflow-hidden border border-indigo-200 bg-white"
                                >
                                  <div className="h-1.5 bg-gradient-to-r from-purple-400 to-indigo-500"></div>
                                  <CardContent className="p-3">
                                    <div className="flex justify-between items-center mb-2">
                                      <div className="flex items-center">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center mr-2 text-white font-bold shadow-sm">
                                          {round.roundNumber}
                                        </div>
                                        <h4 className="font-bold text-indigo-800">
                                          รอบที่ {round.roundNumber}
                                        </h4>
                                      </div>
                                      <Badge className="bg-purple-100 text-purple-700 border-purple-200 text-xs">
                                        แทงล่วงหน้า
                                      </Badge>
                                    </div>
                                    <div className="flex items-center text-indigo-700 bg-indigo-100/70 rounded-md p-2 border border-indigo-200 mb-2">
                                      <Clock className="mr-2 text-indigo-600" />
                                      <span className="font-medium">
                                        {round.startTime} - {round.endTime} น.
                                      </span>
                                    </div>
                                    <Link
                                      href={`/lottery-yeekee?round=${round.roundNumber}`}
                                    >
                                      <Button className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white shadow-md">
                                        แทงล่วงหน้า
                                      </Button>
                                    </Link>
                                  </CardContent>
                                </Card>
                              ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : yeekeeActiveTab === "results" ? (
                  <div className="grid grid-cols-3 gap-4">
                    {isMounted &&
                      yeekeeRounds
                        .filter((round) => round.status === "completed")
                        .slice(0, 6)
                        .map((round) => (
                          <Card
                            key={round.id}
                            className="overflow-hidden border border-blue-200 shadow-sm hover:shadow-md transition-all bg-white"
                          >
                            <div className="h-1.5 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
                            <CardContent className="p-3">
                              <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center mr-2 text-white font-bold shadow-sm">
                                    {round.roundNumber}
                                  </div>
                                  <h4 className="font-bold text-indigo-800">
                                    รอบที่ {round.roundNumber}
                                  </h4>
                                </div>
                                <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
                                  ออกผลแล้ว
                                </Badge>
                              </div>

                              <div className="mb-2">
                                <div className="flex items-center text-sm text-indigo-700 bg-indigo-100/70 rounded-md p-1.5 border border-indigo-200 mb-1.5">
                                  <Clock className="mr-1.5 text-indigo-600" />
                                  <span className="font-medium">
                                    {round.startTime} - {round.endTime} น.
                                  </span>
                                </div>
                              </div>

                              <div className="bg-blue-50 p-2 rounded-lg border border-blue-200 mb-2 grid grid-cols-2 gap-2 text-center">
                                <div>
                                  <div className="text-xs text-blue-600 font-medium mb-1">
                                    3 ตัวบน
                                  </div>
                                  <div className="flex justify-center space-x-1">
                                    {round.result?.top3
                                      ?.split("")
                                      .map((digit: string, index: number) => (
                                        <div
                                          key={index}
                                          className="w-7 h-7 flex items-center justify-center text-base font-bold bg-gradient-to-b from-indigo-50 to-indigo-100 rounded-md border border-indigo-200 shadow-sm"
                                        >
                                          {digit}
                                        </div>
                                      ))}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-xs text-blue-600 font-medium mb-1">
                                    2 ตัวล่าง
                                  </div>
                                  <div className="flex justify-center space-x-1">
                                    {round.result?.bottom2
                                      ?.split("")
                                      .map((digit: string, index: number) => (
                                        <div
                                          key={index}
                                          className="w-7 h-7 flex items-center justify-center text-base font-bold bg-gradient-to-b from-indigo-50 to-indigo-100 rounded-md border border-indigo-200 shadow-sm"
                                        >
                                          {digit}
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              </div>

                              <Link href={`/lottery-yeekee?round=${round.id}`}>
                                <Button
                                  variant="outline"
                                  className="w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50 shadow-sm"
                                >
                                  <Trophy className="h-4 w-4 mr-1" />
                                  ดูรายละเอียด
                                </Button>
                              </Link>
                            </CardContent>
                          </Card>
                        ))}
                  </div>
                ) : (
                  <div>
                    <div className="mb-4 bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <h3 className="text-lg font-bold text-blue-800 mb-1">
                        ตารางหวยยี่กี 88 รอบ
                      </h3>
                      <p className="text-blue-600">
                        ออกผลทุก 15 นาที ตั้งแต่ 00:00 น. - 22:00 น.
                      </p>
                    </div>

                    <div className="grid grid-cols-4 gap-2 mb-4">
                      <div className="bg-indigo-100 p-2 rounded-lg text-center">
                        <span className="text-indigo-800 font-medium">
                          สถานะ
                        </span>
                      </div>
                      <div className="col-span-3 grid grid-cols-3 gap-2">
                        <div className="bg-green-100 p-2 rounded-lg text-center flex items-center justify-center">
                          <div className="w-3 h-3 bg-green-500 rounded-full mr-1"></div>
                          <span className="text-green-800 font-medium">
                            เปิดรับแทง
                          </span>
                        </div>
                        <div className="bg-yellow-100 p-2 rounded-lg text-center flex items-center justify-center">
                          <div className="w-3 h-3 bg-yellow-500 rounded-full mr-1"></div>
                          <span className="text-yellow-800 font-medium">
                            กำลังออกผล
                          </span>
                        </div>
                        <div className="bg-blue-100 p-2 rounded-lg text-center flex items-center justify-center">
                          <div className="w-3 h-3 bg-blue-500 rounded-full mr-1"></div>
                          <span className="text-blue-800 font-medium">
                            ออกผลแล้ว
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2">
                      {Array.from({ length: 22 }, (_, i) => (
                        <div
                          key={i}
                          className="border border-gray-200 rounded-lg"
                        >
                          <div className="bg-gray-100 p-2 text-center font-medium text-gray-700">
                            ช่วงที่ {i + 1}
                          </div>
                          <div className="grid grid-cols-1 gap-1 p-2">
                            {Array.from({ length: 4 }, (_, j) => {
                              const roundIndex = i * 4 + j;
                              const round = isMounted
                                ? yeekeeRounds[roundIndex]
                                : null;
                              if (!round)
                                return (
                                  <div
                                    key={j}
                                    className="p-2 rounded-lg bg-gray-100 animate-pulse h-[34px]"
                                  ></div>
                                );

                              return (
                                <Link
                                  href={`/lottery-yeekee?round=${round.roundNumber}`}
                                  key={j}
                                >
                                  <div
                                    className={`p-2 rounded-lg flex items-center justify-between ${
                                      round.status === "open"
                                        ? "bg-green-100 text-green-800"
                                        : round.status === "drawing"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : round.status === "completed"
                                        ? "bg-blue-100 text-blue-800"
                                        : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    <div className="flex items-center">
                                      <div
                                        className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 text-white font-bold text-xs ${
                                          round.status === "open"
                                            ? "bg-green-500"
                                            : round.status === "drawing"
                                            ? "bg-yellow-500"
                                            : round.status === "completed"
                                            ? "bg-blue-500"
                                            : "bg-gray-500"
                                        }`}
                                      >
                                        {round.roundNumber}
                                      </div>
                                      <span className="text-xs">
                                        {round.startTime}
                                      </span>
                                    </div>
                                    {round.result && (
                                      <div className="text-right">
                                        <div className="text-xs font-bold text-blue-700">
                                          {round.result.top3}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                          {round.result.bottom2}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 text-center">
                  <Link
                    href="/lottery-yeekee"
                    className="inline-flex items-center justify-center px-5 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 text-base font-medium shadow-md transition-all"
                  >
                    ดูหวยจับยี่กีทั้งหมด <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dynamic Lottery Categories from API */}
          {processedApiData.length === 0 && (
            <div className="text-center py-8 text-gray-500 text-xl">
              ไม่มีข้อมูลหวยที่จะแสดง
            </div>
          )}
          {processedApiData.map((category, index) => {
            console.log(
              `🖥️ Rendering desktop category ${index + 1}: "${
                category.name
              }" with ${category.lotteries.length} lotteries`
            );

            // กำหนด flagSrc และ theme ตามชื่อ category
            let flagSrc = "/default.png";
            let theme:
              | "thai"
              | "international"
              | "stock"
              | "stock_vip"
              | "daily"
              | "mekong"
              | undefined = undefined;
            let isVip = false;

            if (
              category.name.includes("ไทย") ||
              category.name.includes("รัฐบาล")
            ) {
              flagSrc = "/thailand-flag.png";
              theme = "thai";
            } else if (category.name.includes("แม่โขง")) {
              flagSrc = "/laos-flag.png";
              theme = "mekong";
            } else if (category.name.includes("หุ้น")) {
              theme = "stock";
              if (category.name.includes("VIP")) {
                theme = "stock_vip";
                isVip = true;
              }
            } else if (category.name.includes("รายวัน")) {
              theme = "daily";
            } else if (category.name.includes("ต่างประเทศ")) {
              theme = "international";
            }

            return (
              <div key={index} className="mb-8">
                <h2 className="text-2xl font-bold mb-4">{category.name}</h2>
                <LotteryAllListGrid
                  title={category.name}
                  subtitle={
                    index === 0 && category.name.includes("ไทย")
                      ? `${thaiLotteryDrawDate}${
                          !isLoadingApi && apiLotteries.length > 0
                            ? " • ข้อมูลสด"
                            : ""
                        }`
                      : !isLoadingApi && apiLotteries.length > 0
                      ? ""
                      : undefined
                  }
                  flagSrc={flagSrc}
                  lotteries={category.lotteries}
                  initialExpanded={true}
                  theme={theme}
                  isVip={isVip}
                />
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
