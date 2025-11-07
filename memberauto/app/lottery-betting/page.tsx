"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast, useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useBettingSessionKeepAlive } from "@/hooks/useSessionKeepAlive";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Plus,
  Gift,
  Clock,
  FileText,
  Trash2,
  X,
  Search,
  Zap,
  Star,
  RotateCcw,
  Check,
  CreditCard,
  Wallet,
  Send,
  List,
  Heart,
  Minus,
  Calculator,
  Save,
  Copy,
  TrendingUp,
  RefreshCw,
  CheckCircle,
  Sparkles,
  Loader2,
  Grid3X3,
  Pencil,
  Info,
  AlertCircle,
} from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useMobile } from "@/hooks/use-mobile";
import { lotteries } from "@/data/lotteries";
import {
  NumberSetSelector,
  BetPayload,
} from "@/components/lottery/number-set-selector";
import { lotteryService } from "@/services/lottery";
import { betService, CreateBetPayload } from "@/services/bet";

import { Badge } from "@/components/ui/badge";

// ประเภทข้อมูลสำหรับโหมดการป้อนข้อมูล
type InputMode = "manual" | "set" | "lucky" | "preset";

// ประเภทข้อมูลสำหรับรายการแทง
interface BetItem {
  type: string;
  number: string;
  amount: number;
  category: string;
  label: string;
  potentialWinning: number;
  rate: number;
}

// ประเภทข้อมูลสำหรับรายการแทงที่บันทึก
interface SavedBetList {
  id: string;
  name: string;
  date: string;
  items: BetItem[];
  totalAmount: number;
  potentialWinnings: number;
}

export default function LotteryBettingPage() {
  console.log("LotteryBettingPage started");
  const router = useRouter();
  const searchParams = useSearchParams();

  // ใช้ optional chaining เพื่อป้องกัน null
  const lud = searchParams?.get("lud") || ""; // line user id (ใช้เป็น username ภายหลัง)
  const pid = searchParams?.get("pid") || ""; // lotto_periods._id
  const lotteryId = searchParams?.get("id") || "";
  const lotteryType = searchParams?.get("type") || "";
  const roundNumber = searchParams?.get("round") || "";
  const endTime = searchParams?.get("endTime") || "";
  const timeLeft = searchParams?.get("timeLeft") || "";
  const lotteryName = searchParams?.get("lotteryName") || "";
  const drawDate = searchParams?.get("drawDate") || "";
  const initialDrawTime = searchParams?.get("drawTime") || ""; // Renamed to avoid conflict
  const startTime = searchParams?.get("startTime") || "";
  const isMobile = useMobile();
  const { toast } = useToast();

  // สถานะสำหรับข้อมูลหวยจาก API
  const [apiLotteryData, setApiLotteryData] = useState<any>(null);
  const [isLoadingLotteryData, setIsLoadingLotteryData] =
    useState<boolean>(false);
  const [lotteryDataError, setLotteryDataError] = useState<string | null>(null);

  // External session/user derived from URL params (no JWT required)
  const [externalUser, setExternalUser] = useState<{
    id: string;
    username: string;
    name?: string;
    remainCredit: number;
  } | null>(null);

  // ยกเลิกการ persist session ในเครื่อง (ไม่ใช้ localStorage อีกต่อไป)
  useEffect(() => {}, [lud, pid]);

  // โหลดข้อมูลผู้ใช้จาก lud และรอบหวยจาก pid แบบสั้นที่สุด (ขนานกัน)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!lud && !pid) return;
      try {
        setIsLoadingLotteryData(true);
        setLotteryDataError(null);

        // เรียก endpoint เดียวบน server เพื่อลด CORS/รอบเรียก
        const res = await fetch(
          "https://api.ultra7.uk/api/lottery/ensure-and-period",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lud, pid, name: lud }),
          }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;

        if (data?.user) {
          const u = data.user;
          setExternalUser({
            id: u.id || u.userId,
            username: u.username || lud,
            name: u.name || u.username || lud,
            remainCredit: u.remainCredit || 0,
          });
        }

        if (data?.period) {
          setApiLotteryData(data.period);
        }
      } catch (err: any) {
        if (cancelled) return;
        setLotteryDataError(
          err?.response?.data?.message ||
            err?.message ||
            "เกิดข้อผิดพลาดในการโหลดข้อมูล"
        );
      } finally {
        if (!cancelled) setIsLoadingLotteryData(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [lud, pid]);

  // หาหวยจาก ID ที่ส่งมา หรือใช้ข้อมูลจาก URL parameters ถ้าเป็นหวยยี่กี
  const selectedLottery = useMemo(() => {
    if (lotteryType === "yeekee" && roundNumber && lotteryName) {
      return {
        id: parseInt(roundNumber),
        name: lotteryName
          ? decodeURIComponent(lotteryName)
          : `หวยยี่กี รอบที่ ${roundNumber}`,
        image: "/images/yeekee-logo.png",
        drawDate: drawDate
          ? decodeURIComponent(drawDate)
          : new Date().toLocaleDateString("th-TH"),
        timeRemaining: timeLeft || "00:00",
        isYeekee: true,
        startTime: startTime ? decodeURIComponent(startTime) : "N/A",
        endTime: endTime ? decodeURIComponent(endTime) : "N/A",
        drawTime: null, // Explicitly set drawTime to null for Yeekee
        closeAt: null,
        openAt: null,
      };
    }

    // ใช้ข้อมูลจาก API ถ้ามี
    if (apiLotteryData) {
      const formatDate = (dateString: string) => {
        try {
          return new Date(dateString).toLocaleDateString("th-TH", {
            timeZone: "Asia/Bangkok",
            year: "numeric",
            month: "long",
            day: "numeric",
          });
        } catch {
          return "N/A";
        }
      };

      const formatTime = (dateString: string) => {
        try {
          return new Date(dateString).toLocaleTimeString("th-TH", {
            timeZone: "Asia/Bangkok",
            hour: "2-digit",
            minute: "2-digit",
          });
        } catch {
          return "N/A";
        }
      };

      // console.log(
      //   "🔍 Processing API data structure:",
      //   JSON.stringify(apiLotteryData, null, 2)
      // );

      return {
        id: apiLotteryData.id || apiLotteryData._id,
        name: apiLotteryData.name || "ไม่ระบุชื่อ",
        image: apiLotteryData.image || "/images/default-lottery.png",
        drawDate: formatDate(apiLotteryData.closeAt),
        timeRemaining: "00:00", // จะคำนวณใหม่ด้านล่าง
        isYeekee: false,
        startTime: null,
        endTime: null,
        drawTime: formatTime(apiLotteryData.closeAt),
        closeAt: apiLotteryData.closeAt,
        openAt: apiLotteryData.openAt,
        // เพิ่มข้อมูลเพิ่มเติม
        status: apiLotteryData.status,
        category: apiLotteryData.category,
      };
    }

    // ถ้าไม่มีข้อมูลจาก API ให้ใช้ static data เป็น fallback
    const lotteryData = lotteryId
      ? lotteries.find((l) => l.id === Number.parseInt(lotteryId))
      : lotteries[0];
    if (lotteryData) {
      return {
        ...lotteryData,
        image: lotteryData.image || "/images/default-lottery.png", // Default image
        isYeekee: false,
        startTime: null,
        endTime: null,
        // Use initialDrawTime for non-Yeekee lotteries
        drawTime: initialDrawTime
          ? decodeURIComponent(initialDrawTime)
          : lotteryData.drawTime || "N/A",
        closeAt: null,
        openAt: null,
      };
    }
    return {
      id: 0,
      name: "ไม่พบหวย",
      image: "/images/default-lottery.png",
      drawDate: "N/A",
      timeRemaining: "00:00",
      isYeekee: false,
      startTime: null,
      endTime: null,
      drawTime: "N/A",
      closeAt: null,
      openAt: null,
    }; // Return a default object if no lottery is found
  }, [
    lotteryId,
    lotteryType,
    roundNumber,
    lotteryName,
    drawDate,
    initialDrawTime,
    endTime,
    timeLeft,
    startTime,
    apiLotteryData, // เพิ่ม dependency
  ]);

  // สถานะสำหรับการเลือกโหมดการป้อนตัวเลข
  const [inputMode, setInputMode] = useState<InputMode>("manual");

  // สถานะสำหรับการเลือกประเภทการแทง
  const [betCategory, setBetCategory] = useState<string>("2-digit");
  const [betType, setBetType] = useState<string>("2บน");

  // สถานะสำหรับการเลือกหลายปุ่มสำหรับ 3 ตัว (รองรับการกดค้าง)
  const [selected3DigitTypes, setSelected3DigitTypes] = useState<string[]>([]);

  // สถานะสำหรับจับวิน
  // จำนวนสูงสุดของเลขที่เลือกได้สำหรับจับวิน (สามารถปรับเปลี่ยนได้)
  const MAX_WIN_NUMBERS = 7;
  const [showWinBetting, setShowWinBetting] = useState<boolean>(false);
  const [selectedWinNumbers, setSelectedWinNumbers] = useState<
    { value: string; selected: boolean }[]
  >([]);
  const [winOptions, setWinOptions] = useState<{
    flip: boolean;
    double: boolean;
  }>({
    flip: false,
    double: false,
  });
  const [win2TopAmount, setWin2TopAmount] = useState<number>(0);
  const [win2BottomAmount, setWin2BottomAmount] = useState<number>(0);
  const [win3TopAmount, setWin3TopAmount] = useState<number>(0);
  const [win3TosAmount, setWin3TosAmount] = useState<number>(0);
  const [generatedWinNumbers, setGeneratedWinNumbers] = useState<string[]>([]);

  // สถานะสำหรับตัวเลขที่แทง
  const [selectedNumbers, setSelectedNumbers] = useState<BetItem[]>([]);

  // สถานะสำหรับตัวเลขที่กำลังป้อน
  const [currentInput, setCurrentInput] = useState<string[]>(["", ""]);

  // สถานะสำหรับตัวเลขที่แสดงผล (เพื่อแสดงครบก่อนเคลียร์)
  const [displayInput, setDisplayInput] = useState<string[]>(["", ""]);

  // เก็บ timeout ID เพื่อสามารถ clear ได้
  const clearTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // สถานะสำหรับจำนวนเงินที่แทง
  const [betAmount, setBetAmount] = useState<number>(1);

  // สถานะสำหรับการแสดงหน้าใส่ราคา
  const [showPriceInput, setShowPriceInput] = useState<boolean>(false);

  // สถานะสำหรับการแสดงหน้าใส่ราคาทั้งหมด
  const [showGlobalPriceInput, setShowGlobalPriceInput] =
    useState<boolean>(false);
  const [globalBetAmount, setGlobalBetAmount] = useState<number>(1);

  // สถานะสำหรับเวลาที่เหลือ
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 12,
    minutes: 30,
    seconds: 0,
  });

  // สถานะสำหรับการแสดงเลขเด็ด
  const [showHotNumbers, setShowHotNumbers] = useState<boolean>(false);

  // สถานะสำหรับ popup หมดเวลา
  const [showTimeUpDialog, setShowTimeUpDialog] = useState<boolean>(false);

  // สถานะสำหรับการแสดงโปรโมชั่น
  const [showPromotion, setShowPromotion] = useState<boolean>(true);

  // สถานะสำหรับการแสดงเลขโปรด
  const [favoriteNumbers, setFavoriteNumbers] = useState<string[]>([
    "123",
    "456",
    "789",
    "555",
    "999",
    "000",
  ]);

  // สถานะสำหรับการแสดงผลลัพธ์การแทง
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  // สถานะสำหรับการบันทึกรายการแทง
  const [savedBetLists, setSavedBetLists] = useState<SavedBetList[]>([]);
  const [showSavedLists, setShowSavedLists] = useState<boolean>(false);
  const [saveBetName, setSaveBetName] = useState<string>("");
  const [showSaveDialog, setShowSaveDialog] = useState<boolean>(false);

  // สถานะสำหรับการแสดง/ซ่อนเมนูตัวเลขยอดนิยม
  const [showPopularNumbers, setShowPopularNumbers] = useState<boolean>(false);

  // สถานะสำหรับการแสดงเลขเด็ดแนะนำ
  const hotNumbers = useMemo(
    () => [
      { number: "123", reason: "ออกบ่อย 3 งวดล่าสุด", confidence: 85 },
      { number: "456", reason: "เลขมงคลประจำเดือน", confidence: 92 },
      { number: "789", reason: "เลขเด็ดจากอาจารย์ดัง", confidence: 88 },
      { number: "555", reason: "เลขมาแรงจากความฝัน", confidence: 75 },
      { number: "999", reason: "เลขมงคลวันนี้", confidence: 90 },
      { number: "000", reason: "เลขเด็ดจากคนดวงดี", confidence: 82 },
    ],
    []
  );

  // ยกเลิกการโหลด/บันทึกรายการแทงจากเครื่อง (ไม่ใช้ localStorage อีกต่อไป)
  useEffect(() => {}, []);

  // ดึงข้อมูลหวยจาก API เมื่อมี lotteryId (ข้ามทันทีถ้ามี pid มาแล้ว)
  useEffect(() => {
    const fetchLotteryData = async () => {
      if (!lotteryId || lotteryType === "yeekee" || pid) {
        return; // Skip API call for yeekee or when no lotteryId
      }

      setIsLoadingLotteryData(true);
      setLotteryDataError(null);

      try {
        console.log("🚀 Fetching lottery data for ID:", lotteryId);
        const data = await lotteryService.getLotteryById(lotteryId);
        console.log("✅ Raw API data:", data);

        // แปลงข้อมูลจาก Backend API format เป็น Frontend format
        const transformedData = {
          id: data._id,
          name:
            typeof data.name === "object" && data.name[0]?.th
              ? data.name[0].th
              : typeof data.name === "string"
              ? data.name
              : "ไม่ระบุชื่อ",
          closeAt: data.closeAt,
          openAt: data.openAt,
          status: data.status,
          round: data.round,
          detail: data.detail,
          image: data.detail?.[0]?.img_link || "/international-flags.png",
        };

        console.log("🔄 Transformed data:", transformedData);
        console.log("📊 Detail data from API:", transformedData.detail);
        setApiLotteryData(transformedData);
      } catch (error) {
        console.error("❌ Error fetching lottery data:", error);
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        setLotteryDataError(`ไม่สามารถดึงข้อมูลหวยได้: ${errorMessage}`);
      } finally {
        setIsLoadingLotteryData(false);
      }
    };

    fetchLotteryData();
  }, [lotteryId, lotteryType]);

  // ฟังก์ชันดึงอัตราจ่าย default (fallback)
  const getDefaultRate = useCallback((type: string) => {
    switch (type) {
      case "3บน":
        return 900; // อัตราจ่าย 3 ตัวบน
      case "3โต้ด":
        return 120; // อัตราจ่าย 3 ตัวโต๊ด
      case "2บน":
        return 90; // อัตราจ่าย 2 ตัวบน
      case "2ล่าง":
        return 90; // อัตราจ่าย 2 ตัวล่าง
      case "วิ่งบน":
        return 3.2; // อัตราจ่ายวิ่งบน
      case "วิ่งล่าง":
        return 4.2; // อัตราจ่ายวิ่งล่าง
      // รองรับรูปแบบเก่าเพื่อความเข้ากันได้
      case "3-digit-top":
        return 900;
      case "3-digit-tod":
        return 120;
      case "2-digit-top":
        return 90;
      case "2-digit-under":
        return 90;
      case "run-top":
        return 3.2;
      case "run-under":
        return 4.2;
      default:
        return 1.95; // อัตราจ่ายอื่นๆ (สูง/ต่ำ, คู่/คี่)
    }
  }, []);

  // ฟังก์ชันดึงอัตราจ่ายตามประเภทการแทง (ใช้ข้อมูลจาก API)
  const getBetRate = useCallback(
    (type: string) => {
      // ตรวจสอบว่ามีข้อมูล detail จาก API หรือไม่
      if (apiLotteryData?.detail?.[0]?.rates?.[0]?.rate_detail) {
        const rateDetail = apiLotteryData.detail[0].rates[0].rate_detail;
        console.log("🎯 Using API rates from rate_detail:", rateDetail);

        // แปลง type เป็น bet_type_id ที่ตรงกับ API
        let betTypeId = "";

        // แปลงชื่อ type ให้ตรงกับ bet_type_id ใน API
        switch (type) {
          case "3-digit-top":
          case "3บน":
            betTypeId = "3up";
            break;
          case "3-digit-tod":
          case "3โต้ด":
            betTypeId = "3toot";
            break;
          case "2-digit-top":
          case "2บน":
            betTypeId = "2up";
            break;
          case "2-digit-under":
          case "2ล่าง":
            betTypeId = "2down";
            break;
          case "run-top":
          case "วิ่งบน":
            betTypeId = "1up";
            break;
          case "run-under":
          case "วิ่งล่าง":
            betTypeId = "1down";
            break;
          default:
            betTypeId = type;
        }

        // ดึงเรทจ่ายจาก rate_detail
        const rateItem = rateDetail.find(
          (item: any) => item.bet_type_id === betTypeId
        );
        if (rateItem) {
          console.log(
            `✅ Found rate for ${type} (${betTypeId}):`,
            rateItem.pay
          );
          return parseFloat(rateItem.pay);
        }

        console.log(
          `⚠️ No API rate found for ${type} (${betTypeId}), using default`
        );
      }

      // ใช้ค่า default ถ้าไม่มีข้อมูลจาก API
      return getDefaultRate(type);
    },
    [apiLotteryData, getDefaultRate]
  );

  // ฟังก์ชันดึงชื่อประเภทการแทง
  const getBetTypeLabel = useCallback((type: string) => {
    // ตรวจสอบว่าเป็นประเภทพิเศษหรือไม่
    if (type.includes("-")) {
      const parts = type.split("-");
      if (parts.length >= 2) {
        const category = parts[0];
        const value = parts[parts.length - 1];

        if (category.includes("สูง/ต่ำ") || category.includes("คู่/คี่")) {
          return `${category} - ${value}`;
        }
      }
    }

    switch (type) {
      case "3บน":
        return "3 ตัวตรง";
      case "3โต้ด":
        return "3 ตัวโต๊ด";
      case "2บน":
        return "2 ตัวบน";
      case "2ล่าง":
        return "2 ตัวล่าง";
      case "วิ่งบน":
        return "วิ่งบน";
      case "วิ่งล่าง":
        return "วิ่งล่าง";
      // รองรับรูปแบบเก่าเพื่อความเข้ากันได้
      case "3-digit-top":
        return "3 ตัวตรง";
      case "3-digit-tod":
        return "3 ตัวโต๊ด";
      case "2-digit-top":
        return "2 ตัวบน";
      case "2-digit-under":
        return "2 ตัวล่าง";
      case "2-digit-top-reverse":
        return "2 ตัวบนกลับ";
      case "2-digit-under-reverse":
        return "2 ตัวล่างกลับ";
      case "2-digit-top-under":
        return "2 ตัวบน/ล่าง";
      case "2-digit-top-under-reverse":
        return "2 ตัว บลก.";
      case "high-low":
        return "สูง/ต่ำ บน";
      case "19-door":
        return "19 ประตู";
      case "19-door-under":
        return "19 ประตูล่าง";
      default:
        return type;
    }
  }, []);

  // ฟังก์ชันดึงประเภทการแทงหลัก
  const getBetCategory = useCallback((type: string) => {
    // ตรวจสอบว่าเป็นประเภทพิเศษหรือไม่
    if (type.includes("สูง/ต่ำ") || type.includes("คู่/คี่")) {
      return type;
    }

    // กรณีพิเศษสำหรับ 19 ประตู
    if (type === "19-door") {
      return "2-digit";
    }
    if (type === "19-door-under") {
      return "2-digit-under";
    }

    // ตรวจสอบประเภทการแทงภาษาไทย
    if (type === "3บน" || type === "3โต้ด") {
      return "3-digit";
    } else if (type === "2บน" || type === "2ล่าง") {
      return "2-digit";
    } else if (type === "วิ่งบน" || type === "วิ่งล่าง") {
      return "run";
    }

    // รองรับรูปแบบเก่า
    if (type.includes("3-digit-tod")) {
      return "3-digit-tod";
    } else if (type.includes("3-digit")) {
      return "3-digit";
    } else if (type.includes("2-digit-under")) {
      return "2-digit-under";
    } else if (type.includes("2-digit")) {
      return "2-digit";
    } else if (type.includes("run-top")) {
      return "run-top";
    } else if (type.includes("run-under")) {
      return "run-under";
    } else if (type.includes("high-low")) {
      return "high-low";
    }
    return type;
  }, []);

  // นับเวลาถอยหลัง
  useEffect(() => {
    const timer = setInterval(() => {
      if (selectedLottery?.closeAt) {
        // คำนวณเวลาถอยหลังจาก closeAt ของ API
        const now = new Date();
        const closeTime = new Date(selectedLottery.closeAt);
        const diffMs = closeTime.getTime() - now.getTime();

        if (diffMs > 0) {
          const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          const hours = Math.floor(
            (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
          );
          const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

          setTimeRemaining({ days, hours, minutes, seconds });
        } else {
          // หมดเวลาแทงแล้ว
          setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });

          // แสดง popup หมดเวลา
          setShowTimeUpDialog(true);
        }
      } else if (selectedLottery?.isYeekee) {
        // For Yeekee lotteries, parse and update from timeLeft parameter
        const timeLeftParam = searchParams?.get("timeLeft") || "00:00";
        const [minutes, seconds] = timeLeftParam.split(":").map(Number);

        // ตรวจสอบว่าหมดเวลาแล้วหรือไม่
        if (minutes <= 0 && seconds <= 0) {
          setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });

          // แสดง popup หมดเวลา
          setShowTimeUpDialog(true);
        } else {
          setTimeRemaining((prev) => ({
            ...prev,
            minutes: minutes || 0,
            seconds: seconds || 0,
          }));
        }
      } else {
        // For non-API lotteries, use countdown from current state
        setTimeRemaining((prev) => {
          let newSeconds = prev.seconds - 1;
          let newMinutes = prev.minutes;
          let newHours = prev.hours;
          let newDays = prev.days;

          if (newSeconds < 0) {
            newSeconds = 59;
            newMinutes -= 1;
          }

          if (newMinutes < 0) {
            newMinutes = 59;
            newHours -= 1;
          }

          if (newHours < 0) {
            newHours = 23;
            newDays -= 1;
          }

          if (
            newDays < 0 ||
            (newDays === 0 &&
              newHours === 0 &&
              newMinutes === 0 &&
              newSeconds === 0)
          ) {
            // หมดเวลาแทงแล้ว
            newDays = 0;
            newHours = 0;
            newMinutes = 0;
            newSeconds = 0;

            // แสดง popup หมดเวลา
            setShowTimeUpDialog(true);
          }

          return {
            days: newDays,
            hours: newHours,
            minutes: newMinutes,
            seconds: newSeconds,
          };
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [
    selectedLottery?.closeAt,
    selectedLottery?.isYeekee,
    searchParams,
    toast,
    router,
  ]);

  // ฟังก์ชัน getMaxDigits ให้ถูกเพิ่มเข้ามาเพื่อกำหนดจำนวนหลักของตัวเลขที่ต้องป้อน
  const getMaxDigits = useCallback(() => {
    if (betType.includes("3-digit")) {
      return 3; // 3 หลักสำหรับ 3 ตัว
    } else if (betType.includes("2-digit")) {
      return 2; // 2 หลักสำหรับ 2 ตัว
    } else if (
      betType.includes("run") ||
      betType === "front-run" ||
      betType === "back-run" ||
      betType.includes("19-door")
    ) {
      return 1; // 1 หลักสำหรับวิ่ง รูดหน้า รูดหลัง และ 19 ประตู
    }
    return 2; // ค่าเริ่มต้น
  }, [betType]);

  // ฟังก์ชันล้างช่องป้อนตัวเลข
  const clearInput = useCallback(() => {
    const maxDigits = getMaxDigits();
    setCurrentInput(Array(maxDigits).fill(""));
    setDisplayInput(Array(maxDigits).fill(""));
  }, [getMaxDigits]);

  // ฟังก์ชันเพิ่มตัวเลข
  const addDigit = useCallback(
    (digit: string) => {
      // กรณีพิเศษสำหรับ รูดหน้า (front-run): ให้ผู้ใช้เลือกเลข 1 ตัวเพื่อสร้างรายการแทง
      if (betType === "front-run") {
        const dStr = digit;
        const combos: string[] = [];
        for (let i = 0; i <= 9; i++) {
          combos.push(`${dStr}${i}`);
        }

        // แสดงตัวเลขก่อน
        setDisplayInput([digit]);

        // เปลี่ยนจาก topItems เป็น underItems และเปลี่ยนจาก 2-digit-top เป็น 2-digit-under เมื่อ betCategory เป็น "2-digit-under"
        if (betCategory === "2-digit-under") {
          // สร้างรายการแทง 2 ตัวล่าง
          const underItems = combos.map((num) => ({
            type: "2-digit-under",
            number: num,
            amount: betAmount,
          }));
          addNumbersFromSet(underItems);
        } else if (betCategory === "2-digit-top-under") {
          // สร้างรายการแทงทั้ง 2 ตัวบนและล่าง
          const topItems = combos.map((num) => ({
            type: "2-digit-top",
            number: num,
            amount: betAmount,
          }));
          const underItems = combos.map((num) => ({
            type: "2-digit-under",
            number: num,
            amount: betAmount,
          }));
          addNumbersFromSet([...topItems, ...underItems]);
        } else {
          // สร้างรายการแทง 2 ตัวบน (ค่าเริ่มต้น)
          const topItems = combos.map((num) => ({
            type: "2-digit-top",
            number: num,
            amount: betAmount,
          }));
          addNumbersFromSet(topItems);
        }

        // หน่วงเวลา 1 วินาทีก่อนเคลียร์
        if (clearTimeoutRef.current) {
          clearTimeout(clearTimeoutRef.current);
        }
        clearTimeoutRef.current = setTimeout(() => {
          const maxDigits = getMaxDigits();
          setCurrentInput(Array(maxDigits).fill(""));
          setDisplayInput(Array(maxDigits).fill(""));
          clearTimeoutRef.current = null;
        }, 900);
        return;
      }

      // กรณีพิเศษสำหรับ รูดหลัง (back-run): ให้ผู้ใช้เลือกเลข 1 ตัวเพื่อสร้างรายการแทง
      if (betType === "back-run") {
        const dStr = digit;
        const combos: string[] = [];
        for (let i = 0; i <= 9; i++) combos.push(`${i}${dStr}`);

        // แสดงตัวเลขก่อน
        setDisplayInput([digit]);

        if (betCategory === "2-digit-under") {
          // สร้างรายการแทง 2 ตัวล่าง
          const underItems = combos.map((num) => ({
            type: "2-digit-under",
            number: num,
            amount: betAmount,
          }));
          addNumbersFromSet(underItems);
        } else if (betCategory === "2-digit-top-under") {
          // สร้างรายการแทงทั้ง 2 ตัวบนและล่าง
          const topItems = combos.map((num) => ({
            type: "2-digit-top",
            number: num,
            amount: betAmount,
          }));
          const underItems = combos.map((num) => ({
            type: "2-digit-under",
            number: num,
            amount: betAmount,
          }));
          addNumbersFromSet([...topItems, ...underItems]);
        } else {
          // สร้างรายการแทง 2 ตัวบน (ค่าเริ่มต้น)
          const topItems = combos.map((num) => ({
            type: "2-digit-top",
            number: num,
            amount: betAmount,
          }));
          addNumbersFromSet(topItems);
        }

        // หน่วงเวลา 1 วินาทีก่อนเคลียร์
        if (clearTimeoutRef.current) {
          clearTimeout(clearTimeoutRef.current);
        }
        clearTimeoutRef.current = setTimeout(() => {
          const maxDigits = getMaxDigits();
          setCurrentInput(Array(maxDigits).fill(""));
          setDisplayInput(Array(maxDigits).fill(""));
          clearTimeoutRef.current = null;
        }, 900);
        return;
      }
      // กรณีพิเศษสำหรับ 19 ประตูล่าง: สร้างรายการแทงเฉพาะ 2 ตัวล่างตามเลขเลือก
      if (betType === "19-door-under") {
        const dStr = digit;
        const d = parseInt(dStr, 10);
        const combos: string[] = [];
        for (let i = 0; i < d; i++) combos.push(`${i}${dStr}`);
        for (let i = 0; i <= 9; i++) combos.push(`${dStr}${i}`);
        for (let i = d + 1; i <= 9; i++) combos.push(`${i}${dStr}`);

        // แสดงตัวเลขก่อน
        setDisplayInput([digit]);

        const underItems = combos.map((num) => ({
          type: "2-digit-under",
          number: num,
          amount: betAmount,
        }));
        addNumbersFromSet(underItems);

        // หน่วงเวลา 1 วินาทีก่อนเคลียร์
        if (clearTimeoutRef.current) {
          clearTimeout(clearTimeoutRef.current);
        }
        clearTimeoutRef.current = setTimeout(() => {
          const maxDigits = getMaxDigits();
          setCurrentInput(Array(maxDigits).fill(""));
          setDisplayInput(Array(maxDigits).fill(""));
          clearTimeoutRef.current = null;
        }, 900);
        return;
      }
      // กรณีพิเศษสำหรับ 19 ประตู ทั้งบนและล่าง: สร้างรายการแทง 2 ตัวบนและล่างตามเลขเลือก
      if (betType === "19-door-both") {
        const dStr = digit;
        const d = parseInt(dStr, 10);
        const combos: string[] = [];
        for (let i = 0; i < d; i++) combos.push(`${i}${dStr}`);
        for (let i = 0; i <= 9; i++) combos.push(`${dStr}${i}`);
        for (let i = d + 1; i <= 9; i++) combos.push(`${i}${dStr}`);

        // แสดงตัวเลขก่อน
        setDisplayInput([digit]);

        const topItems = combos.map((num) => ({
          type: "2-digit-top",
          number: num,
          amount: betAmount,
        }));
        const underItems = combos.map((num) => ({
          type: "2-digit-under",
          number: num,
          amount: betAmount,
        }));
        addNumbersFromSet([...topItems, ...underItems]);

        // หน่วงเวลา 1 วินาทีก่อนเคลียร์
        if (clearTimeoutRef.current) {
          clearTimeout(clearTimeoutRef.current);
        }
        clearTimeoutRef.current = setTimeout(() => {
          const maxDigits = getMaxDigits();
          setCurrentInput(Array(maxDigits).fill(""));
          setDisplayInput(Array(maxDigits).fill(""));
          clearTimeoutRef.current = null;
        }, 900);
        return;
      }
      // กรณีพิเศษสำหรับ 19 ประตู: สร้างรายการแทงเฉพาะ 2 ตัวบนตามเลขเลือก
      if (betType === "19-door") {
        const dStr = digit;
        const d = parseInt(dStr, 10);
        const combos: string[] = [];
        for (let i = 0; i < d; i++) combos.push(`${i}${dStr}`);
        for (let i = 0; i <= 9; i++) combos.push(`${dStr}${i}`);
        for (let i = d + 1; i <= 9; i++) combos.push(`${i}${dStr}`);

        // แสดงตัวเลขก่อน
        setDisplayInput([digit]);

        const topItems = combos.map((num) => ({
          type: "2-digit-top",
          number: num,
          amount: betAmount,
        }));
        addNumbersFromSet(topItems);

        // หน่วงเวลา 1 วินาทีก่อนเคลียร์
        if (clearTimeoutRef.current) {
          clearTimeout(clearTimeoutRef.current);
        }
        clearTimeoutRef.current = setTimeout(() => {
          const maxDigits = getMaxDigits();
          setCurrentInput(Array(maxDigits).fill(""));
          setDisplayInput(Array(maxDigits).fill(""));
          clearTimeoutRef.current = null;
        }, 900);
        return;
      }
      setCurrentInput((prev) => {
        // หาตำแหน่งว่างแรกใน array
        const emptyIndex = prev.findIndex((val) => val === "");

        if (emptyIndex !== -1) {
          // สร้าง array ใหม่เพื่อเก็บค่าปัจจุบัน
          const newInput = [...prev];
          // ใส่ตัวเลขลงในตำแหน่งว่าง
          newInput[emptyIndex] = digit;

          // อัพเดท displayInput ทันทีเพื่อแสดงผล
          setDisplayInput([...newInput]);

          // ตรวจสอบว่าป้อนตัวเลขครบแล้วหรือไม่
          const isComplete = newInput.every((val) => val !== "");

          // ถ้าป้อนครบแล้ว ให้เพิ่มเลขเข้ารายการแทงอัตโนมัติ
          if (isComplete) {
            const number = newInput.join("");

            // กรณีพิเศษสำหรับ 2 ตัวบน/ล่าง เพื่อให้เพิ่มแยกเป็น 2 รายการ
            if (betType === "2-digit-top-under") {
              // เพิ่มรายการ 2 ตัวบน และ 2 ตัวล่างเสมอ
              setSelectedNumbers((prev) => {
                const topRate = getBetRate("2-digit-top");
                const topPotentialWinning = betAmount * topRate;
                const topLabel = getBetTypeLabel("2-digit-top");
                const topCategory = getBetCategory("2-digit-top");

                // เพิ่มรายการ 2 ตัวล่าง
                const underRate = getBetRate("2-digit-under");
                const underPotentialWinning = betAmount * underRate;
                const underLabel = getBetTypeLabel("2-digit-under");
                const underCategory = getBetCategory("2-digit-under");

                // ตรวจสอบว่ามี 2 ตัวบนในรายการแล้วหรือไม่
                const hasTop = prev.some(
                  (item) =>
                    item.type === "2-digit-top" && item.number === number
                );
                // ตรวจสอบว่ามี 2 ตัวล่างในรายการแล้วหรือไม่
                const hasUnder = prev.some(
                  (item) =>
                    item.type === "2-digit-under" && item.number === number
                );

                return [
                  ...prev,
                  // เพิ่ม 2 ตัวบนถ้ายังไม่มีในรายการ
                  ...(hasTop
                    ? []
                    : [
                        {
                          type: "2-digit-top",
                          number,
                          amount: betAmount,
                          category: topCategory,
                          label: topLabel,
                          potentialWinning: topPotentialWinning,
                          rate: topRate,
                        },
                      ]),
                  // เพิ่ม 2 ตัวล่างถ้ายังไม่มีในรายการ - ต้องเพิ่มทุกครั้ง
                  ...(hasUnder
                    ? []
                    : [
                        {
                          type: "2-digit-under",
                          number,
                          amount: betAmount,
                          category: underCategory,
                          label: underLabel,
                          potentialWinning: underPotentialWinning,
                          rate: underRate,
                        },
                      ]),
                ];
              });

              // ล้างช่องป้อนตัวเลขเพื่อให้ผู้ใช้สามารถป้อนเลขถัดไปได้ (หน่วงเวลา 1 วินาที)
              // Clear timeout ก่อนหน้า (ถ้ามี)
              if (clearTimeoutRef.current) {
                clearTimeout(clearTimeoutRef.current);
              }
              // สำหรับเลข 1 หลัก ใช้เวลา 900ms เพื่อให้แน่ใจว่าแสดงผลครบ
              // สำหรับเลข 2-3 หลัก ใช้เวลา 800ms
              const delay = getMaxDigits() === 1 ? 900 : 800;
              clearTimeoutRef.current = setTimeout(() => {
                const maxDigits = getMaxDigits();
                setCurrentInput(Array(maxDigits).fill(""));
                setDisplayInput(Array(maxDigits).fill(""));
                clearTimeoutRef.current = null;
              }, delay);
              return newInput;
            }

            // กรณีพิเศษสำหรับ 2 ตัว บลก. เพื่อให้เพิ่มแยกเป็น 4 รายการ
            if (betType === "2-digit-top-under-reverse") {
              // สร้างเลขกลับ
              const reversedNumbers = [number];
              if (number[0] !== number[1]) {
                reversedNumbers.push(number[1] + number[0]);
              }

              setSelectedNumbers((prev) => {
                const newSelections = [...prev];

                // เพิ่มรายการ 2 ตัวบน (ทั้งเลขปกติและเลขกลับ)
                for (const num of reversedNumbers) {
                  const topRate = getBetRate("2-digit-top");
                  const topPotentialWinning = betAmount * topRate;
                  const topLabel = getBetTypeLabel("2-digit-top");
                  const topCategory = getBetCategory("2-digit-top");

                  // ตรวจสอบว่ามี 2 ตัวบนในรายการแล้วหรือไม่
                  if (
                    !prev.some(
                      (item) =>
                        item.type === "2-digit-top" && item.number === num
                    )
                  ) {
                    newSelections.push({
                      type: "2-digit-top",
                      number: num,
                      amount: betAmount,
                      category: topCategory,
                      label: topLabel,
                      potentialWinning: topPotentialWinning,
                      rate: topRate,
                    });
                  }

                  // เพิ่มรายการ 2 ตัวล่าง (ทั้งเลขปกติและเลขกลับ)
                  const underRate = getBetRate("2-digit-under");
                  const underPotentialWinning = betAmount * underRate;
                  const underLabel = getBetTypeLabel("2-digit-under");
                  const underCategory = getBetCategory("2-digit-under");

                  // ตรวจสอบว่ามี 2 ตัวล่างในรายการแล้วหรือไม่
                  if (
                    !prev.some(
                      (item) =>
                        item.type === "2-digit-under" && item.number === num
                    )
                  ) {
                    newSelections.push({
                      type: "2-digit-under",
                      number: num,
                      amount: betAmount,
                      category: underCategory,
                      label: underLabel,
                      potentialWinning: underPotentialWinning,
                      rate: underRate,
                    });
                  }
                }

                return newSelections;
              });

              // ล้างช่องป้อนตัวเลขเพื่อให้ผู้ใช้สามารถป้อนเลขถัดไปได้ (หน่วงเวลา 1 วินาที)
              // Clear timeout ก่อนหน้า (ถ้ามี)
              if (clearTimeoutRef.current) {
                clearTimeout(clearTimeoutRef.current);
              }
              // สำหรับเลข 1 หลัก ใช้เวลา 900ms เพื่อให้แน่ใจว่าแสดงผลครบ
              // สำหรับเลข 2-3 หลัก ใช้เวลา 800ms
              const delay = getMaxDigits() === 1 ? 900 : 800;
              clearTimeoutRef.current = setTimeout(() => {
                const maxDigits = getMaxDigits();
                setCurrentInput(Array(maxDigits).fill(""));
                setDisplayInput(Array(maxDigits).fill(""));
                clearTimeoutRef.current = null;
              }, delay);
              return newInput;
            }

            // กรณีพิเศษสำหรับ 3 ตัวบนกลับ
            if (betType === "3-digit-reverse") {
              // สร้างเลขกลับด้วยการสลับตัวเลข (permutation)
              const permutations = generatePermutations(number);

              setSelectedNumbers((prev) => {
                const newSelections = [...prev];

                // เพิ่มรายการเลขกลับทั้งหมด
                for (const num of permutations) {
                  const rate = getBetRate("3-digit-top");
                  const potentialWinning = betAmount * rate;
                  const label = getBetTypeLabel("3-digit-top"); // เปลี่ยนเป็น 3-digit-top แทน 3-digit-reverse
                  const category = getBetCategory("3-digit");

                  // ตรวจสอบว่ามีเลขนี้ในรายการแล้วหรือไม่
                  if (
                    !prev.some(
                      (item) =>
                        item.type === "3-digit-top" && item.number === num
                    )
                  ) {
                    // เปลี่ยนเป็น 3-digit-top แทน betType
                    newSelections.push({
                      type: "3-digit-top", // เปลี่ยนจาก betType เป็น 3-digit-top ตรงๆ
                      number: num,
                      amount: betAmount,
                      category,
                      label,
                      potentialWinning,
                      rate,
                    });
                  }
                }

                return newSelections;
              });

              // ล้างช่องป้อนตัวเลขเพื่อให้ผู้ใช้สามารถป้อนเลขถัดไปได้ (หน่วงเวลา 1 วินาที)
              // Clear timeout ก่อนหน้า (ถ้ามี)
              if (clearTimeoutRef.current) {
                clearTimeout(clearTimeoutRef.current);
              }
              // สำหรับเลข 1 หลัก ใช้เวลา 900ms เพื่อให้แน่ใจว่าแสดงผลครบ
              // สำหรับเลข 2-3 หลัก ใช้เวลา 800ms
              const delay = getMaxDigits() === 1 ? 900 : 800;
              clearTimeoutRef.current = setTimeout(() => {
                const maxDigits = getMaxDigits();
                setCurrentInput(Array(maxDigits).fill(""));
                setDisplayInput(Array(maxDigits).fill(""));
                clearTimeoutRef.current = null;
              }, delay);
              return newInput;
            }

            // กรณีพิเศษสำหรับ 2 ตัวบนกลับ
            if (betType === "2-digit-top-reverse") {
              // สร้างเลขกลับ
              const reversedNumbers = [number];
              if (number[0] !== number[1]) {
                reversedNumbers.push(number[1] + number[0]);
              }

              setSelectedNumbers((prev) => {
                const newSelections = [...prev];

                // เพิ่มรายการ 2 ตัวบน (ทั้งเลขปกติและเลขกลับ)
                for (const num of reversedNumbers) {
                  const rate = getBetRate("2-digit-top");
                  const potentialWinning = betAmount * rate;
                  const label = getBetTypeLabel("2-digit-top");
                  const category = getBetCategory("2-digit-top");

                  // ตรวจสอบว่ามีเลขนี้ในรายการแล้วหรือไม่
                  if (
                    !prev.some(
                      (item) =>
                        item.type === "2-digit-top" && item.number === num
                    )
                  ) {
                    newSelections.push({
                      type: "2-digit-top",
                      number: num,
                      amount: betAmount,
                      category,
                      label,
                      potentialWinning,
                      rate,
                    });
                  }
                }

                return newSelections;
              });

              // ล้างช่องป้อนตัวเลขเพื่อให้ผู้ใช้สามารถป้อนเลขถัดไปได้ (หน่วงเวลา 1 วินาที)
              // Clear timeout ก่อนหน้า (ถ้ามี)
              if (clearTimeoutRef.current) {
                clearTimeout(clearTimeoutRef.current);
              }
              // สำหรับเลข 1 หลัก ใช้เวลา 900ms เพื่อให้แน่ใจว่าแสดงผลครบ
              // สำหรับเลข 2-3 หลัก ใช้เวลา 800ms
              const delay = getMaxDigits() === 1 ? 900 : 800;
              clearTimeoutRef.current = setTimeout(() => {
                const maxDigits = getMaxDigits();
                setCurrentInput(Array(maxDigits).fill(""));
                setDisplayInput(Array(maxDigits).fill(""));
                clearTimeoutRef.current = null;
              }, delay);
              return newInput;
            }

            // กรณีพิเศษสำหรับ 2 ตัวล่างกลับ
            if (betType === "2-digit-under-reverse") {
              // สร้างเลขกลับ
              const reversedNumbers = [number];
              if (number[0] !== number[1]) {
                reversedNumbers.push(number[1] + number[0]);
              }

              setSelectedNumbers((prev) => {
                const newSelections = [...prev];

                // เพิ่มรายการ 2 ตัวล่าง (ทั้งเลขปกติและเลขกลับ)
                for (const num of reversedNumbers) {
                  const rate = getBetRate("2-digit-under");
                  const potentialWinning = betAmount * rate;
                  const label = getBetTypeLabel("2-digit-under");
                  const category = getBetCategory("2-digit-under");

                  // ตรวจสอบว่ามีเลขนี้ในรายการแล้วหรือไม่
                  if (
                    !prev.some(
                      (item) =>
                        item.type === "2-digit-under" && item.number === num
                    )
                  ) {
                    newSelections.push({
                      type: "2-digit-under",
                      number: num,
                      amount: betAmount,
                      category,
                      label,
                      potentialWinning,
                      rate,
                    });
                  }
                }

                return newSelections;
              });

              // ล้างช่องป้อนตัวเลขเพื่อให้ผู้ใช้สามารถป้อนเลขถัดไปได้ (หน่วงเวลา 1 วินาที)
              // Clear timeout ก่อนหน้า (ถ้ามี)
              if (clearTimeoutRef.current) {
                clearTimeout(clearTimeoutRef.current);
              }
              // สำหรับเลข 1 หลัก ใช้เวลา 900ms เพื่อให้แน่ใจว่าแสดงผลครบ
              // สำหรับเลข 2-3 หลัก ใช้เวลา 800ms
              const delay = getMaxDigits() === 1 ? 900 : 800;
              clearTimeoutRef.current = setTimeout(() => {
                const maxDigits = getMaxDigits();
                setCurrentInput(Array(maxDigits).fill(""));
                setDisplayInput(Array(maxDigits).fill(""));
                clearTimeoutRef.current = null;
              }, delay);
              return newInput;
            }

            // กรณีพิเศษสำหรับ 3 ตัวตรง/โต๊ด (ตรวจสอบ selected3DigitTypes)
            // ถ้า selected3DigitTypes มีค่า ให้ใช้ selected3DigitTypes
            // ถ้าไม่มี ให้ใช้ betType เป็น fallback
            const active3DigitTypes =
              selected3DigitTypes.length > 0
                ? selected3DigitTypes
                : betType === "3-digit-top" || betType === "3-digit-tod"
                ? [betType]
                : [];

            if (
              betCategory === "3-digit" &&
              active3DigitTypes.length > 0 &&
              (active3DigitTypes.includes("3-digit-top") ||
                active3DigitTypes.includes("3-digit-tod"))
            ) {
              setSelectedNumbers((prev) => {
                const newSelections = [...prev];

                // ถ้าเลือก 3 ตัวตรง
                if (active3DigitTypes.includes("3-digit-top")) {
                  const topRate = getBetRate("3-digit-top");
                  const topLabel = getBetTypeLabel("3-digit-top");
                  const topCategory = getBetCategory("3-digit-top");
                  const topPotentialWinning = betAmount * topRate;

                  if (
                    !prev.some(
                      (item) =>
                        item.type === "3-digit-top" && item.number === number
                    )
                  ) {
                    newSelections.push({
                      type: "3-digit-top",
                      number,
                      amount: betAmount,
                      category: topCategory,
                      label: topLabel,
                      potentialWinning: topPotentialWinning,
                      rate: topRate,
                    });
                  }
                }

                // ถ้าเลือก 3 ตัวโต๊ด
                if (active3DigitTypes.includes("3-digit-tod")) {
                  const todRate = getBetRate("3-digit-tod");
                  const todLabel = getBetTypeLabel("3-digit-tod");
                  const todCategory = getBetCategory("3-digit-tod");
                  const todPotentialWinning = betAmount * todRate;

                  if (
                    !prev.some(
                      (item) =>
                        item.type === "3-digit-tod" && item.number === number
                    )
                  ) {
                    newSelections.push({
                      type: "3-digit-tod",
                      number,
                      amount: betAmount,
                      category: todCategory,
                      label: todLabel,
                      potentialWinning: todPotentialWinning,
                      rate: todRate,
                    });
                  }
                }

                return newSelections;
              });
            } else if (betType === "3-digit-top-tod") {
              // กรณีพิเศษสำหรับ 3 ตรงโต๊ด (เก่า - รองรับ backward compatibility)
              setSelectedNumbers((prev) => {
                const newSelections = [...prev];
                const topRate = getBetRate("3-digit-top");
                const todRate = getBetRate("3-digit-tod");

                // เพิ่มรายการ 3 ตัวบน (ตรง)
                const topLabel = getBetTypeLabel("3-digit-top");
                const topCategory = getBetCategory("3-digit-top");
                const topPotentialWinning = betAmount * topRate;

                // ตรวจสอบว่ามี 3 ตัวบนในรายการแล้วหรือไม่
                if (
                  !prev.some(
                    (item) =>
                      item.type === "3-digit-top" && item.number === number
                  )
                ) {
                  newSelections.push({
                    type: "3-digit-top",
                    number,
                    amount: betAmount,
                    category: topCategory,
                    label: topLabel,
                    potentialWinning: topPotentialWinning,
                    rate: topRate,
                  });
                }

                // เพิ่มรายการ 3 ตัวโต๊ด
                const todLabel = getBetTypeLabel("3-digit-tod");
                const todCategory = getBetCategory("3-digit-tod");
                const todPotentialWinning = betAmount * todRate;

                // ตรวจสอบว่ามี 3 ตัวโต๊ดในรายการแล้วหรือไม่
                if (
                  !prev.some(
                    (item) =>
                      item.type === "3-digit-tod" && item.number === number
                  )
                ) {
                  newSelections.push({
                    type: "3-digit-tod",
                    number,
                    amount: betAmount,
                    category: todCategory,
                    label: todLabel,
                    potentialWinning: todPotentialWinning,
                    rate: todRate,
                  });
                }

                return newSelections;
              });
            } else {
              // กรณีปกติสำหรับการเพิ่มรายการแทงทั่วไป
              setSelectedNumbers((prev) => {
                const rate = getBetRate(betType);
                const potentialWinning = betAmount * rate;
                const label = getBetTypeLabel(betType);
                const category = getBetCategory(betType);

                // ตรวจสอบว่ามีเลขนี้ในรายการแล้วหรือไม่
                if (
                  prev.some(
                    (item) =>
                      item.type === betType &&
                      item.number === number &&
                      item.category === category
                  )
                ) {
                  return prev;
                }

                // เพิ่มเลขใหม่เข้าไปในรายการ
                return [
                  ...prev,
                  {
                    type: betType,
                    number,
                    amount: betAmount,
                    category,
                    label,
                    potentialWinning,
                    rate,
                  },
                ];
              });
            }

            // ล้างช่องป้อนตัวเลขเพื่อให้ผู้ใช้สามารถป้อนเลขถัดไปได้ (หน่วงเวลา 1 วินาที)
            // Clear timeout ก่อนหน้า (ถ้ามี)
            if (clearTimeoutRef.current) {
              clearTimeout(clearTimeoutRef.current);
            }
            // สำหรับเลข 1 หลัก ใช้เวลา 900ms เพื่อให้แน่ใจว่าแสดงผลครบ
            // สำหรับเลข 2-3 หลัก ใช้เวลา 800ms
            const delay = getMaxDigits() === 1 ? 900 : 800;
            clearTimeoutRef.current = setTimeout(() => {
              const maxDigits = getMaxDigits();
              setCurrentInput(Array(maxDigits).fill(""));
              setDisplayInput(Array(maxDigits).fill(""));
              clearTimeoutRef.current = null;
            }, delay);
          }

          return newInput;
        }

        return prev;
      });
    },
    [
      betAmount,
      betType,
      betCategory,
      selected3DigitTypes,
      getBetRate,
      getBetTypeLabel,
      getBetCategory,
      getMaxDigits,
    ]
  );

  // ฟังก์ชันลบตัวเลขล่าสุด
  const removeLastDigit = useCallback(() => {
    setCurrentInput((prev) => {
      const filledIndices = prev
        .map((val, index) => (val !== "" ? index : -1))
        .filter((index) => index !== -1);
      if (filledIndices.length > 0) {
        const lastFilledIndex = Math.max(...filledIndices);
        const newInput = [...prev];
        newInput[lastFilledIndex] = "";
        // อัพเดท displayInput ด้วย
        setDisplayInput([...newInput]);
        return newInput;
      }
      return prev;
    });
  }, []);

  // ฟังก์ชันลบรายการที่เลือก
  const removeSelectedNumber = useCallback((index: number) => {
    setSelectedNumbers((prev) => {
      const newSelectedNumbers = [...prev];
      newSelectedNumbers.splice(index, 1);
      return newSelectedNumbers;
    });
  }, []);

  // ฟังก์ชันลบรายการทั้งหมด
  const clearAllSelectedNumbers = useCallback(() => {
    setSelectedNumbers([]);
  }, []);

  // ฟังก์ชันลบรายการล่าสุด
  const removeLastSelectedNumber = useCallback(() => {
    setSelectedNumbers((prev) => {
      if (prev.length === 0) return prev;
      const newSelectedNumbers = [...prev];
      newSelectedNumbers.pop();
      return newSelectedNumbers;
    });
  }, []);

  // ฟังก์ชันตรวจสอบว่าป้อนครบหรือยัง
  const isInputComplete = useCallback(() => {
    return currentInput.every((digit) => digit !== "");
  }, [currentInput]);

  // ฟังก์ชันเปลี่ยนประเภทการแทง
  const changeBetType = useCallback(
    (newType: string) => {
      setBetType(newType);
      clearInput();
      // Reset selected3DigitTypes เมื่อเปลี่ยนเป็น 3-digit-reverse หรือ 3-digit-top-tod
      if (newType === "3-digit-reverse" || newType === "3-digit-top-tod") {
        setSelected3DigitTypes([]);
      }
    },
    [clearInput]
  );

  // ฟังก์ชัน toggle สำหรับ 3 ตัวตรง/โต๊ด (รองรับการกดค้าง)
  const toggle3DigitType = useCallback(
    (type: "3-digit-top" | "3-digit-tod") => {
      setSelected3DigitTypes((prev) => {
        if (prev.includes(type)) {
          // ถ้ามีอยู่แล้ว ให้ลบออก
          const newTypes = prev.filter((t) => t !== type);
          // ถ้าไม่มีอะไรเหลือ ให้ตั้ง betType เป็น type ที่ลบออก
          if (newTypes.length === 0) {
            setBetType(type);
          }
          return newTypes;
        } else {
          // ถ้ายังไม่มี ให้เพิ่มเข้าไป
          const newTypes = [...prev, type];
          // ตั้ง betType เป็น type ล่าสุดที่เลือก
          setBetType(type);
          return newTypes;
        }
      });
    },
    []
  );

  // ==================== ฟังก์ชันสำหรับจับวิน ====================

  // Utility function to shuffle numbers (like in PHP)
  const shuffleString = useCallback((str: string): string => {
    const chars = str.split("");
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }, []);

  // Generate permutations of a string for Win betting
  const generateWinPermutations = useCallback(
    (str: string, maxPermutations: number = 35): string[] => {
      const result = new Set<string>();
      let attempts = 0;

      while (result.size < maxPermutations && attempts < maxPermutations * 2) {
        const shuffled = shuffleString(str);
        result.add(shuffled);
        attempts++;
      }

      return Array.from(result);
    },
    [shuffleString]
  );

  // Generate combinations from selected numbers
  const generateCombinations = useCallback(
    (numbers: string[], length: number): string[] => {
      const result: string[] = [];

      const combine = (current: string[], start: number) => {
        if (current.length === length) {
          result.push(current.join(""));
          return;
        }

        for (let i = start; i < numbers.length; i++) {
          current.push(numbers[i]);
          combine(current, i + 1);
          current.pop();
        }
      };

      combine([], 0);
      return result;
    },
    []
  );

  // Generate Win Numbers Based on Type and Options
  const generateWinNumbers = useCallback(
    (
      selectedNums: { value: string; selected: boolean }[],
      winType: "2win" | "3win",
      options: { flip: boolean; double: boolean }
    ): string[] => {
      const numbers: string[] = [];
      const selectedValues = selectedNums
        .filter((n) => n.selected)
        .map((n) => n.value);

      if (selectedValues.length === 0) return numbers;

      if (winType === "2win") {
        if (selectedValues.length === 2) {
          const combined = selectedValues.join("");

          if (!options.flip && !options.double) {
            numbers.push(combined);
          } else {
            if (options.flip) {
              const perms = generateWinPermutations(combined, 10);
              numbers.push(...perms);
            }
            if (options.double) {
              selectedValues.forEach((digit) => {
                numbers.push(digit + digit);
              });
            }
          }
        } else if (selectedValues.length > 2) {
          // Generate all 2-digit combinations
          const combinations = generateCombinations(selectedValues, 2);
          numbers.push(...combinations);

          if (options.flip) {
            const flipped: string[] = [];
            combinations.forEach((combo) => {
              const perms = generateWinPermutations(combo, 10);
              flipped.push(...perms);
            });
            numbers.push(...flipped);
          }

          if (options.double) {
            selectedValues.forEach((digit) => {
              numbers.push(digit + digit);
            });
          }
        }
      } else if (winType === "3win") {
        if (selectedValues.length === 3) {
          const combined = selectedValues.join("");

          if (!options.flip && !options.double) {
            numbers.push(combined);
          } else {
            if (options.flip) {
              const perms = generateWinPermutations(combined, 35);
              numbers.push(...perms);
            }
            if (options.double) {
              selectedValues.forEach((digit) => {
                numbers.push(digit + digit + digit);
              });
            }
          }
        } else if (selectedValues.length > 3) {
          // Generate all 3-digit combinations
          const combinations = generateCombinations(selectedValues, 3);
          numbers.push(...combinations);

          if (options.flip) {
            const flipped: string[] = [];
            combinations.forEach((combo) => {
              const perms = generateWinPermutations(combo, 35);
              flipped.push(...perms);
            });
            numbers.push(...flipped);
          }

          if (options.double) {
            selectedValues.forEach((digit) => {
              numbers.push(digit + digit + digit);
            });
          }
        }
      }

      // Remove duplicates and sort
      return [...new Set(numbers)].sort();
    },
    [generateWinPermutations, generateCombinations]
  );

  // Add Win Number to Selection
  const addWinNumberToSelection = useCallback(
    (number: string) => {
      setSelectedWinNumbers((prev) => {
        // ตรวจสอบว่าเลขนี้ถูกเลือกไปแล้วหรือยัง (เงื่อนไข 1: เลขซ้ำกันไม่ได้)
        const exists = prev.find((n) => n.value === number);
        if (exists) {
          toast({
            title: "เลขซ้ำกันไม่ได้",
            description: `เลข ${number} ถูกเลือกไปแล้ว`,
            variant: "destructive",
          });
          return prev;
        }

        // ตรวจสอบว่าครบจำนวนสูงสุดแล้วหรือยัง (เงื่อนไข 2: ไม่เกิน 7 ตัว)
        if (prev.length >= MAX_WIN_NUMBERS) {
          toast({
            title: "เลือกเลขครบแล้ว",
            description: `สามารถเลือกเลขได้สูงสุด ${MAX_WIN_NUMBERS} ตัว`,
            variant: "destructive",
          });
          return prev;
        }

        // เพิ่มเลขเข้าไป
        return [...prev, { value: number, selected: true }];
      });
    },
    [MAX_WIN_NUMBERS, toast]
  );

  // Toggle Win Number
  const toggleWinNumber = useCallback((index: number) => {
    setSelectedWinNumbers((prev) => {
      const newNumbers = [...prev];
      newNumbers[index].selected = !newNumbers[index].selected;
      return newNumbers;
    });
  }, []);

  // ==================== จบฟังก์ชันสำหรับจับวิน (ส่วน utility) ====================

  // Preview เลขที่สร้างได้จากจับวิน
  useEffect(() => {
    if (showWinBetting && selectedWinNumbers.length > 0) {
      const selectedNums = selectedWinNumbers.filter((n) => n.selected);
      const minRequired = betCategory === "2-digit" ? 2 : 3;
      if (
        selectedNums.length >= minRequired &&
        selectedNums.length <= MAX_WIN_NUMBERS
      ) {
        const winNumbers = generateWinNumbers(
          selectedWinNumbers,
          betCategory === "2-digit" ? "2win" : "3win",
          winOptions
        );
        setGeneratedWinNumbers(winNumbers);
      } else {
        setGeneratedWinNumbers([]);
      }
    } else {
      setGeneratedWinNumbers([]);
    }
  }, [
    showWinBetting,
    selectedWinNumbers,
    winOptions,
    betCategory,
    generateWinNumbers,
    MAX_WIN_NUMBERS,
  ]);

  // ฟังก์ชันเปลี่ยนหมวดหมู่การแทง
  const changeBetCategory = useCallback((newCategory: string) => {
    setBetCategory(newCategory);
    // เลือกประเภทแรกในหมวดหมู่โดยอัตโนมัติ
    if (newCategory === "3-digit") {
      setBetType("3-digit-top");
      setSelected3DigitTypes([]); // Reset selected types เมื่อเปลี่ยนหมวดหมู่
      setCurrentInput(["", "", ""]);
      setDisplayInput(["", "", ""]);
    } else if (newCategory === "2-digit") {
      setBetType("2-digit-top");
      setSelected3DigitTypes([]); // Reset selected types เมื่อเปลี่ยนหมวดหมู่
      setCurrentInput(["", ""]);
      setDisplayInput(["", ""]);
    } else if (newCategory === "run") {
      setBetType("run-top");
      setSelected3DigitTypes([]); // Reset selected types เมื่อเปลี่ยนหมวดหมู่
      setCurrentInput([""]);
      setDisplayInput([""]);
    } else {
      setBetType("19-top");
      setSelected3DigitTypes([]); // Reset selected types เมื่อเปลี่ยนหมวดหมู่
      setCurrentInput(["", ""]);
      setDisplayInput(["", ""]);
    }
  }, []);

  // ฟังก์ชันนับจำนวนรายการตามประเภท
  const countByCategory = useCallback(
    (category: string) => {
      return selectedNumbers.filter((item) => item.category === category)
        .length;
    },
    [selectedNumbers]
  );

  // ฟังก์ชันเพิ่มตัวเลขที่แทง
  const addSelectedNumber = useCallback(() => {
    const number = currentInput.join("");
    if (isInputComplete()) {
      // ไม่ใช้ฟังก์ชันที่ประกาศภายหลัง เช่น addReverseNumber
      const betTypeLabel = getBetTypeLabel(betType);
      const category = getBetCategory(betType);
      const rate = getBetRate(betType);
      const potentialWinning = betAmount * rate;

      setSelectedNumbers((prev) => [
        ...prev,
        {
          type: betType,
          number,
          amount: betAmount,
          category,
          label: betTypeLabel,
          potentialWinning,
          rate,
        },
      ]);

      clearInput();
      setShowPriceInput(false);
    }
  }, [
    betAmount,
    betType,
    clearInput,
    currentInput,
    isInputComplete,
    getBetRate,
    getBetCategory,
    getBetTypeLabel,
  ]);

  // ฟังก์ชันสร้างเลขจากการสลับตำแหน่ง (permutation)
  const generatePermutations = useCallback((number: string) => {
    // ตรวจสอบว่าเป็นเลข 3 หลักที่ไม่ซ้ำกัน
    if (number.length !== 3) return [number];

    const digits = number.split("");
    const result: string[] = [];

    // ถ้าตัวเลขทั้งหมดเหมือนกัน เช่น 111
    if (digits[0] === digits[1] && digits[1] === digits[2]) {
      return [number];
    }

    // ถ้ามีตัวเลขซ้ำกัน 2 ตัว เช่น 112
    if (
      digits[0] === digits[1] ||
      digits[1] === digits[2] ||
      digits[0] === digits[2]
    ) {
      // หาตัวเลขที่ไม่ซ้ำกัน
      if (digits[0] === digits[1]) {
        result.push(digits[0] + digits[1] + digits[2]);
        result.push(digits[0] + digits[2] + digits[1]);
        result.push(digits[2] + digits[0] + digits[1]);
      } else if (digits[1] === digits[2]) {
        result.push(digits[0] + digits[1] + digits[2]);
        result.push(digits[1] + digits[0] + digits[2]);
        result.push(digits[1] + digits[2] + digits[0]);
      } else if (digits[0] === digits[2]) {
        result.push(digits[0] + digits[1] + digits[2]);
        result.push(digits[0] + digits[2] + digits[1]);
        result.push(digits[1] + digits[0] + digits[2]);
      }
      return result;
    }

    // ถ้าตัวเลขทั้งหมดไม่ซ้ำกัน
    const permute = (arr: string[], m: string[] = []) => {
      if (arr.length === 0) {
        result.push(m.join(""));
      } else {
        for (let i = 0; i < arr.length; i++) {
          const curr = arr.slice();
          const next = curr.splice(i, 1);
          permute(curr, m.concat(next));
        }
      }
    };

    permute(digits);
    return result;
  }, []);

  // ฟังก์ชันสร้างเลขกลับสำหรับเลข 2 หลัก
  const generateTwoDigitReverse = useCallback((number: string) => {
    if (number.length !== 2) return [number];

    // ถ้าเป็นเลขซ้ำ เช่น 11, 22 ไม่ต้องกลับ
    if (number[0] === number[1]) return [number];

    // กลับเลข เช่น 12 เป็น 21
    return [number, number[1] + number[0]];
  }, []);

  // ปรับปรุงฟังก์ชัน addNumbersFromSet เพื่อรองรับเลข 3 หลัก
  const addNumbersFromSet = useCallback(
    (numbers: { type: string; number: string; amount: number }[]) => {
      const newNumbers: BetItem[] = [];

      numbers.forEach((item) => {
        const betTypeLabel = getBetTypeLabel(item.type);
        const category = getBetCategory(item.type);
        const rate = getBetRate(item.type);
        const potentialWinning = item.amount * rate;

        // ตรวจสอบว่าเป็นประเภทที่ต้องสร้างเลขกลับหรือไม่
        if (item.type === "3-digit-reverse") {
          // สร้างเลขกลับสำหรับ 3 หลัก
          const permutations = generatePermutations(item.number);

          // เพิ่มทุกเลขที่เป็นการสลับตำแหน่ง
          permutations.forEach((num) => {
            newNumbers.push({
              type: item.type,
              number: num,
              amount: item.amount,
              category,
              label: betTypeLabel,
              potentialWinning,
              rate,
            });
          });
        } else if (item.type === "3-digit-tod") {
          // สร้างเลขโต๊ดสำหรับ 3 หลัก
          const permutations = generatePermutations(item.number);

          // เพิ่มทุกเลขที่เป็นการสลับตำแหน่ง
          permutations.forEach((num) => {
            newNumbers.push({
              type: item.type,
              number: num,
              amount: item.amount,
              category,
              label: betTypeLabel,
              potentialWinning,
              rate,
            });
          });
        } else if (
          item.type === "2-digit-top-reverse" ||
          item.type === "2-digit-under-reverse"
        ) {
          // สร้างเลขกลับสำหรับ 2 หลัก
          const reversedNumbers = generateTwoDigitReverse(item.number);

          // เพิ่มทั้งเลขปกติและเลขกลับ
          reversedNumbers.forEach((num) => {
            newNumbers.push({
              type: item.type,
              number: num,
              amount: item.amount,
              category,
              label: betTypeLabel,
              potentialWinning,
              rate,
            });
          });
        }
        // ตรวจสอบว่าเป็นประเภทที่ต้องแทงทั้งบนและล่างหรือไม่
        else if (item.type === "2-digit-top-under") {
          // เพิ่มรายการแทงบน
          newNumbers.push({
            type: "2-digit-top",
            number: item.number,
            amount: item.amount,
            category: getBetCategory("2-digit-top"),
            label: getBetTypeLabel("2-digit-top"),
            potentialWinning: item.amount * getBetRate("2-digit-top"),
            rate: getBetRate("2-digit-top"),
          });

          // เพิ่มรายการแทงล่าง
          newNumbers.push({
            type: "2-digit-under",
            number: item.number,
            amount: item.amount,
            category: getBetCategory("2-digit-under"),
            label: getBetTypeLabel("2-digit-under"),
            potentialWinning: item.amount * getBetRate("2-digit-under"),
            rate: getBetRate("2-digit-under"),
          });
        }
        // กรณีพิเศษสำหรับ 3 ตรงโต๊ด
        else if (item.type === "3-digit-top-tod") {
          // เพิ่มรายการ 3 ตัวบน (ตรง)
          newNumbers.push({
            type: "3-digit-top",
            number: item.number,
            amount: item.amount,
            category: getBetCategory("3-digit-top"),
            label: getBetTypeLabel("3-digit-top"),
            potentialWinning: item.amount * getBetRate("3-digit-top"),
            rate: getBetRate("3-digit-top"),
          });

          // เพิ่มรายการ 3 ตัวโต๊ด
          newNumbers.push({
            type: "3-digit-tod",
            number: item.number,
            amount: item.amount,
            category: getBetCategory("3-digit-tod"),
            label: getBetTypeLabel("3-digit-tod"),
            potentialWinning: item.amount * getBetRate("3-digit-tod"),
            rate: getBetRate("3-digit-tod"),
          });
        }
        // ตรวจสอบว่าเป็นประเภทที่ต้องแทงทั้งบนและล่างแบบกลับหรือไม่
        else if (item.type === "2-digit-top-under-reverse") {
          // สร้างเลขกลับ
          const reversedNumbers = generateTwoDigitReverse(item.number);

          // เพิ่มรายการแทงบนทั้งเลขปกติและเลขกลับ
          reversedNumbers.forEach((num) => {
            newNumbers.push({
              type: "2-digit-top",
              number: num,
              amount: item.amount,
              category: getBetCategory("2-digit-top"),
              label: getBetTypeLabel("2-digit-top"),
              potentialWinning: item.amount * getBetRate("2-digit-top"),
              rate: getBetRate("2-digit-top"),
            });
          });

          // เพิ่มรายการแทงล่างทั้งเลขปกติและเลขกลับ
          reversedNumbers.forEach((num) => {
            newNumbers.push({
              type: "2-digit-under",
              number: num,
              amount: item.amount,
              category: getBetCategory("2-digit-under"),
              label: getBetTypeLabel("2-digit-under"),
              potentialWinning: item.amount * getBetRate("2-digit-under"),
              rate: getBetRate("2-digit-under"),
            });
          });
        } else {
          // เพิ่มเลขปกติ
          newNumbers.push({
            ...item,
            category,
            label: betTypeLabel,
            potentialWinning,
            rate,
          });
        }
      });

      setSelectedNumbers((prev) => {
        // ตรวจสอบว่ามีเลขซ้ำกันหรือไม่
        const updatedNumbers = [...prev];

        newNumbers.forEach((newNumber) => {
          const existingIndex = prev.findIndex(
            (item) =>
              item.number === newNumber.number && item.type === newNumber.type
          );

          if (existingIndex !== -1) {
            // ถ้ามีเลขนี้อยู่แล้ว ให้ลบออก
            updatedNumbers.splice(existingIndex, 1);
          } else {
            // ถ้ายังไม่มีเลขนี้ ให้เพิ่มเข้าไป
            updatedNumbers.push(newNumber);
          }
        });

        return updatedNumbers;
      });
    },
    [
      getBetRate,
      getBetCategory,
      getBetTypeLabel,
      generateTwoDigitReverse,
      generatePermutations,
    ]
  );

  // Add Win 2 Numbers to Bill (ต้องอยู่หลัง addNumbersFromSet)
  const addWin2ToBill = useCallback(() => {
    const selectedNums = selectedWinNumbers.filter((n) => n.selected);

    if (selectedNums.length < 2) {
      toast({
        title: "กรุณาเลือกเลขอย่างน้อย 2 ตัว",
        description: "สำหรับจับวิน 2 ตัว ต้องเลือกเลขอย่างน้อย 2 ตัว",
        variant: "destructive",
      });
      return;
    }

    // ตรวจสอบจำนวนสูงสุด (เงื่อนไข 2: ไม่เกิน 7 ตัว)
    if (selectedNums.length > MAX_WIN_NUMBERS) {
      toast({
        title: "เลือกเลขเกินจำนวนที่กำหนด",
        description: `สามารถเลือกเลขได้สูงสุด ${MAX_WIN_NUMBERS} ตัว`,
        variant: "destructive",
      });
      return;
    }

    if (win2TopAmount === 0 && win2BottomAmount === 0) {
      toast({
        title: "กรุณาใส่จำนวนเงินที่จะแทง",
        description: "กรุณาใส่ราคาบนหรือล่างอย่างน้อย 1 ตัว",
        variant: "destructive",
      });
      return;
    }

    const winNumbers = generateWinNumbers(
      selectedWinNumbers,
      "2win",
      winOptions
    );
    setGeneratedWinNumbers(winNumbers);

    if (winNumbers.length === 0) {
      toast({
        title: "ไม่สามารถสร้างเลขจับวิน 2 ตัวได้",
        description: "กรุณาลองใหม่อีกครั้ง",
        variant: "destructive",
      });
      return;
    }

    // เพิ่มเลขเข้า selectedNumbers
    const items: BetItem[] = [];

    // เพิ่มเลข 2 ตัวบน
    if (win2TopAmount > 0) {
      winNumbers.forEach((num) => {
        const rate = getBetRate("2-digit-top");
        items.push({
          type: "2-digit-top",
          number: num,
          amount: win2TopAmount,
          category: "2-digit",
          label: getBetTypeLabel("2-digit-top"),
          potentialWinning: win2TopAmount * rate,
          rate: rate,
        });
      });
    }

    // เพิ่มเลข 2 ตัวล่าง
    if (win2BottomAmount > 0) {
      winNumbers.forEach((num) => {
        const rate = getBetRate("2-digit-under");
        items.push({
          type: "2-digit-under",
          number: num,
          amount: win2BottomAmount,
          category: "2-digit-under",
          label: getBetTypeLabel("2-digit-under"),
          potentialWinning: win2BottomAmount * rate,
          rate: rate,
        });
      });
    }

    if (items.length > 0) {
      addNumbersFromSet(
        items.map((item) => ({
          type: item.type,
          number: item.number,
          amount: item.amount,
        }))
      );

      // Clear selections
      setSelectedWinNumbers([]);
      setGeneratedWinNumbers([]);
      setWin2TopAmount(0);
      setWin2BottomAmount(0);
      setShowWinBetting(false);

      toast({
        title: "เพิ่มบิลจับวิน 2 ตัวแล้ว",
        description: `เพิ่มเลข ${winNumbers.length} ตัว เรียบร้อยแล้ว`,
      });
    }
  }, [
    selectedWinNumbers,
    win2TopAmount,
    win2BottomAmount,
    winOptions,
    generateWinNumbers,
    getBetRate,
    getBetTypeLabel,
    addNumbersFromSet,
    toast,
    MAX_WIN_NUMBERS,
  ]);

  // Add Win 3 Numbers to Bill (ต้องอยู่หลัง addNumbersFromSet)
  const addWin3ToBill = useCallback(() => {
    const selectedNums = selectedWinNumbers.filter((n) => n.selected);

    if (selectedNums.length < 3) {
      toast({
        title: "กรุณาเลือกเลขอย่างน้อย 3 ตัว",
        description: "สำหรับจับวิน 3 ตัว ต้องเลือกเลขอย่างน้อย 3 ตัว",
        variant: "destructive",
      });
      return;
    }

    // ตรวจสอบจำนวนสูงสุด (เงื่อนไข 2: ไม่เกิน 7 ตัว)
    if (selectedNums.length > MAX_WIN_NUMBERS) {
      toast({
        title: "เลือกเลขเกินจำนวนที่กำหนด",
        description: `สามารถเลือกเลขได้สูงสุด ${MAX_WIN_NUMBERS} ตัว`,
        variant: "destructive",
      });
      return;
    }

    if (win3TopAmount === 0 && win3TosAmount === 0) {
      toast({
        title: "กรุณาใส่จำนวนเงินที่จะแทง",
        description: "กรุณาใส่ราคาบนหรือโต๊ดอย่างน้อย 1 ตัว",
        variant: "destructive",
      });
      return;
    }

    const winNumbers = generateWinNumbers(
      selectedWinNumbers,
      "3win",
      winOptions
    );
    setGeneratedWinNumbers(winNumbers);

    if (winNumbers.length === 0) {
      toast({
        title: "ไม่สามารถสร้างเลขจับวิน 3 ตัวได้",
        description: "กรุณาลองใหม่อีกครั้ง",
        variant: "destructive",
      });
      return;
    }

    // เพิ่มเลขเข้า selectedNumbers
    const items: BetItem[] = [];

    // เพิ่มเลข 3 ตัวบน
    if (win3TopAmount > 0) {
      winNumbers.forEach((num) => {
        const rate = getBetRate("3-digit-top");
        items.push({
          type: "3-digit-top",
          number: num,
          amount: win3TopAmount,
          category: "3-digit",
          label: getBetTypeLabel("3-digit-top"),
          potentialWinning: win3TopAmount * rate,
          rate: rate,
        });
      });
    }

    // เพิ่มเลข 3 ตัวโต๊ด
    if (win3TosAmount > 0) {
      winNumbers.forEach((num) => {
        const rate = getBetRate("3-digit-tod");
        items.push({
          type: "3-digit-tod",
          number: num,
          amount: win3TosAmount,
          category: "3-digit-tod",
          label: getBetTypeLabel("3-digit-tod"),
          potentialWinning: win3TosAmount * rate,
          rate: rate,
        });
      });
    }

    if (items.length > 0) {
      addNumbersFromSet(
        items.map((item) => ({
          type: item.type,
          number: item.number,
          amount: item.amount,
        }))
      );

      // Clear selections
      setSelectedWinNumbers([]);
      setGeneratedWinNumbers([]);
      setWin3TopAmount(0);
      setWin3TosAmount(0);
      setShowWinBetting(false);

      toast({
        title: "เพิ่มบิลจับวิน 3 ตัวแล้ว",
        description: `เพิ่มเลข ${winNumbers.length} ตัว เรียบร้อยแล้ว`,
      });
    }
  }, [
    selectedWinNumbers,
    win3TopAmount,
    win3TosAmount,
    winOptions,
    generateWinNumbers,
    getBetRate,
    getBetTypeLabel,
    addNumbersFromSet,
    toast,
    MAX_WIN_NUMBERS,
  ]);

  // ฟังก์ชันเพิ่มเลขแบบกลับ (3 ตัวบนกลับ)
  const addReverseNumber = useCallback(() => {
    const number = currentInput.join("");
    if (isInputComplete() && betType === "3-digit-reverse") {
      const permutations = generatePermutations(number);
      const betTypeLabel = getBetTypeLabel("3-digit-top"); // เปลี่ยนเป็น 3-digit-top
      const category = getBetCategory("3-digit");
      const rate = getBetRate("3-digit-top"); // เปลี่ยนเป็น 3-digit-top
      const amount = betAmount; // ค่าเริ่มต้น
      const potentialWinning = amount * rate;

      // เพิ่มทุกเลขที่เป็นการสลับตำแหน่ง
      const newNumbers = permutations.map((num) => ({
        type: "3-digit-top", // เปลี่ยนจาก betType เป็น 3-digit-top
        number: num,
        amount,
        category,
        label: betTypeLabel,
        potentialWinning,
        rate,
      }));

      setSelectedNumbers((prev) => [...prev, ...newNumbers]);
      clearInput();
      setShowPriceInput(false);
    }
  }, [
    betAmount,
    betType,
    clearInput,
    currentInput,
    isInputComplete,
    generatePermutations,
    getBetRate,
    getBetCategory,
    getBetTypeLabel,
  ]);

  // ฟังก์ชันเพิ่มเลขแบบกลับสำหรับ 2 ตัว
  const addTwoDigitReverseNumber = useCallback(
    (type: string) => {
      const number = currentInput.slice(0, 2).join("");
      if (isInputComplete()) {
        // กำหนดประเภทที่ถูกต้องสำหรับการแสดงผล
        let actualType = type;
        let betTypeLabel: string;

        // สำหรับ 2 ตัวบนกลับและล่างกลับ ให้เปลี่ยนการแสดงผลเป็นชื่อที่ถูกต้อง
        switch (type) {
          case "2-digit-top-reverse":
            betTypeLabel = "2 ตัวบนกลับ";
            break;
          case "2-digit-under-reverse":
            betTypeLabel = "2 ตัวล่างกลับ";
            break;
          default:
            betTypeLabel = getBetTypeLabel(type);
        }

        const category = getBetCategory(type);
        const rate = getBetRate(type);
        const amount = betAmount;

        // สร้างเลขกลับ
        const numbers = generateTwoDigitReverse(number);

        // ตรวจสอบว่าตัวเลขเหมือนกันหรือไม่ (เช่น 11, 22)
        const isSameDigits = numbers.length === 1;

        // ถ้าตัวเลขเหมือนกัน (เช่น 11, 22) ให้แสดงเป็นรายการเดียว
        if (isSameDigits) {
          setSelectedNumbers((prev) => [
            ...prev,
            {
              type: actualType,
              number: numbers[0],
              amount,
              category,
              label: betTypeLabel,
              potentialWinning: amount * rate,
              rate,
            },
          ]);
        }
        // ถ้าตัวเลขต่างกัน (เช่น 12, 21) ให้แสดงเป็นสองรายการแต่ประเภทเดียวกัน
        else {
          setSelectedNumbers((prev) => {
            // ตรวจสอบว่ามีรายการนี้อยู่แล้วหรือไม่
            const newSelections = [...prev];

            for (const num of numbers) {
              // ตรวจสอบว่าตัวเลขนี้มีในรายการแล้วหรือไม่
              const exists = prev.some(
                (item) =>
                  item.type === actualType &&
                  item.number === num &&
                  item.category === category
              );

              // ถ้ายังไม่มี ให้เพิ่มเข้าไป
              if (!exists) {
                newSelections.push({
                  type: actualType,
                  number: num,
                  amount,
                  category,
                  label: betTypeLabel,
                  potentialWinning: amount * rate,
                  rate,
                });
              }
            }

            return newSelections;
          });
        }

        clearInput();
        setShowPriceInput(false);
      }
    },
    [
      betAmount,
      clearInput,
      currentInput,
      isInputComplete,
      generateTwoDigitReverse,
      getBetRate,
      getBetCategory,
      getBetTypeLabel,
    ]
  );

  // ฟังก์ชันเพิ่มเลขแบบทั้งบนและล่าง
  const addTopAndUnderNumber = useCallback(
    (isReverse = false) => {
      const number = currentInput.slice(0, 2).join("");
      if (isInputComplete()) {
        const numbers = isReverse ? generateTwoDigitReverse(number) : [number];
        const amount = betAmount; // ค่าเริ่มต้น

        // สร้างรายการแทงทั้งบนและล่าง
        const newNumbers: any[] = [];

        // เพิ่มรายการแทงบน
        numbers.forEach((num) => {
          const topType = isReverse ? "2-digit-top-reverse" : "2-digit-top";
          const topLabel = getBetTypeLabel(topType);
          const topCategory = getBetCategory(topType);
          const topRate = getBetRate(topType);

          newNumbers.push({
            type: topType,
            number: num,
            amount,
            category: topCategory,
            label: topLabel,
            potentialWinning: amount * topRate,
            rate: topRate,
          });
        });

        // เพิ่มรายการแทงล่าง
        numbers.forEach((num) => {
          const underType = isReverse
            ? "2-digit-under-reverse"
            : "2-digit-under";
          const underLabel = getBetTypeLabel(underType);
          const underCategory = getBetCategory(underType);
          const underRate = getBetRate(underType);

          newNumbers.push({
            type: underType,
            number: num,
            amount,
            category: underCategory,
            label: underLabel,
            potentialWinning: amount * underRate,
            rate: underRate,
          });
        });

        setSelectedNumbers((prev) => [...prev, ...newNumbers]);
        clearInput();
        setShowPriceInput(false);
      }
    },
    [
      betAmount,
      clearInput,
      currentInput,
      isInputComplete,
      generateTwoDigitReverse,
      getBetRate,
      getBetCategory,
      getBetTypeLabel,
    ]
  );

  // ฟังก์ชันเพิ่มตัวเลขจากชุดตัวเลข
  const addNumberFromSet = useCallback(
    (number: string) => {
      const betTypeLabel = getBetTypeLabel(betType);
      const category = getBetCategory(betType);
      const rate = getBetRate(betType);
      const amount = 100; // ค่าเริ่มต้น
      const potentialWinning = amount * rate;

      // ตรวจสอบว่ามีเลขนี้อยู่แล้วหรือไม่
      const existingIndex = selectedNumbers.findIndex(
        (item) => item.number === number && item.type === betType
      );

      if (existingIndex !== -1) {
        // ถ้ามีเลขนี้อยู่แล้ว ให้ลบออก
        setSelectedNumbers((prev) => {
          const newSelectedNumbers = [...prev];
          newSelectedNumbers.splice(existingIndex, 1);
          return newSelectedNumbers;
        });
      } else {
        // ถ้ายังไม่มีเลขนี้ ให้เพิ่มเข้าไป
        setSelectedNumbers((prev) => [
          ...prev,
          {
            type: betType,
            number,
            amount,
            category,
            label: betTypeLabel,
            potentialWinning,
            rate,
          },
        ]);
      }
    },
    [betType, selectedNumbers, getBetRate, getBetCategory, getBetTypeLabel]
  );

  // ฟังก์ชันแสดงธงชาติตามประเภทหวย
  const getLotteryFlag = useCallback((lotteryName: string) => {
    // ใช้ default-lottery.png สำหรับทุกประเภทหวย เนื่องจากไม่มีรูปธงชาติ
    return "/images/default-lottery.png";
  }, []);

  // ฟังก์ชันสุ่มตัวเลข
  const generateRandomNumber = useCallback(() => {
    const maxDigits = getMaxDigits();
    const randomDigits = Array(maxDigits)
      .fill(0)
      .map(() => Math.floor(Math.random() * 10).toString());
    setCurrentInput(randomDigits);
    setDisplayInput(randomDigits);
  }, [getMaxDigits]);

  // ฟังก์ชันเพิ่ม/ลบเลขโปรด
  const toggleFavorite = useCallback((number: string) => {
    setFavoriteNumbers((prev) => {
      if (prev.includes(number)) {
        return prev.filter((n) => n !== number);
      } else {
        return [...prev, number];
      }
    });
  }, []);

  // คำนวณยอดเงินทั้งหมด
  const totalAmount = useMemo(() => {
    return selectedNumbers.reduce((sum, item) => sum + item.amount, 0);
  }, [selectedNumbers]);

  // คำนวณเงินรางวัลที่อาจได้รับ
  const potentialWinnings = useMemo(() => {
    return selectedNumbers.reduce(
      (sum, item) => sum + item.potentialWinning,
      0
    );
  }, [selectedNumbers]);

  // ฟังก์ชันเพิ่มเลขเด็ดแนะนำ
  const addHotNumber = useCallback(
    (number: string) => {
      const betTypeLabel = getBetTypeLabel(betType);
      const category = getBetCategory(betType);
      const rate = getBetRate(betType);
      const amount = 100; // ค่าเริ่มต้น
      const potentialWinning = amount * rate;

      setSelectedNumbers((prev) => [
        ...prev,
        {
          type: betType,
          number,
          amount,
          category,
          label: betTypeLabel,
          potentialWinning,
          rate,
        },
      ]);
    },
    [betType, getBetRate, getBetCategory, getBetTypeLabel]
  );

  // ฟังก์ชันเพิ่มเลขโปรด
  const addFavoriteNumber = useCallback(
    (number: string) => {
      const betTypeLabel = getBetTypeLabel(betType);
      const category = getBetCategory(betType);
      const rate = getBetRate(betType);
      const amount = 100; // ค่าเริ่มต้น
      const potentialWinning = amount * rate;

      setSelectedNumbers((prev) => [
        ...prev,
        {
          type: betType,
          number,
          amount,
          category,
          label: betTypeLabel,
          potentialWinning,
          rate,
        },
      ]);
    },
    [betType, getBetRate, getBetCategory, getBetTypeLabel]
  );

  // ฟังก์ชันปรับเปลี่ยนราคาในรายการแทง
  const updateBetAmount = useCallback(
    (index: number, newAmount: number) => {
      setSelectedNumbers((prev) => {
        const newSelectedNumbers = [...prev];
        const item = newSelectedNumbers[index];
        const rate = getBetRate(item.type);

        newSelectedNumbers[index] = {
          ...item,
          amount: newAmount,
          potentialWinning: newAmount * rate,
        };

        return newSelectedNumbers;
      });
    },
    [getBetRate]
  );

  // ฟังก์ชันยืนยันการแทง
  const confirmBetting = useCallback(() => {
    if (selectedNumbers.length === 0) {
      alert("กรุณาเลือกรายการแทงอย่างน้อย 1 รายการ");
      return;
    }

    setIsSubmitting(true);

    // จำลองการส่งข้อมูลไปยังเซิร์ฟเวอร์
    setTimeout(() => {
      setIsSubmitting(false);
      setShowSuccess(true);

      // แสดงข้อความสำเร็จ 2 วินาที แล้วล้างรายการ
      setTimeout(() => {
        setShowSuccess(false);
        clearAllSelectedNumbers();
      }, 2000);
    }, 1500);
  }, [selectedNumbers, clearAllSelectedNumbers]);

  // ฟังก์ชันบันทึกรายการแทง
  const saveBetList = useCallback(() => {
    if (selectedNumbers.length === 0) {
      alert("กรุณาเลือกรายการแทงอย่างน้อย 1 รายการ");
      return;
    }

    setShowSaveDialog(true);
  }, [selectedNumbers]);

  // ฟังก์ชันยืนยันการบันทึกรายการแทง
  const confirmSaveBetList = useCallback(() => {
    if (!saveBetName.trim()) {
      alert("กรุณาระบุชื่อรายการแทง");
      return;
    }

    const newSavedList: SavedBetList = {
      id: Date.now().toString(),
      name: saveBetName,
      date: new Date().toLocaleString("th-TH"),
      items: [...selectedNumbers],
      totalAmount,
      potentialWinnings,
    };

    const updatedLists = [...savedBetLists, newSavedList];
    setSavedBetLists(updatedLists);

    setShowSaveDialog(false);
    setSaveBetName("");
    alert("บันทึกรายการแทงเรียบร้อยแล้ว");
  }, [
    saveBetName,
    selectedNumbers,
    savedBetLists,
    totalAmount,
    potentialWinnings,
  ]);

  // ฟังก์ชันโหลดรายการแทงที่บันทึกไว้
  const loadSavedBetList = useCallback((savedList: SavedBetList) => {
    setSelectedNumbers(savedList.items);
    setShowSavedLists(false);
  }, []);

  // ฟังก์ชันลบรายการแทงที่บันทึกไว้
  const deleteSavedBetList = useCallback(
    (id: string) => {
      if (confirm("คุณต้องการลบรายการแทงนี้ใช่หรือไม่?")) {
        const updatedLists = savedBetLists.filter((list) => list.id !== id);
        setSavedBetLists(updatedLists);
      }
    },
    [savedBetLists]
  );

  // จัดกลุ่มรายการแทงตามประเภท
  const groupedBets = useMemo(() => {
    const groups: Record<string, typeof selectedNumbers> = {};
    selectedNumbers.forEach((bet) => {
      if (!groups[bet.type]) {
        groups[bet.type] = [];
      }
      groups[bet.type].push(bet);
    });
    return groups;
  }, [selectedNumbers]);

  // ฟังก์ชันแสดงชื่อหมวดหมู่ภาษาไทย
  const getCategoryLabel = useCallback((category: string) => {
    // ตรวจสอบว่าเป็นประเภทพิเศษหรือไม่
    if (category.includes("สูง/ต่ำ") || category.includes("คู่/คี่")) {
      return category;
    }

    switch (category) {
      case "3-digit":
        return "3 ตัวบน";
      case "3-digit-tod":
        return "3 ตัวโต๊ด";
      case "2-digit":
        return "2 ตัวบน";
      case "2-digit-under":
        return "2 ตัวล่าง";
      case "run-top":
        return "วิ่งบน";
      case "run-under":
        return "วิ่งล่าง";
      default:
        return category;
    }
  }, []);

  // ตรวจสอบว่าเลขนี้ถูกเลือกไว้แล้วหรือไม่
  const isNumberSelected = useCallback(
    (number: string, type: string) => {
      return selectedNumbers.some(
        (item) => item.number === number && item.type === type
      );
    },
    [selectedNumbers]
  );

  // ดึงรายการเลขที่เลือกตามประเภท
  const getSelectedNumbersByType = useCallback(
    (type: string) => {
      return selectedNumbers
        .filter((item) => item.type === type)
        .map((item) => item.number);
    },
    [selectedNumbers]
  );

  // ฟังก์ชันจัดการการเปลี่ยนแปลงโหมดการป้อนข้อมูล
  const handleInputModeChange = useCallback((mode: InputMode) => {
    setInputMode(mode);
  }, []);

  // ฟังก์ชันจัดการการเปลี่ยนแปลงประเภทตัวเลข
  const handleDigitTypeChange = useCallback(
    (type: string) => {
      if (type === "3 ตัว") {
        changeBetCategory("3-digit");
      } else if (type === "2 ตัว") {
        changeBetCategory("2-digit");
      } else if (type === "วิ่ง") {
        changeBetCategory("run");
      }
    },
    [changeBetCategory]
  );

  // ฟังก์ชันจัดการการเปลี่ยนแปลงชุดตัวเลข
  const handleNumberSetChange = useCallback(
    (set: string) => {
      // ซ่อนตัวช่วยคีย์เลข ทุกครั้งที่เลือกชุดตัวเลข
      setShowPopularNumbers(false);
      // 2 ตัว
      if (set === "2ตัวบน") {
        changeBetType("2-digit-top");
      } else if (set === "2ตัวบนกลับ") {
        changeBetType("2-digit-top-reverse");
      } else if (set === "2ตัวล่าง") {
        changeBetType("2-digit-under");
      } else if (set === "2ตัวล่างกลับ") {
        changeBetType("2-digit-under-reverse");
      } else if (set === "2ตัวบน/ล่าง") {
        changeBetType("2-digit-top-under");
      } else if (set === "2ตัวบน/ล่างกลับ") {
        changeBetType("2-digit-top-under-reverse");
      }
      // 3 ตัว
      else if (set === "3ตัวตรง") {
        changeBetType("3-digit-top");
      } else if (set === "3ตัวโต๊ด") {
        changeBetType("3-digit-tod");
      } else if (set === "3ตัวกลับ") {
        changeBetType("3-digit-reverse");
      } else if (set === "3ตัวตรง/โต๊ด") {
        changeBetType("3-digit-top-tod");
      }
      // วิ่ง
      else if (set === "วิ่งบน") {
        changeBetType("run-top");
      } else if (set === "วิ่งล่าง") {
        changeBetType("run-under");
      }
      // สูง/ต่ำ
      else if (set === "สูง/ต่ำบน") {
        changeBetType("high-low");
      } else if (set === "รูดหน้า") {
        // ตรวจสอบปุ่มที่กำลังเลือกอยู่เพื่อกำหนดประเภทการแทงที่ถูกต้อง
        if (betType === "2-digit-under") {
          // ถ้ากำลังเลือก 2 ตัวล่าง ให้รูดหน้าแทง 2 ตัวล่าง
          setBetCategory("2-digit-under");
          changeBetType("front-run");
        } else if (betType === "2-digit-top-under") {
          // ถ้ากำลังเลือก 2 ตัวบน/ล่าง ให้รูดหน้าแทงทั้งบนและล่าง
          setBetCategory("2-digit-top-under");
          changeBetType("front-run");
        } else {
          // กรณีอื่นๆ ให้รูดหน้าแทง 2 ตัวบน (ค่าเริ่มต้น)
          setBetCategory("2-digit");
          changeBetType("front-run");
        }
      } else if (set === "รูดหลัง") {
        // ตรวจสอบปุ่มที่กำลังเลือกอยู่เพื่อกำหนดประเภทการแทงที่ถูกต้อง
        if (betType === "2-digit-under") {
          // ถ้ากำลังเลือก 2 ตัวล่าง ให้รูดหลังแทง 2 ตัวล่าง
          setBetCategory("2-digit-under");
          changeBetType("back-run");
        } else if (betType === "2-digit-top-under") {
          // ถ้ากำลังเลือก 2 ตัวบน/ล่าง ให้รูดหลังแทงทั้งบนและล่าง
          setBetCategory("2-digit-top-under");
          changeBetType("back-run");
        } else {
          // กรณีอื่นๆ ให้รูดหลังแทง 2 ตัวบน (ค่าเริ่มต้น)
          setBetCategory("2-digit");
          changeBetType("back-run");
        }
      } else if (set === "19ประตู") {
        // เปลี่ยนเป็นโหมดป้อนเลข 19 ประตู (รับเลข 1 หลัก) โดยตรวจสอบประเภทบน/ล่างเดิม
        if (betType === "2-digit-top-under") {
          changeBetType("19-door-both");
        } else if (betType === "2-digit-under") {
          changeBetType("19-door-under");
        } else {
          changeBetType("19-door");
        }
        // เมื่อเลือก 19 ประตู ยกเลิกการเลือกปุ่ม 2 ตัวล่าง หรือปุ่มอื่นๆ
        setBetCategory("special"); // ใช้หมวดหมู่พิเศษเพื่อระบุว่าไม่ใช่ 2-digit, 3-digit หรือ run
      } else if (
        set === "2ตัวเบิ้ล" ||
        set === "2ตัวคู่" ||
        set === "2ตัวคี่" ||
        set === "2ตัวสูง" ||
        set === "2ตัวต่ำ"
      ) {
        // สร้างชุดเลขตามประเภท helper
        let combos: string[] = [];
        if (set === "2ตัวเบิ้ล") {
          for (let i = 0; i <= 9; i++) combos.push(`${i}${i}`);
        } else if (set === "2ตัวคู่") {
          for (let i = 0; i <= 8; i += 2)
            for (let j = 0; j <= 8; j += 2) combos.push(`${i}${j}`);
        } else if (set === "2ตัวคี่") {
          for (let i = 1; i <= 9; i += 2)
            for (let j = 1; j <= 9; j += 2) combos.push(`${i}${j}`);
        } else if (set === "2ตัวสูง") {
          for (let i = 5; i <= 9; i++)
            for (let j = 5; j <= 9; j++) combos.push(`${i}${j}`);
        } else if (set === "2ตัวต่ำ") {
          for (let i = 0; i <= 4; i++)
            for (let j = 0; j <= 4; j++) combos.push(`${i}${j}`);
        }
        // สร้างรายการแทงตาม betType
        let items: { type: string; number: string; amount: number }[] = [];
        if (betType === "2-digit-top") {
          items = combos.map((num) => ({
            type: "2-digit-top",
            number: num,
            amount: betAmount,
          }));
        } else if (betType === "2-digit-under") {
          items = combos.map((num) => ({
            type: "2-digit-under",
            number: num,
            amount: betAmount,
          }));
        } else if (betType === "2-digit-top-under") {
          const topItems = combos.map((num) => ({
            type: "2-digit-top",
            number: num,
            amount: betAmount,
          }));
          const underItems = combos.map((num) => ({
            type: "2-digit-under",
            number: num,
            amount: betAmount,
          }));
          items = [...topItems, ...underItems];
        }
        if (items.length > 0) addNumbersFromSet(items);
      } // end helper sets for 2-digit
      // ตัวช่วยสำหรับ 3 ตัว
      else if (set === "เลขเบิ้ลหน้า") {
        // เลขเบิ้ลหน้า - เลขที่มีตัวแรกและตัวที่สองเหมือนกัน (AAB) - 90 ตัว
        const combos: string[] = [
          // 00X (9 ตัว)
          "001",
          "002",
          "003",
          "004",
          "005",
          "006",
          "007",
          "008",
          "009",
          // 11X (9 ตัว)
          "110",
          "112",
          "113",
          "114",
          "115",
          "116",
          "117",
          "118",
          "119",
          // 22X (9 ตัว)
          "220",
          "221",
          "223",
          "224",
          "225",
          "226",
          "227",
          "228",
          "229",
          // 33X (9 ตัว)
          "330",
          "331",
          "332",
          "334",
          "335",
          "336",
          "337",
          "338",
          "339",
          // 44X (9 ตัว)
          "440",
          "441",
          "442",
          "443",
          "445",
          "446",
          "447",
          "448",
          "449",
          // 55X (9 ตัว)
          "550",
          "551",
          "552",
          "553",
          "554",
          "556",
          "557",
          "558",
          "559",
          // 66X (9 ตัว)
          "660",
          "661",
          "662",
          "663",
          "664",
          "665",
          "667",
          "668",
          "669",
          // 77X (9 ตัว)
          "770",
          "771",
          "772",
          "773",
          "774",
          "775",
          "776",
          "778",
          "779",
          // 88X (9 ตัว)
          "880",
          "881",
          "882",
          "883",
          "884",
          "885",
          "886",
          "887",
          "889",
          // 99X (9 ตัว)
          "990",
          "991",
          "992",
          "993",
          "994",
          "995",
          "996",
          "997",
          "998",
        ];
        const items = combos.map((num) => ({
          type: betType,
          number: num,
          amount: betAmount,
        }));
        if (items.length > 0) addNumbersFromSet(items);
      } else if (set === "เลขเบิ้ลหลัง") {
        // เลขเบิ้ลหลัง - เลขที่มีตัวที่สองและตัวสุดท้ายเหมือนกัน (ABB) - 90 ตัว
        const combos: string[] = [
          "211",
          "122",
          "311",
          "133",
          "411",
          "144",
          "511",
          "155",
          "611",
          "166",
          "711",
          "177",
          "811",
          "188",
          "911",
          "199",
          "011",
          "100",
          "322",
          "233",
          "422",
          "244",
          "522",
          "255",
          "622",
          "266",
          "722",
          "277",
          "822",
          "288",
          "922",
          "299",
          "022",
          "200",
          "433",
          "344",
          "533",
          "355",
          "633",
          "366",
          "733",
          "377",
          "833",
          "388",
          "933",
          "399",
          "033",
          "300",
          "544",
          "455",
          "644",
          "466",
          "744",
          "477",
          "844",
          "488",
          "944",
          "499",
          "044",
          "400",
          "655",
          "566",
          "755",
          "577",
          "855",
          "588",
          "955",
          "599",
          "055",
          "500",
          "766",
          "677",
          "866",
          "688",
          "966",
          "699",
          "066",
          "600",
          "877",
          "788",
          "977",
          "799",
          "077",
          "700",
          "988",
          "899",
          "088",
          "800",
          "099",
          "900",
        ];
        const items = combos.map((num) => ({
          type: betType,
          number: num,
          amount: betAmount,
        }));
        if (items.length > 0) addNumbersFromSet(items);
      } else if (set === "เลขหาม") {
        // เลขหาม (ชุดหาม) - เลขที่มีตัวแรกและตัวสุดท้ายเหมือนกัน (ABA) - 90 ตัว
        const combos: string[] = [
          "121",
          "212",
          "131",
          "313",
          "141",
          "414",
          "151",
          "515",
          "161",
          "616",
          "171",
          "717",
          "181",
          "818",
          "191",
          "919",
          "101",
          "010",
          "232",
          "323",
          "242",
          "424",
          "252",
          "525",
          "262",
          "626",
          "272",
          "727",
          "282",
          "828",
          "292",
          "929",
          "202",
          "020",
          "343",
          "434",
          "353",
          "535",
          "363",
          "636",
          "373",
          "737",
          "383",
          "838",
          "393",
          "939",
          "303",
          "030",
          "454",
          "545",
          "464",
          "646",
          "474",
          "747",
          "484",
          "848",
          "494",
          "949",
          "404",
          "040",
          "565",
          "656",
          "575",
          "757",
          "585",
          "858",
          "595",
          "959",
          "505",
          "050",
          "676",
          "767",
          "686",
          "868",
          "696",
          "969",
          "606",
          "060",
          "787",
          "878",
          "797",
          "979",
          "707",
          "070",
          "898",
          "989",
          "808",
          "080",
          "909",
          "090",
        ];
        const items = combos.map((num) => ({
          type: betType,
          number: num,
          amount: betAmount,
        }));
        if (items.length > 0) addNumbersFromSet(items);
      } else if (set === "เลขประหาร") {
        // เลขประหาร: รวม logic ข้อ 1-3 (เบิ้ลหน้า + เบิ้ลหลัง + หาม)
        // ใช้ Set เพื่อป้องกันเลขซ้ำ
        const combosSet = new Set<string>();

        // 1. เลขเบิ้ลหน้า - 90 ตัว
        const billFront: string[] = [
          "001",
          "002",
          "003",
          "004",
          "005",
          "006",
          "007",
          "008",
          "009",
          "110",
          "112",
          "113",
          "114",
          "115",
          "116",
          "117",
          "118",
          "119",
          "220",
          "221",
          "223",
          "224",
          "225",
          "226",
          "227",
          "228",
          "229",
          "330",
          "331",
          "332",
          "334",
          "335",
          "336",
          "337",
          "338",
          "339",
          "440",
          "441",
          "442",
          "443",
          "445",
          "446",
          "447",
          "448",
          "449",
          "550",
          "551",
          "552",
          "553",
          "554",
          "556",
          "557",
          "558",
          "559",
          "660",
          "661",
          "662",
          "663",
          "664",
          "665",
          "667",
          "668",
          "669",
          "770",
          "771",
          "772",
          "773",
          "774",
          "775",
          "776",
          "778",
          "779",
          "880",
          "881",
          "882",
          "883",
          "884",
          "885",
          "886",
          "887",
          "889",
          "990",
          "991",
          "992",
          "993",
          "994",
          "995",
          "996",
          "997",
          "998",
        ];
        billFront.forEach((num) => combosSet.add(num));

        // 2. เลขเบิ้ลหลัง - 90 ตัว
        const billBack: string[] = [
          "211",
          "122",
          "311",
          "133",
          "411",
          "144",
          "511",
          "155",
          "611",
          "166",
          "711",
          "177",
          "811",
          "188",
          "911",
          "199",
          "011",
          "100",
          "322",
          "233",
          "422",
          "244",
          "522",
          "255",
          "622",
          "266",
          "722",
          "277",
          "822",
          "288",
          "922",
          "299",
          "022",
          "200",
          "433",
          "344",
          "533",
          "355",
          "633",
          "366",
          "733",
          "377",
          "833",
          "388",
          "933",
          "399",
          "033",
          "300",
          "544",
          "455",
          "644",
          "466",
          "744",
          "477",
          "844",
          "488",
          "944",
          "499",
          "044",
          "400",
          "655",
          "566",
          "755",
          "577",
          "855",
          "588",
          "955",
          "599",
          "055",
          "500",
          "766",
          "677",
          "866",
          "688",
          "966",
          "699",
          "066",
          "600",
          "877",
          "788",
          "977",
          "799",
          "077",
          "700",
          "988",
          "899",
          "088",
          "800",
          "099",
          "900",
        ];
        billBack.forEach((num) => combosSet.add(num));

        // 3. เลขหาม - 90 ตัว
        const ham: string[] = [
          "121",
          "212",
          "131",
          "313",
          "141",
          "414",
          "151",
          "515",
          "161",
          "616",
          "171",
          "717",
          "181",
          "818",
          "191",
          "919",
          "101",
          "010",
          "232",
          "323",
          "242",
          "424",
          "252",
          "525",
          "262",
          "626",
          "272",
          "727",
          "282",
          "828",
          "292",
          "929",
          "202",
          "020",
          "343",
          "434",
          "353",
          "535",
          "363",
          "636",
          "373",
          "737",
          "383",
          "838",
          "393",
          "939",
          "303",
          "030",
          "454",
          "545",
          "464",
          "646",
          "474",
          "747",
          "484",
          "848",
          "494",
          "949",
          "404",
          "040",
          "565",
          "656",
          "575",
          "757",
          "585",
          "858",
          "595",
          "959",
          "505",
          "050",
          "676",
          "767",
          "686",
          "868",
          "696",
          "969",
          "606",
          "060",
          "787",
          "878",
          "797",
          "979",
          "707",
          "070",
          "898",
          "989",
          "808",
          "080",
          "909",
          "090",
        ];
        ham.forEach((num) => combosSet.add(num));

        const combos = Array.from(combosSet);
        const items = combos.map((num) => ({
          type: betType,
          number: num,
          amount: betAmount,
        }));
        if (items.length > 0) addNumbersFromSet(items);
      } else if (set === "เลขตอง") {
        // เลขตอง: เลขทั้ง 3 ตัวเหมือนกัน (000, 111, 222, ..., 999)
        const combos: string[] = [];
        for (let i = 0; i <= 9; i++) {
          combos.push(`${i}${i}${i}`);
        }
        const items = combos.map((num) => ({
          type: betType,
          number: num,
          amount: betAmount,
        }));
        if (items.length > 0) addNumbersFromSet(items);
      }
      // ส่วนของประเภทตัวเลือกเพิ่มเติมถูกลบออกแล้ว
    },
    [
      betType,
      changeBetType,
      addNumbersFromSet,
      betAmount,
      setShowPopularNumbers,
      currentInput,
      clearInput,
      toast,
    ]
  );

  // ฟังก์ชันแก้ไขราคาทั้งหมด
  const updateAllBetAmounts = (newAmount: number) => {
    setSelectedNumbers((prev) =>
      prev.map((item) => ({
        ...item,
        amount: newAmount,
        potentialWinning: newAmount * item.rate,
      }))
    );
    setGlobalBetAmount(newAmount);
    // ไม่ปิด popup หลังจากตั้งราคาทั้งหมด
  };

  // เพิ่มฟังก์ชันสำหรับเพิ่มเลขเข้า bet slip (ป้องกันเลขซ้ำ)
  const handleAddBet = (bet: BetPayload) => {
    try {
      // ตรวจสอบวงเงิน
      validateBetAmount(bet.amount, bet.type, bet.number);

      setSelectedNumbers((prev) => {
        if (
          prev.some(
            (item) =>
              item.type === bet.type &&
              item.number === bet.number &&
              item.category === bet.category
          )
        ) {
          return prev;
        }
        // ใช้ globalBetAmount ถ้ามีการตั้งค่าราคาทั้งหมด
        const amount = showGlobalPriceInput ? globalBetAmount : bet.amount;
        return [
          ...prev,
          {
            ...bet,
            amount: amount,
            potentialWinning: amount * bet.rate,
          },
        ];
      });
    } catch (error: any) {
      toast({
        title: "ไม่สามารถเพิ่มรายการแทงได้",
        description: error.message || "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ",
        variant: "destructive",
      });
    }
  };

  // ฟังก์ชันลบเลขแต่ละรายการ
  const handleRemoveBet = (bet: BetPayload) => {
    setSelectedNumbers((prev) =>
      prev.filter(
        (item) =>
          !(
            item.type === bet.type &&
            item.number === bet.number &&
            item.category === bet.category
          )
      )
    );
  };

  // ฟังก์ชันลบเลขทั้งหมด
  const handleClearAllBets = () => {
    setSelectedNumbers([]);
  };

  // ตรวจสอบวงเงินการแทง
  const validateBetAmount = useCallback(
    (amount: number, type: string, number: string) => {
      // ตรวจสอบขั้นต่ำต่อครั้ง
      if (amount < 1) {
        throw new Error("จำนวนเงินแทงต้องไม่ต่ำกว่า 1 บาท");
      }

      // ตรวจสอบสูงสุดต่อครั้ง
      if (amount > 500) {
        throw new Error("จำนวนเงินแทงต้องไม่เกิน 500 บาท ต่อครั้ง");
      }

      // ตรวจสอบยอดรวมต่อเลข
      const totalBetForNumber = selectedNumbers
        .filter((bet) => bet.number === number && bet.type === type)
        .reduce((sum, bet) => sum + bet.amount, 0);

      if (totalBetForNumber + amount > 2000) {
        throw new Error("ยอดรวมการแทงต้องไม่เกิน 2,000 บาท ต่อเลข");
      }

      return true;
    },
    [selectedNumbers]
  );

  // เพิ่มสถานะสำหรับการแสดง Dialog เมื่อแทงหวยสำเร็จ
  const [showBettingSuccessDialog, setShowBettingSuccessDialog] =
    useState(false);
  const [isPlacingBet, setIsPlacingBet] = useState(false);
  const [betSuccessData, setBetSuccessData] = useState({
    totalAmount: 0,
    items: 0,
    potentialWinnings: 0,
    betId: "",
    date: "",
  });

  // ใช้ AuthContext เพื่อดึงข้อมูลผู้ใช้จาก JWT (ไม่มีการ redirect อัตโนมัติ)
  const { currentUser, refreshUser } = useAuth();

  // State สำหรับการแสดงข้อมูลผู้ใช้
  const [isRefreshingUser, setIsRefreshingUser] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);

  // ฟังก์ชันสำหรับ refresh ข้อมูลผู้ใช้
  const handleRefreshUser = async () => {
    try {
      setIsRefreshingUser(true);
      await refreshUser();
      setLastRefreshTime(new Date());
      toast({
        title: "อัปเดตข้อมูลสำเร็จ",
        description: "ข้อมูลผู้ใช้ได้รับการอัปเดตแล้ว",
        duration: 2000,
      });
    } catch (error) {
      console.error("❌ Error refreshing user:", error);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถอัปเดตข้อมูลผู้ใช้ได้",
        variant: "destructive",
      });
    } finally {
      setIsRefreshingUser(false);
    }
  };

  // เปิดใช้งาน session keep alive สำหรับหน้าแทงโดยเฉพาะ
  const { performRefresh: refreshBettingSession } =
    useBettingSessionKeepAlive();

  // ยกเลิกการ ensure ผู้ใช้ฝั่ง client: รวมไปทำใน https://api.urlta7.uk/api/lottery/ensure-and-period แล้ว

  // เพิ่มฟังก์ชันสำหรับการยืนยันการแทงหวย
  const handlePlaceBet = async () => {
    console.log("🔍 เริ่มต้นฟังก์ชัน handlePlaceBet");

    // ไม่บังคับ JWT: ใช้ externalUser หรือ currentUser หากมี
    const bettingUserId = externalUser?.id || (currentUser as any)?.id;
    if (!bettingUserId) {
      toast({
        title: "ไม่พบข้อมูลผู้ใช้",
        description: "ไม่สามารถระบุผู้ใช้สำหรับการทำรายการได้",
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    console.log("📊 ข้อมูลสำหรับดีบัก:", {
      selectedNumbers: selectedNumbers,
      selectedNumbersLength: selectedNumbers.length,
      bettingUserId: bettingUserId,
      externalUserId: externalUser?.id,
      currentUserId: currentUser?.id,
      remainCredit: externalUser?.remainCredit || currentUser?.remainCredit,
      isPlacingBet: isPlacingBet,
    });

    if (selectedNumbers.length === 0) {
      console.log("❌ ไม่มีเลขที่เลือก");
      toast({
        title: "ไม่สามารถแทงได้",
        description: "กรุณาเลือกเลขที่ต้องการแทงอย่างน้อย 1 รายการ",
        variant: "destructive",
      });
      return;
    }

    // คำนวณยอดรวม
    const totalAmount = selectedNumbers.reduce(
      (sum, bet) => sum + bet.amount,
      0
    );

    // ตรวจสอบข้อมูลเครดิตของผู้ใช้
    //const userCredit = currentUser?.remainCredit ?? 0;ฝ
    const userCredit =
      externalUser?.remainCredit || currentUser?.remainCredit || 0;

    console.log("💰 ตรวจสอบยอดเงิน:", {
      totalAmount: totalAmount,
      remainCredit: userCredit,
      isEnoughCredit: totalAmount <= userCredit,
      currentUser: currentUser,
    });

    // ตรวจสอบว่าเงินพอหรือไม่
    if (totalAmount > userCredit) {
      console.log("❌ ยอดเงินไม่เพียงพอ");

      // แสดง toast เตือน
      toast({
        title: "⚠️ ยอดเงินไม่เพียงพอ",
        description: `คุณต้องการเงิน ฿${totalAmount.toLocaleString(
          "th-TH"
        )} แต่มียอดคงเหลือเพียง ฿${userCredit.toLocaleString(
          "th-TH"
        )} กรุณาเติมเงินก่อนแทงหวย`,
        variant: "destructive",
        duration: 5000, // แสดงนาน 5 วินาที
      });

      // แสดง alert เพิ่มเติม
      alert(
        `❌ ยอดเงินไม่เพียงพอ!\n\nต้องการ: ฿${totalAmount.toLocaleString(
          "th-TH"
        )}\nคงเหลือ: ฿${userCredit.toLocaleString(
          "th-TH"
        )}\n\nกรุณาเติมเงินก่อนทำรายการ`
      );

      return;
    }

    console.log("✅ ผ่านการตรวจสอบเงื่อนไข เริ่มทำการแทงหวย");
    setIsPlacingBet(true);

    try {
      // ฟังก์ชันแปลงวันที่ให้เป็นรูปแบบ YYYY-MM-DD
      const formatDrawDateForAPI = (): string => {
        // ถ้ามี apiLotteryData.closeAt ให้ใช้วันที่นั้น
        if (apiLotteryData?.closeAt) {
          try {
            const date = new Date(apiLotteryData.closeAt);
            if (!isNaN(date.getTime())) {
              return date.toISOString().split("T")[0];
            }
          } catch {}
        }

        // ถ้ามี selectedLottery.drawDate และเป็นรูปแบบ ISO string
        if (selectedLottery?.drawDate) {
          try {
            const date = new Date(selectedLottery.drawDate);
            if (!isNaN(date.getTime())) {
              return date.toISOString().split("T")[0];
            }
          } catch {}
        }

        // fallback ไปใช้วันที่ปัจจุบัน
        return new Date().toISOString().split("T")[0];
      };

      // เตรียมข้อมูลสำหรับส่งไปยัง API
      const betPayload: CreateBetPayload = {
        userId: bettingUserId,
        lotteryId: selectedLottery?.id?.toString() || lotteryId,
        lotteryName: selectedLottery?.name || "หวยไม่ทราบชื่อ",
        drawDate: formatDrawDateForAPI(),
        items: selectedNumbers.map((bet) => ({
          type: bet.type,
          number: bet.number,
          amount: bet.amount,
          category: bet.category,
          label: bet.label,
          potentialWinning: bet.potentialWinning,
          rate: bet.rate,
        })),
        totalAmount,
        potentialWinnings: selectedNumbers.reduce(
          (sum, bet) => sum + bet.potentialWinning,
          0
        ),
      };

      console.log("🚀 ส่งข้อมูลการแทงหวย:", betPayload);
      console.log("👤 ข้อมูลผู้ใช้:", {
        userId: bettingUserId,
        externalUserId: externalUser?.id,
        currentUserId: currentUser?.id,
        username: externalUser?.username || currentUser?.username,
        name: externalUser?.name || currentUser?.name,
        remainCredit: externalUser?.remainCredit || currentUser?.remainCredit,
        isAuthenticated: !!bettingUserId,
      });

      // ส่งข้อมูลไปยัง API
      const response = await betService.createBet(betPayload);

      console.log("📞 ผลการเรียก API:", response);

      if (response.success) {
        console.log("✅ API ส่งคืนสำเร็จ");
        // เก็บข้อมูลสำหรับแสดงใน Dialog
        setBetSuccessData({
          totalAmount,
          items: selectedNumbers.length,
          potentialWinnings: betPayload.potentialWinnings,
          betId: response.data?.betId || "UNKNOWN",
          date: new Date().toLocaleString("th-TH"),
        });

        // อัปเดตข้อมูลเครดิตหลังจากแทงสำเร็จ
        console.log("🔄 อัปเดตข้อมูลเครดิตหลังจากแทงสำเร็จ");
        if (externalUser?.id) {
          try {
            const bal = await betService.getBalance(externalUser.id);
            if (bal && (bal as any).success && (bal as any).data) {
              const remain = (bal as any).data.remainCredit;
              setExternalUser((prev) =>
                prev
                  ? {
                      ...prev,
                      remainCredit:
                        typeof remain === "number" ? remain : prev.remainCredit,
                    }
                  : prev
              );
            }
          } catch {}
        } else {
          await refreshUser();
        }

        // ข้อมูลได้รับการอัปเดตแล้วผ่าน API response
        if (response.data?.newBalance !== undefined) {
          console.log("💰 ยอดเงินคงเหลือใหม่:", response.data.newBalance);

          // แสดง toast แจ้งยอดเงินใหม่
          toast({
            title: "ยอดเงินอัปเดตแล้ว",
            description: `ยอดเงินคงเหลือใหม่: ฿${response.data.newBalance.toLocaleString(
              "th-TH"
            )}`,
            duration: 3000,
          });
        }

        // แสดง Dialog
        setShowBettingSuccessDialog(true);

        // แสดง toast
        toast({
          title: "แทงหวยสำเร็จ",
          description: `แทงหวยจำนวน ${selectedNumbers.length} รายการ เรียบร้อยแล้ว`,
        });

        console.log("✅ แทงหวยสำเร็จ:", response.data);
      } else {
        console.log("❌ API ส่งคืนข้อผิดพลาด:", response.message);
        throw new Error(response.message || "เกิดข้อผิดพลาดไม่ทราบสาเหตุ");
      }
    } catch (error: any) {
      console.error("❌ Error placing bet:", error);
      console.error("❌ Error details:", {
        message: error.message,
        stack: error.stack,
        response: error.response,
      });

      // แสดงข้อความข้อผิดพลาดให้เหมาะสมกับแต่ละสถานการณ์
      if (error.message?.includes("ยอดเงินไม่เพียงพอ")) {
        toast({
          title: "ยอดเงินไม่เพียงพอ",
          description: "กรุณาเติมเงินเพื่อทำรายการแทงหวย",
          variant: "destructive",
        });
      } else if (error.message?.includes("ไม่พบผู้ใช้")) {
        toast({
          title: "ไม่พบข้อมูลผู้ใช้",
          description: "กรุณาเข้าสู่ระบบใหม่อีกครั้ง",
          variant: "destructive",
        });
      } else if (
        error.message?.includes("Network Error") ||
        error.code === "ERR_NETWORK"
      ) {
        toast({
          title: "ไม่สามารถเชื่อมต่อ API ได้",
          description: "กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตและลองใหม่อีกครั้ง",
          variant: "destructive",
          duration: 5000,
        });
      } else if (
        error.message?.includes("CORS") ||
        error.message?.includes("Access-Control-Allow-Origin")
      ) {
        toast({
          title: "ปัญหา CORS",
          description: "ไม่สามารถเข้าถึง API ได้เนื่องจากปัญหา CORS policy",
          variant: "destructive",
          duration: 5000,
        });
      } else {
        toast({
          title: "เกิดข้อผิดพลาด",
          description:
            error.message || "ไม่สามารถแทงหวยได้ โปรดลองใหม่อีกครั้ง",
          variant: "destructive",
        });
      }
    } finally {
      console.log("🔄 จบฟังก์ชัน handlePlaceBet");
      setIsPlacingBet(false);
    }
  };

  // ฟังก์ชันล้างรายการแทงหลังจากแทงสำเร็จ
  const handleAfterBetSuccess = async () => {
    setShowBettingSuccessDialog(false);
    // ล้างรายการแทง
    setSelectedNumbers([]);
    // อัปเดตข้อมูลผู้ใช้หลังจากปิด dialog
    try {
      if (externalUser?.id) {
        const bal = await betService.getBalance(externalUser.id);
        if (bal && (bal as any).success && (bal as any).data) {
          const remain = (bal as any).data.remainCredit;
          setExternalUser((prev) =>
            prev
              ? {
                  ...prev,
                  remainCredit:
                    typeof remain === "number" ? remain : prev.remainCredit,
                }
              : prev
          );
        }
      } else {
        await refreshUser();
      }
    } catch (error) {
      console.error("❌ Error refreshing user after bet success:", error);
    }
  };

  // ฟังก์ชันจัดการ popup หมดเวลา
  const handleTimeUpDialogClose = () => {
    setShowTimeUpDialog(false);
    // กลับไปหน้าแรก
    router.push("/");
  };

  // เพิ่มการลบ bis_skin_checked เมื่อ component mount
  useEffect(() => {
    // รอให้ DOM โหลดเสร็จแล้วลบ attribute bis_skin_checked ที่ถูกเพิ่มโดย browser extension
    const removeBisSkinChecked = () => {
      const elements = document.querySelectorAll("[bis_skin_checked]");
      elements.forEach((el) => {
        el.removeAttribute("bis_skin_checked");
      });
    };

    // ทำการลบทันทีและตั้ง interval เพื่อลบเป็นระยะ
    removeBisSkinChecked();
    const interval = setInterval(removeBisSkinChecked, 1000);

    return () => clearInterval(interval);
  }, []);

  // อัปเดตข้อมูลผู้ใช้แบบ real-time ทุก 30 วินาที
  useEffect(() => {
    // ตั้ง auto refresh สำหรับ external user หรือ current user
    const refreshUserData = async () => {
      try {
        if (externalUser?.id) {
          const bal = await betService.getBalance(externalUser.id);
          if (bal && (bal as any).success && (bal as any).data) {
            const remain = (bal as any).data.remainCredit;
            setExternalUser((prev) =>
              prev
                ? {
                    ...prev,
                    remainCredit:
                      typeof remain === "number" ? remain : prev.remainCredit,
                  }
                : prev
            );
          }
        } else if (currentUser) {
          await refreshUser();
        }
        setLastRefreshTime(new Date());
        console.log("🔄 Auto-refreshed user data");
      } catch (error) {
        console.error("❌ Error auto-refreshing user data:", error);
      }
    };

    // อัปเดตข้อมูลทันที
    refreshUserData();

    // ตั้ง interval สำหรับอัปเดตทุก 30 วินาที
    const interval = setInterval(refreshUserData, 30000);
    return () => clearInterval(interval);
  }, [externalUser?.id, currentUser, refreshUser]);

  // คำสั่ง suppressHydrationWarning ช่วยแก้ปัญหา hydration error ที่เกิดจาก browser extension
  return (
    <div
      className="max-w-7xl mx-auto bg-gradient-to-b from-blue-50 to-white min-h-screen"
      suppressHydrationWarning={true}
    >
      {/* Loading State */}
      {isLoadingLotteryData && (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 mx-4 flex items-center space-x-3 shadow-lg">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700 font-medium">
              กำลังโหลดข้อมูลหวย...
            </span>
          </div>
        </div>
      )}

      {/* Error State */}
      {lotteryDataError && (
        <div className="mx-4 mt-4 mb-4">
          <div className="p-4 bg-orange-50 rounded-lg border border-orange-200 shadow-sm">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-orange-600 mr-2" />
              <span className="text-orange-800 font-medium">
                {lotteryDataError}
              </span>
            </div>
            <div className="mt-2 text-sm text-orange-600">
              กำลังใช้ข้อมูลตัวอย่างแทน - คุณยังสามารถแทงหวยได้ตามปกติ
              <br />
              <small>🔍 Debug: ID = {lotteryId}</small>
            </div>
          </div>
        </div>
      )}

      {/* API Data Status */}

      {/* Card แสดงชื่อหวย */}
      <div className="mx-2 md:mx-4 mt-2 md:mt-4  md:mb-4">
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg border-0">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {selectedLottery?.image && (
                  <div className="relative">
                    <Image
                      src={selectedLottery.image}
                      alt={
                        typeof selectedLottery.name === "string"
                          ? selectedLottery.name
                          : Array.isArray(selectedLottery.name)
                          ? selectedLottery.name[0]?.th ||
                            selectedLottery.name[0]?.en ||
                            "ไม่ระบุชื่อ"
                          : selectedLottery.name?.th ||
                            selectedLottery.name?.en ||
                            "ไม่ระบุชื่อ"
                      }
                      width={40}
                      height={40}
                      className="rounded-full shadow-md object-cover bg-white border-2 border-white"
                    />
                  </div>
                )}
                <div className="flex flex-col">
                  <h1 className="text-base md:text-xl font-bold text-white">
                    {typeof selectedLottery.name === "string"
                      ? selectedLottery.name
                      : Array.isArray(selectedLottery.name)
                      ? selectedLottery.name[0]?.th ||
                        selectedLottery.name[0]?.en ||
                        "ไม่ระบุชื่อ"
                      : selectedLottery.name?.th ||
                        selectedLottery.name?.en ||
                        "ไม่ระบุชื่อ"}
                  </h1>
                  <div className="flex flex-col md:flex-row md:items-center md:space-x-2 text-xs md:text-sm text-blue-100">
                    <span className="font-medium">
                      งวดวันที่ {selectedLottery?.drawDate || "ไม่ระบุ"}
                    </span>
                    {selectedLottery?.isYeekee && selectedLottery.startTime && (
                      <span className="hidden md:inline">•</span>
                    )}
                    {selectedLottery?.isYeekee && (
                      <span className="hidden md:inline">
                        เวลา {selectedLottery.startTime} -{" "}
                        {selectedLottery.endTime}
                      </span>
                    )}
                    {!selectedLottery?.isYeekee &&
                      selectedLottery?.drawTime &&
                      selectedLottery.drawTime !== "N/A" && (
                        <>
                          <span className="hidden md:inline">•</span>
                          <span className="hidden md:inline">
                            ออกผล {selectedLottery.drawTime}
                          </span>
                        </>
                      )}
                  </div>
                </div>
              </div>
              <div className="flex items-center bg-white/20 rounded-full px-3 py-2 border border-white/30">
                <Clock className="h-4 w-4 md:h-5 md:w-5 mr-2 text-white" />
                <div className="flex items-center space-x-1 font-bold text-sm md:text-base">
                  {timeRemaining.days > 0 && (
                    <span className="bg-white/20 px-2 py-1 rounded-md">
                      <span className="text-lg">{timeRemaining.days}</span>
                      <span className="text-xs ml-1">วัน</span>
                    </span>
                  )}
                  <span className="bg-white/20 px-2 py-1 rounded-md">
                    {timeRemaining.hours.toString().padStart(2, "0")}
                  </span>
                  <span className="text-white">:</span>
                  <span className="bg-white/20 px-2 py-1 rounded-md">
                    {timeRemaining.minutes.toString().padStart(2, "0")}
                  </span>
                  <span className="text-yellow-300">:</span>
                  <span className="bg-yellow-500/30 px-2 py-1 rounded-md border border-yellow-400/50">
                    <span className="text-yellow-200 animate-pulse">
                      {timeRemaining.seconds.toString().padStart(2, "0")}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ส่วนเนื้อหา */}
      <div className="grid grid-cols-5 md:grid-cols-12 gap-2 md:gap-4 p-2 md:p-4">
        {/* ส่วนซ้าย - รายการที่เลือก (สำหรับ PC ใช้ 5 คอลัมน์, สำหรับมือถือใช้ 2 คอลัมน์) */}
        <div className="col-span-2 md:col-span-5 bg-white p-2 md:p-4 rounded-xl shadow-lg border border-blue-200">
          {/* Card แสดงข้อมูลผู้ใช้และเครดิต */}
          {(externalUser || currentUser) && (
            <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg border-0">
              <CardContent className="p-3 md:p-4">
                <div className="flex flex-col items-center text-center">
                  <h2 className="text-sm md:text-base font-bold text-white mb-1">
                    {(externalUser || currentUser)?.name ||
                      (externalUser || currentUser)?.username ||
                      "ผู้ใช้"}
                  </h2>
                  <div className="text-xs md:text-sm text-green-100">
                    <span className="font-bold">
                      ยอดเครดิต: ฿
                      {(
                        externalUser || currentUser
                      )?.remainCredit?.toLocaleString("th-TH") || "0"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-2 md:mt-4 mb-2 md:mb-4 gap-1 md:gap-2">
            <h2 className="text-sm md:text-lg font-semibold text-blue-800 flex items-center">
              <Zap className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-2 text-blue-500" />
              {selectedNumbers.length} รายการ
            </h2>
            <div className="flex w-full sm:w-auto justify-between sm:justify-start space-x-1 md:space-x-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs md:text-sm text-blue-600 border-blue-200 hover:bg-blue-50 px-1.5 py-1 h-auto md:h-9 md:px-3 md:py-2"
                onClick={() => setShowGlobalPriceInput(true)}
                disabled={selectedNumbers.length === 0}
              >
                ตั้งราคา
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-xs md:text-sm text-blue-600 border-blue-200 hover:bg-blue-50 px-1.5 py-1 h-auto md:h-9 md:px-3 md:py-2"
                onClick={clearAllSelectedNumbers}
                disabled={selectedNumbers.length === 0}
              >
                ลบทั้งหมด
              </Button>
            </div>
          </div>

          {/* ป็อปอัพสำหรับตั้งราคาทั้งหมด */}
          {showGlobalPriceInput && (
            <div
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
              suppressHydrationWarning={true}
            >
              <div
                className="bg-white rounded-xl p-4 md:p-6 max-w-4xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto"
                suppressHydrationWarning={true}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-blue-800">
                    ตั้งราคาเลขหวย
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gray-500 hover:text-gray-700"
                    onClick={() => setShowGlobalPriceInput(false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {/* ส่วนตั้งราคาทั้งหมดพร้อมกัน */}
                <div
                  className="bg-blue-50 p-3 rounded-lg mb-4 border border-blue-200"
                  suppressHydrationWarning={true}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-blue-800">
                      ตั้งราคาทั้งหมดพร้อมกัน
                    </h4>
                    <span className="text-sm text-blue-600">
                      {selectedNumbers.length} รายการ
                    </span>
                  </div>

                  <div className="flex items-center justify-center mb-3">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 rounded-full border-blue-300 text-blue-700"
                      onClick={() =>
                        setGlobalBetAmount(Math.max(5, globalBetAmount - 5))
                      }
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <input
                      type="number"
                      value={globalBetAmount.toString()}
                      onChange={(e) =>
                        setGlobalBetAmount(Number(e.target.value))
                      }
                      className="w-20 text-center text-lg text-blue-600 font-medium bg-transparent border-b-2 border-blue-300 focus:outline-none focus:border-blue-500 px-2 mx-3"
                      min="5"
                      step="5"
                      aria-label="ตั้งราคาทั้งหมด"
                      title="ตั้งราคาทั้งหมด"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-9 w-9 rounded-full border-blue-300 text-blue-700"
                      onClick={() => setGlobalBetAmount(globalBetAmount + 5)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {[1, 5, 10, 20, 50, 100, 200, 500].map((amount) => (
                      <Button
                        key={amount}
                        variant="outline"
                        size="sm"
                        className={`border-blue-200 ${
                          globalBetAmount === amount ? "bg-blue-100" : ""
                        }`}
                        onClick={() => setGlobalBetAmount(amount)}
                      >
                        {amount}
                      </Button>
                    ))}
                  </div>

                  <Button
                    className="w-full bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => {
                      updateAllBetAmounts(globalBetAmount);
                      // ไม่ปิด popup หลังจากตั้งราคาทั้งหมด
                      toast({
                        title: "ตั้งราคาทั้งหมดแล้ว",
                        description: `ตั้งราคาทั้งหมดเป็น ฿${globalBetAmount} เรียบร้อยแล้ว`,
                        variant: "default",
                      });
                    }}
                  >
                    ตั้งราคาทั้งหมดเป็น ฿{globalBetAmount}
                  </Button>
                </div>

                {/* แสดงรายการเลขทั้งหมดแยกตามประเภท */}
                <div
                  className="max-h-[50vh] overflow-y-auto pr-2"
                  suppressHydrationWarning={true}
                >
                  {Object.entries(groupedBets).map(([type, bets]) => {
                    // ดึงชื่อ label โดยตัดจาก bets[0].label
                    const title = bets[0].label.split(" - ")[0];
                    return (
                      <div
                        key={type}
                        className="mb-4"
                        suppressHydrationWarning={true}
                      >
                        <div
                          className="flex justify-between items-center mb-2 bg-gradient-to-r from-blue-100 to-blue-50 p-2 rounded-md border-l-4 border border-l-blue-500 border-blue-200 shadow-sm"
                          suppressHydrationWarning={true}
                        >
                          <div
                            className="flex items-center"
                            suppressHydrationWarning={true}
                          >
                            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold mr-2">
                              {type.includes("3")
                                ? "3"
                                : type.includes("2")
                                ? "2"
                                : "1"}
                            </span>
                            <span className="text-blue-800 font-medium">
                              {title}
                            </span>
                          </div>
                          <span className="text-blue-600 bg-white px-2 py-0.5 rounded-md shadow-sm border border-blue-200 font-bold">
                            {bets.length}
                          </span>
                        </div>

                        <div
                          className="grid grid-cols-1 sm:grid-cols-2 gap-1.5"
                          suppressHydrationWarning={true}
                        >
                          {bets.map((item, index) => {
                            const itemIndex = selectedNumbers.findIndex(
                              (n) => n === item
                            );
                            return (
                              <div
                                key={`${type}-${index}`}
                                className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-md border border-blue-100 transition-colors"
                                suppressHydrationWarning={true}
                              >
                                <div
                                  className="flex items-center"
                                  suppressHydrationWarning={true}
                                >
                                  {/* ตัวเลขที่เลือก */}
                                  {item.type.includes("สูง/ต่ำ") ||
                                  item.type.includes("คู่/คี่") ? (
                                    <span className="px-2 h-8 rounded-md text-white flex items-center justify-center text-sm font-bold shadow-sm bg-gradient-to-b from-blue-500 to-blue-600 mr-2">
                                      {item.number}
                                    </span>
                                  ) : (
                                    <div
                                      className="flex space-x-1 mr-2"
                                      suppressHydrationWarning={true}
                                    >
                                      {item.number &&
                                      typeof item.number === "string" ? (
                                        item.number
                                          .split("")
                                          .map((digit, i) => (
                                            <span
                                              key={i}
                                              className={cn(
                                                "w-7 h-7 rounded-md text-white flex items-center justify-center text-sm font-bold shadow-sm",
                                                {
                                                  "bg-gradient-to-b from-green-500 to-green-600":
                                                    item.type.includes("top"),
                                                  "bg-gradient-to-b from-red-500 to-red-600":
                                                    item.type.includes("under"),
                                                  "bg-gradient-to-b from-amber-500 to-amber-600":
                                                    item.type === "3-digit-tod",
                                                  "bg-gradient-to-b from-blue-500 to-blue-600":
                                                    !item.type.includes(
                                                      "top"
                                                    ) &&
                                                    !item.type.includes(
                                                      "under"
                                                    ) &&
                                                    item.type !== "3-digit-tod",
                                                }
                                              )}
                                            >
                                              {digit}
                                            </span>
                                          ))
                                      ) : (
                                        <span className="px-2 h-8 rounded-md text-white flex items-center justify-center text-sm font-bold shadow-sm bg-gradient-to-b from-gray-400 to-gray-500">
                                          ERR
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  <span className="text-xs sm:text-sm text-gray-500 mr-2">
                                    {typeof item.label === "object" &&
                                    item.label !== null &&
                                    "th" in item.label
                                      ? (
                                          item.label as {
                                            th?: string;
                                            en?: string;
                                          }
                                        ).th ||
                                        (
                                          item.label as {
                                            th?: string;
                                            en?: string;
                                          }
                                        ).en ||
                                        String(item.label)
                                      : String(item.label || "")}
                                  </span>
                                  <span className="text-xs text-green-600 font-medium">
                                    → ฿{item.potentialWinning.toLocaleString()}
                                  </span>
                                </div>

                                {/* ตั้งราคา - ปรับขนาดให้กะทัดรัด */}
                                <div
                                  className="flex items-center"
                                  suppressHydrationWarning={true}
                                >
                                  <div
                                    className="flex items-center"
                                    suppressHydrationWarning={true}
                                  >
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-7 w-7 rounded-full border-blue-300 text-blue-700"
                                      onClick={() =>
                                        updateBetAmount(
                                          itemIndex,
                                          Math.max(5, item.amount - 5)
                                        )
                                      }
                                    >
                                      <Minus className="h-3 w-3" />
                                    </Button>
                                    <input
                                      type="number"
                                      value={item.amount.toString()}
                                      onChange={(e) =>
                                        updateBetAmount(
                                          itemIndex,
                                          Number(e.target.value)
                                        )
                                      }
                                      className="w-14 text-center text-sm text-blue-600 font-medium bg-transparent border-b border-blue-200 focus:outline-none focus:border-blue-500 px-1 mx-1"
                                      min="5"
                                      step="5"
                                      aria-label="ตั้งราคา"
                                      title="ตั้งราคา"
                                    />
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      className="h-7 w-7 rounded-full border-blue-300 text-blue-700"
                                      onClick={() =>
                                        updateBetAmount(
                                          itemIndex,
                                          item.amount + 5
                                        )
                                      }
                                    >
                                      <Plus className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  className="flex justify-between items-center pt-4 border-t mt-4"
                  suppressHydrationWarning={true}
                >
                  <div>
                    <p className="text-sm text-gray-500">
                      ยอดรวมทั้งหมด:{" "}
                      <span className="font-medium text-blue-600">
                        ฿{totalAmount.toLocaleString()}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      รางวัลที่อาจได้:{" "}
                      <span className="font-medium text-green-600">
                        ฿{potentialWinnings.toLocaleString()}
                      </span>
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      className="text-gray-600 border-gray-300 hover:bg-gray-50"
                      onClick={() => setShowGlobalPriceInput(false)}
                    >
                      ยกเลิก
                    </Button>
                    <Button
                      className="bg-blue-600 text-white hover:bg-blue-700"
                      onClick={() => {
                        setShowGlobalPriceInput(false);
                      }}
                      disabled={isSubmitting || selectedNumbers.length === 0}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          กำลังดำเนินการ...
                        </>
                      ) : (
                        "ยืนยัน"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ปุ่มบันทึกและโหลดรายการแทง */}
          <div className="flex justify-between items-center mb-2 md:mb-4">
            <Button
              variant="outline"
              size="sm"
              className="text-xs md:text-sm text-green-600 border-green-200 hover:bg-green-50 flex items-center px-1.5 py-1 h-auto md:h-9 md:px-3 md:py-2"
              onClick={saveBetList}
              disabled={selectedNumbers.length === 0}
            >
              <Save className="h-3 w-3 md:h-4 md:w-4 mr-0.5 md:mr-1" />
              บันทึก
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-xs md:text-sm text-blue-600 border-blue-200 hover:bg-blue-50 flex items-center px-1.5 py-1 h-auto md:h-9 md:px-3 md:py-2"
              onClick={() => setShowSavedLists(true)}
              disabled={savedBetLists.length === 0}
            >
              <List className="h-3 w-3 md:h-4 md:w-4 mr-0.5 md:mr-1" />
              โหลด
            </Button>
          </div>

          {selectedNumbers.length === 0 ? (
            <div className="text-center py-6 md:py-10 border-2 border-dashed border-blue-200 rounded-lg bg-blue-50">
              <div className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-2 md:mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-blue-400" />
              </div>
              <h3 className="text-base md:text-lg font-medium text-blue-800 mb-1 md:mb-2">
                ยังไม่มีรายการแทง
              </h3>
              <p className="text-blue-600 text-xs md:text-sm">
                เลือกตัวเลขที่ต้องการแทงจากด้านขวา
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-[calc(100vh-350px)] md:max-h-[calc(100vh-400px)] overflow-y-auto pr-1 md:pr-2 space-y-2 md:space-y-4">
                {/* แสดงรายการแทงแยกตาม type */}
                {Object.entries(groupedBets).map(([type, bets]) => {
                  // ดึงชื่อ label โดยตัดจาก bets[0].label
                  const title = bets[0].label.split(" - ")[0];
                  return (
                    <div key={type} className="mb-3 md:mb-4">
                      <div className="mb-1.5 md:mb-2 bg-blue-50 rounded-lg shadow-sm border border-blue-200 overflow-hidden relative">
                        {/* Accent line on the left */}
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>

                        {/* บรรทัดแรก: ชื่อประเภท และปุ่มลบ */}
                        <div className="flex justify-between items-center p-2 border-b border-blue-100">
                          <div className="flex items-center ml-1">
                            <span className="text-blue-800 text-sm font-medium">
                              {title}
                            </span>
                          </div>

                          <div className="rounded-full bg-blue-500 px-2 py-0.5 flex items-center justify-center">
                            <span className="text-white text-xs font-semibold">
                              x{bets[0].rate}
                            </span>
                          </div>
                        </div>

                        {/* ส่วนแสดงอัตราจ่ายถูกลบออกตามคำขอ */}
                      </div>
                      <div className="space-y-1 md:space-y-1.5">
                        {bets.map((item, index) => {
                          const itemIndex = selectedNumbers.findIndex(
                            (n) => n === item
                          );
                          return (
                            <div
                              key={`${type}-${index}`}
                              className="flex items-center justify-between p-1 md:p-2 hover:bg-blue-50 rounded-md border-l-4 border border-l-blue-400 border-blue-100"
                            >
                              <div className="flex items-center">
                                {/* ตัวเลขที่เลือก */}
                                {item.type.includes("สูง/ต่ำ") ||
                                item.type.includes("คู่/คี่") ? (
                                  <span className="px-2 h-6 md:h-8 rounded-md text-white flex items-center justify-center text-xs md:text-base font-bold shadow-sm bg-gradient-to-b from-blue-500 to-blue-600">
                                    {item.number}
                                  </span>
                                ) : (
                                  <div className="flex space-x-0.5 md:space-x-1">
                                    {item.number &&
                                    typeof item.number === "string" ? (
                                      item.number.split("").map((digit, i) => (
                                        <span
                                          key={i}
                                          className={cn(
                                            "w-5 h-5 md:w-7 md:h-7 rounded-md text-white flex items-center justify-center text-xs md:text-base font-bold shadow-sm",
                                            {
                                              "bg-gradient-to-b from-green-500 to-green-600":
                                                item.type.includes("top"), // บน = เขียว
                                              "bg-gradient-to-b from-red-500 to-red-600":
                                                item.type.includes("under"), // ล่าง = แดง
                                              "bg-gradient-to-b from-amber-500 to-amber-600":
                                                item.type === "3-digit-tod",
                                              "bg-gradient-to-b from-blue-500 to-blue-600":
                                                !item.type.includes("top") &&
                                                !item.type.includes("under") &&
                                                item.type !== "3-digit-tod",
                                            }
                                          )}
                                        >
                                          {digit}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="px-2 h-6 md:h-8 rounded-md text-white flex items-center justify-center text-xs md:text-base font-bold shadow-sm bg-gradient-to-b from-gray-400 to-gray-500">
                                        ERR
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center space-x-1 md:space-x-2">
                                {/* ส่วนแสดงราคาและเงินรางวัลถูกลบออกตามคำขอ */}

                                {/* ปุ่มลบ */}
                                <button
                                  className="text-white bg-gray-400 hover:bg-gray-500 p-0.5 md:p-1 h-5 w-5 md:h-6 md:w-6 rounded-full flex items-center justify-center"
                                  onClick={() =>
                                    removeSelectedNumber(itemIndex)
                                  }
                                  aria-label="ลบ"
                                  title="ลบ"
                                >
                                  <Trash2 className="h-2.5 w-2.5 md:h-3.5 md:w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* สรุปยอดเงิน */}
              <div className="mt-2 md:mt-4 space-y-1 md:space-y-2">
                {/* ปุ่มใส่ราคาทั้งหมด */}
                <Button
                  variant="default"
                  className="w-full mb-1 md:mb-2 py-1.5 md:py-2 flex items-center justify-center space-x-1 md:space-x-2 bg-blue-500 text-white border-blue-600 hover:bg-blue-600 text-xs md:text-sm h-auto"
                  onClick={() => setShowGlobalPriceInput(true)}
                  disabled={selectedNumbers.length === 0}
                >
                  <Pencil className="h-3 w-3 md:h-4 md:w-4" />
                  <span>ใส่ราคาทั้งหมด</span>
                </Button>

                <div className="flex justify-between items-center p-2 md:p-3 bg-blue-50 rounded-md border border-blue-200">
                  <span className="text-blue-800 font-medium text-xs md:text-base">
                    ยอดรวมทั้งหมด
                  </span>
                  <span className="text-base md:text-xl font-bold text-blue-600">
                    ฿{totalAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center p-2 md:p-3 bg-green-50 rounded-md border border-green-200">
                  <span className="text-green-800 font-medium text-xs md:text-base">
                    รางวัลที่อาจได้
                  </span>
                  <span className="text-base md:text-xl font-bold text-green-600">
                    ฿{potentialWinnings.toLocaleString()}
                  </span>
                </div>

                {/* ปุ่มยืนยันการแทง */}
                {showSuccess ? (
                  <div className="w-full h-10 md:h-12 mt-2 md:mt-4 bg-green-600 text-white font-bold text-base md:text-lg shadow-md border border-green-400 rounded-md flex items-center justify-center">
                    <Check className="h-4 w-4 md:h-5 md:w-5 mr-1 md:mr-2" />
                    ยืนยันการแทงสำเร็จ
                  </div>
                ) : (
                  <>
                    {/* ปุ่มยืนยันการแทง */}
                    <Button
                      className="w-full h-10 md:h-12 mt-2 md:mt-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold text-base md:text-lg shadow-md border border-blue-400"
                      onClick={handlePlaceBet}
                      disabled={selectedNumbers.length === 0 || isPlacingBet}
                    >
                      {isPlacingBet ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          กำลังดำเนินการ...
                        </>
                      ) : (
                        "ยืนยันการแทง"
                      )}
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* ส่วนขวา - ป้อนตัวเลข (สำหรับ PC ใช้ 7 คอลัมน์, สำหรับมือถือใช้ 3 คอลัมน์) */}
        <div className="col-span-3 md:col-span-7 bg-white p-2 md:p-4 rounded-xl shadow-lg border border-blue-200">
          {showPriceInput ? (
            <div className="space-y-3 md:space-y-6">
              <div className="text-center">
                <h2 className="text-lg md:text-xl font-bold text-blue-800 mb-1 md:mb-2">
                  ใส่ราคา
                </h2>
                <div className="flex justify-center space-x-1 md:space-x-2 mb-2 md:mb-4">
                  {displayInput.map((digit, index) => (
                    <span
                      key={index}
                      className="w-9 h-9 md:w-12 md:h-12 rounded-md bg-gradient-to-b from-blue-500 to-blue-600 text-white flex items-center justify-center text-xl md:text-2xl font-bold shadow-md"
                    >
                      {digit}
                    </span>
                  ))}
                </div>
                <div className="text-xs md:text-sm text-blue-600 mb-1 md:mb-2">
                  เลือกจำนวนเงินที่ต้องการแทง
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[10, 20, 50, 100, 200, 500].map((price) => (
                  <Button
                    key={price}
                    variant="outline"
                    className={cn(
                      "h-12 text-lg font-medium border-blue-200",
                      betAmount === price
                        ? "bg-gradient-to-r from-blue-100 to-blue-200 border-blue-400 text-blue-800"
                        : "text-blue-700 hover:bg-blue-50"
                    )}
                    onClick={() => setBetAmount(price)}
                  >
                    ฿{price}
                  </Button>
                ))}
              </div>

              <div className="flex items-center justify-center space-x-4 mt-4">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 border-blue-200 text-blue-700"
                  onClick={() => setBetAmount(Math.max(10, betAmount - 10))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="text-center text-2xl font-bold text-blue-600 bg-blue-50 px-6 py-2 rounded-md border border-blue-200 min-w-[120px]">
                  ฿{betAmount}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 border-blue-200 text-blue-700"
                  onClick={() => setBetAmount(betAmount + 10)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <Button
                  variant="outline"
                  className="h-12 text-lg font-medium border-blue-200 text-blue-600 hover:bg-blue-50"
                  onClick={() => setShowPriceInput(false)}
                >
                  ยกเลิก
                </Button>
                <Button
                  className="h-12 text-lg font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md"
                  onClick={addSelectedNumber}
                >
                  ยืนยัน
                </Button>
              </div>
            </div>
          ) : inputMode === "set" || inputMode === "preset" ? (
            <NumberSetSelector
              onSelectInputMode={handleInputModeChange}
              onSelectDigitType={handleDigitTypeChange}
              onSelectNumberSet={handleNumberSetChange}
              onAddBet={handleAddBet}
              existingBets={selectedNumbers}
              betAmount={betAmount}
              initialDigitType={
                betCategory === "3-digit"
                  ? "3 ตัว"
                  : betCategory === "2-digit"
                  ? "2 ตัว"
                  : "วิ่ง"
              }
            />
          ) : (
            <>
              {/* ปุ่มเลือกโหมดการป้อน */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <button
                  className={cn(
                    "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 px-3 py-3 h-14 md:h-12 shadow-sm active:scale-95",
                    inputMode === "manual"
                      ? "font-bold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border border-blue-400"
                      : "font-medium bg-white border border-blue-200 text-blue-600 hover:bg-blue-50"
                  )}
                  onClick={() => setInputMode("manual")}
                >
                  <div className="flex flex-col md:flex-row items-center justify-center w-full">
                    <span className="bg-white/20 rounded-full p-1.5 mb-1 md:mb-0 md:mr-2">
                      <Zap
                        className={cn(
                          "h-4 w-4",
                          inputMode === "manual"
                            ? "text-white"
                            : "text-blue-500"
                        )}
                      />
                    </span>
                    <span>กดเลือกเอง</span>
                  </div>
                </button>
                <button
                  className={cn(
                    "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 px-3 py-3 h-14 md:h-12 shadow-sm active:scale-95",
                    ["set"].includes(inputMode)
                      ? "font-bold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border border-blue-400"
                      : "font-medium bg-white border border-blue-200 text-blue-600 hover:bg-blue-50"
                  )}
                  onClick={() => setInputMode("set")}
                >
                  <div className="flex flex-col md:flex-row items-center justify-center w-full">
                    <span className="bg-white/20 rounded-full p-1.5 mb-1 md:mb-0 md:mr-2">
                      <Grid3X3
                        className={cn(
                          "h-4 w-4",
                          ["set"].includes(inputMode)
                            ? "text-white"
                            : "text-blue-500"
                        )}
                      />
                    </span>
                    <span>ชุดตัวเลข</span>
                  </div>
                </button>
              </div>

              {/* ปุ่มเลือกประเภท */}
              <div className="grid grid-cols-3 md:grid-cols-3 gap-2 mb-4">
                {[
                  { id: "3-digit", label: "3 ตัว" },
                  { id: "2-digit", label: "2 ตัว" },
                  { id: "run", label: "วิ่ง" },
                ].map((category) => (
                  <Button
                    key={category.id}
                    variant={
                      betCategory === category.id ? "default" : "outline"
                    }
                    className={cn(
                      "px-3 py-2 h-12 text-sm md:text-base font-medium rounded-lg shadow-sm transition-all duration-200 active:scale-95",
                      betCategory === category.id
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 border-blue-400 text-white"
                        : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                    )}
                    onClick={() => changeBetCategory(category.id)}
                  >
                    {category.label}
                  </Button>
                ))}
              </div>

              {/* ปุ่มจับวิน - แสดงเฉพาะเมื่อเลือก 2 ตัว */}
              {betCategory === "2-digit" && (
                <div className="mb-4">
                  <Button
                    variant={showWinBetting ? "default" : "outline"}
                    className={cn(
                      "w-full h-12 text-sm md:text-base font-medium rounded-lg shadow-sm transition-all duration-200 active:scale-95",
                      showWinBetting
                        ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 border-green-400 text-white"
                        : "bg-white hover:bg-green-50 text-green-800 border-green-200"
                    )}
                    onClick={() => {
                      setShowWinBetting(!showWinBetting);
                      if (!showWinBetting) {
                        // Reset เมื่อเปิด
                        setSelectedWinNumbers([]);
                        setGeneratedWinNumbers([]);
                        setWinOptions({ flip: false, double: false });
                        setWin2TopAmount(0);
                        setWin2BottomAmount(0);
                        setWin3TopAmount(0);
                        setWin3TosAmount(0);
                      }
                    }}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Sparkles className="h-4 w-4" />
                      <span>จับวิน</span>
                    </div>
                  </Button>
                </div>
              )}

              {
                <>
                  {/* ปุ่มเลือกประเภทย่อย */}
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-6">
                    {/* แสดงฟังก์ชันพิเศษที่กำลังใช้งาน */}
                    {(betType === "front-run" ||
                      betType === "back-run" ||
                      betType === "19-door" ||
                      betType === "19-door-under" ||
                      betType === "19-door-both") && (
                      <>
                        <div className="col-span-full mb-3 p-2 bg-blue-50 rounded-lg border border-blue-200 shadow-sm">
                          <div className="flex items-center gap-1">
                            <Info className="h-3 w-3 text-blue-500" />
                            <p className="text-xs text-blue-700 font-medium">
                              กำลังใช้:{" "}
                              <span className="font-semibold">
                                {betType === "front-run"
                                  ? betCategory === "2-digit-under"
                                    ? "รูดหน้า (2 ตัวล่าง)"
                                    : betCategory === "2-digit-top-under"
                                    ? "รูดหน้า (2 ตัวบน/ล่าง)"
                                    : "รูดหน้า (2 ตัวบน)"
                                  : betType === "back-run"
                                  ? betCategory === "2-digit-under"
                                    ? "รูดหลัง (2 ตัวล่าง)"
                                    : betCategory === "2-digit-top-under"
                                    ? "รูดหลัง (2 ตัวบน/ล่าง)"
                                    : "รูดหลัง (2 ตัวบน)"
                                  : betType === "19-door"
                                  ? "19 ประตูบน"
                                  : betType === "19-door-under"
                                  ? "19 ประตูล่าง"
                                  : betType === "19-door-both"
                                  ? "19 ประตูบน/ล่าง"
                                  : getBetTypeLabel(betType)}
                              </span>
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                    {/* ซ่อนปุ่มพนันทั้งหมดเมื่ออยู่ในโหมดรูดหน้า/รูดหลัง */}
                    {![
                      "front-run",
                      "back-run",
                      "19-door",
                      "19-door-under",
                      "19-door-both",
                    ].includes(betType) &&
                      betCategory === "2-digit" && (
                        <>
                          {/* 1. 2 ตัวบน */}
                          <Button
                            variant={
                              betType === "2-digit-top" ? "default" : "outline"
                            }
                            className={cn(
                              "inline-flex flex-col items-center rounded-lg text-xs font-medium h-auto min-h-[2.5rem] justify-center px-1.5 py-1 shadow-sm transition-all duration-200 active:scale-95",
                              betType === "2-digit-top"
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                                : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                            )}
                            onClick={() => changeBetType("2-digit-top")}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-center whitespace-normal">
                                2 ตัวบน
                              </span>
                            </div>
                          </Button>

                          {/* 2. 2 ตัวล่าง */}
                          <Button
                            variant={
                              betType === "2-digit-under"
                                ? "default"
                                : "outline"
                            }
                            className={cn(
                              "inline-flex flex-col items-center rounded-lg text-xs font-medium h-auto min-h-[2.5rem] justify-center px-1.5 py-1 shadow-sm transition-all duration-200 active:scale-95",
                              betType === "2-digit-under"
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                                : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                            )}
                            onClick={() => changeBetType("2-digit-under")}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-center whitespace-normal">
                                2 ตัวล่าง
                              </span>
                            </div>
                          </Button>

                          {/* 3. 2 ตัวบนกลับ */}
                          <Button
                            variant={
                              betType === "2-digit-top-reverse"
                                ? "default"
                                : "outline"
                            }
                            className={cn(
                              "inline-flex flex-col items-center rounded-lg text-xs font-medium h-auto min-h-[2.5rem] justify-center px-1.5 py-1 shadow-sm transition-all duration-200 active:scale-95",
                              betType === "2-digit-top-reverse"
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                                : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                            )}
                            onClick={() => changeBetType("2-digit-top-reverse")}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-center whitespace-normal">
                                2 ตัวบนกลับ
                              </span>
                            </div>
                          </Button>

                          {/* 4. 2 ตัวล่างกลับ */}
                          <Button
                            variant={
                              betType === "2-digit-under-reverse"
                                ? "default"
                                : "outline"
                            }
                            className={cn(
                              "inline-flex flex-col items-center rounded-lg text-xs font-medium h-auto min-h-[2.5rem] justify-center px-1.5 py-1 shadow-sm transition-all duration-200 active:scale-95",
                              betType === "2-digit-under-reverse"
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                                : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                            )}
                            onClick={() =>
                              changeBetType("2-digit-under-reverse")
                            }
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-center whitespace-normal">
                                2 ตัวล่างกลับ
                              </span>
                            </div>
                          </Button>

                          {/* 5. 2 ตัวบน/ล่าง */}
                          <Button
                            variant={
                              betType === "2-digit-top-under"
                                ? "default"
                                : "outline"
                            }
                            className={cn(
                              "inline-flex flex-col items-center rounded-lg text-xs font-medium h-auto min-h-[2.5rem] justify-center px-1.5 py-1 shadow-sm transition-all duration-200 active:scale-95",
                              betType === "2-digit-top-under"
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                                : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                            )}
                            onClick={() => changeBetType("2-digit-top-under")}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-center whitespace-normal">
                                2 ตัวบน/ล่าง
                              </span>
                            </div>
                          </Button>

                          {/* 6. 2 ตัว บลก. */}
                          <Button
                            variant={
                              betType === "2-digit-top-under-reverse"
                                ? "default"
                                : "outline"
                            }
                            className={cn(
                              "inline-flex flex-col items-center rounded-lg text-xs font-medium h-auto min-h-[2.5rem] justify-center px-1.5 py-1 shadow-sm transition-all duration-200 active:scale-95",
                              betType === "2-digit-top-under-reverse"
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                                : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                            )}
                            onClick={() =>
                              changeBetType("2-digit-top-under-reverse")
                            }
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-center whitespace-normal">
                                2 ตัว บลก.
                              </span>
                            </div>
                          </Button>
                        </>
                      )}

                    {betCategory === "3-digit" && (
                      <>
                        <Button
                          variant={
                            selected3DigitTypes.includes("3-digit-top")
                              ? "default"
                              : "outline"
                          }
                          className={cn(
                            "inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95",
                            selected3DigitTypes.includes("3-digit-top")
                              ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                              : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                          )}
                          onClick={() => toggle3DigitType("3-digit-top")}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-center whitespace-normal">
                              3 ตัวตรง
                            </span>
                          </div>
                        </Button>
                        <Button
                          variant={
                            selected3DigitTypes.includes("3-digit-tod")
                              ? "default"
                              : "outline"
                          }
                          className={cn(
                            "inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95",
                            selected3DigitTypes.includes("3-digit-tod")
                              ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                              : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                          )}
                          onClick={() => toggle3DigitType("3-digit-tod")}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-center whitespace-normal">
                              3 ตัวโต๊ด
                            </span>
                          </div>
                        </Button>
                        <Button
                          variant={
                            betType === "3-digit-reverse"
                              ? "default"
                              : "outline"
                          }
                          className={cn(
                            "inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95",
                            betType === "3-digit-reverse"
                              ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                              : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                          )}
                          onClick={() => changeBetType("3-digit-reverse")}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-center whitespace-normal">
                              6 กลับ
                            </span>
                          </div>
                        </Button>
                        <Button
                          variant={showWinBetting ? "default" : "outline"}
                          className={cn(
                            "inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95",
                            showWinBetting
                              ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white border-green-400"
                              : "bg-white hover:bg-green-50 text-green-800 border-green-200"
                          )}
                          onClick={() => {
                            setShowWinBetting(!showWinBetting);
                            if (!showWinBetting) {
                              // Reset เมื่อเปิด
                              setSelectedWinNumbers([]);
                              setGeneratedWinNumbers([]);
                              setWinOptions({ flip: false, double: false });
                              setWin2TopAmount(0);
                              setWin2BottomAmount(0);
                              setWin3TopAmount(0);
                              setWin3TosAmount(0);
                            }
                          }}
                        >
                          <div className="flex flex-col items-center">
                            <Sparkles className="h-4 w-4 mb-1" />
                            <span className="text-center whitespace-normal">
                              จับวิน
                            </span>
                          </div>
                        </Button>
                      </>
                    )}

                    {betCategory === "run" && (
                      <>
                        <Button
                          variant={
                            betType === "run-top" ? "default" : "outline"
                          }
                          className={cn(
                            "inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95",
                            betType === "run-top"
                              ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                              : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                          )}
                          onClick={() => changeBetType("run-top")}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-center whitespace-normal">
                              วิ่งบน
                            </span>
                          </div>
                        </Button>
                        <Button
                          variant={
                            betType === "run-under" ? "default" : "outline"
                          }
                          className={cn(
                            "inline-flex flex-col items-center rounded-lg text-sm font-medium h-auto min-h-[3rem] justify-center px-2 py-1.5 shadow-sm transition-all duration-200 active:scale-95",
                            betType === "run-under"
                              ? "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-blue-400"
                              : "bg-white hover:bg-blue-50 text-blue-800 border-blue-200"
                          )}
                          onClick={() => changeBetType("run-under")}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-center whitespace-normal">
                              วิ่งล่าง
                            </span>
                          </div>
                        </Button>
                      </>
                    )}
                  </div>

                  {/* ปุ่มตัวช่วยคีย์เลขแบบพับได้ */}
                  {![
                    "back-run",
                    "2-digit-top-reverse",
                    "2-digit-under-reverse",
                    "2-digit-top-under-reverse",
                    "run-top",
                    "run-under",
                  ].includes(betType) && (
                    <div className="flex justify-center mb-3">
                      <button
                        className="w-full sm:w-auto py-1.5 px-2 rounded-lg text-center font-medium bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md hover:from-blue-600 hover:to-blue-700 transition-all duration-200 flex items-center justify-center space-x-1 border border-blue-400 active:scale-95"
                        onClick={() =>
                          setShowPopularNumbers(!showPopularNumbers)
                        }
                      >
                        <Calculator className="h-3 w-3 text-white" />
                        <span className="text-xs">ตัวช่วยคีย์เลข</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="10"
                          height="10"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={`transition-transform ${
                            showPopularNumbers ? "rotate-180" : ""
                          } text-white`}
                        >
                          <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                      </button>
                    </div>
                  )}

                  {/* ชุดตัวช่วยคีย์เลข (แสดงเฉพาะเมื่อกดปุ่มตัวช่วยคีย์เลข) */}
                  {showPopularNumbers && (
                    <div className="mb-6 p-4 border border-blue-300 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 shadow-sm">
                      {/* แสดงฟังก์ชันที่กำลังใช้งานอยู่ */}
                      <div className="mb-3 p-2 bg-blue-100 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-800 font-medium">
                          กำลังใช้:{" "}
                          <span className="font-bold">
                            {betType === "2-digit-under"
                              ? "2 ตัวล่าง"
                              : getBetTypeLabel(betType)}
                          </span>
                        </p>
                        <p className="text-xs text-blue-600">
                          เลือกฟังก์ชันตัวช่วยด้านล่างเพื่อสร้างเลขชุด
                        </p>
                      </div>

                      {/* แสดงปุ่มตัวช่วยสำหรับ 2 ตัว */}
                      {betCategory === "2-digit" && (
                        <div className="grid grid-cols-2 gap-3">
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("รูดหน้า")}
                          >
                            รูดหน้า
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("รูดหลัง")}
                          >
                            รูดหลัง
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("2ตัวเบิ้ล")}
                          >
                            2 ตัวเบิ้ล
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("19ประตู")}
                          >
                            19 ประตู
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("2ตัวคู่")}
                          >
                            2 ตัวคู่
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("2ตัวคี่")}
                          >
                            2 ตัวคี่
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("2ตัวสูง")}
                          >
                            2 ตัวสูง
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("2ตัวต่ำ")}
                          >
                            2 ตัวต่ำ
                          </Button>
                        </div>
                      )}

                      {/* แสดงปุ่มตัวช่วยสำหรับ 3 ตัว */}
                      {betCategory === "3-digit" && (
                        <div className="grid grid-cols-2 gap-3">
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() =>
                              handleNumberSetChange("เลขเบิ้ลหน้า")
                            }
                          >
                            เลขเบิ้ลหน้า
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() =>
                              handleNumberSetChange("เลขเบิ้ลหลัง")
                            }
                          >
                            เลขเบิ้ลหลัง
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("เลขหาม")}
                          >
                            เลขหาม
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm"
                            onClick={() => handleNumberSetChange("เลขประหาร")}
                          >
                            เลขประหาร
                          </Button>
                          <Button
                            variant="outline"
                            className="bg-white text-blue-700 border-blue-200 hover:bg-blue-100 font-medium h-14 md:h-12 active:scale-95 transition-transform shadow-sm col-span-2"
                            onClick={() => handleNumberSetChange("เลขตอง")}
                          >
                            เลขตอง
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* UI สำหรับจับวิน */}
                  {showWinBetting && (
                    <div className="mb-6 p-4 border border-green-300 rounded-lg bg-gradient-to-br from-green-50 to-green-100 shadow-sm">
                      <div className="mb-3 p-2 bg-green-100 rounded-lg border border-green-200">
                        <p className="text-sm text-green-800 font-medium">
                          จับวิน {betCategory === "2-digit" ? "2 ตัว" : "3 ตัว"}
                        </p>
                        <p className="text-xs text-green-600">
                          เลือกเลขที่ต้องการจับวิน แล้วกดปุ่มเลขด้านล่าง
                        </p>
                      </div>

                      {/* แสดงเลขที่เลือก */}
                      {selectedWinNumbers.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs text-green-700 font-medium mb-2">
                            เลขที่เลือก (
                            {
                              selectedWinNumbers.filter((n) => n.selected)
                                .length
                            }{" "}
                            ตัว):
                          </p>
                          <div className="grid grid-cols-10 gap-1">
                            {selectedWinNumbers.map((number, index) => (
                              <button
                                key={index}
                                onClick={() => toggleWinNumber(index)}
                                className={cn(
                                  "px-2 py-1 rounded text-center text-sm font-medium transition-colors",
                                  number.selected
                                    ? "bg-green-600 text-white"
                                    : "bg-gray-300 text-gray-600"
                                )}
                              >
                                {number.value}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ปุ่มเลข 0-9 */}
                      <div className="grid grid-cols-5 gap-2 mb-3">
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                          const isSelected = selectedWinNumbers.some(
                            (n) => n.value === num.toString()
                          );
                          const isDisabled =
                            selectedWinNumbers.length >= MAX_WIN_NUMBERS &&
                            !isSelected;
                          return (
                            <Button
                              key={num}
                              variant={isSelected ? "default" : "outline"}
                              disabled={isDisabled}
                              className={cn(
                                "h-10 text-lg font-bold border transition-colors",
                                isSelected
                                  ? "bg-green-600 text-white border-green-600 hover:bg-green-700"
                                  : isDisabled
                                  ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                  : "text-blue-800 border-blue-200 hover:bg-blue-50"
                              )}
                              onClick={() =>
                                addWinNumberToSelection(num.toString())
                              }
                            >
                              {num}
                            </Button>
                          );
                        })}
                      </div>
                      {/* แสดงข้อความเตือนเมื่อเลือกครบ */}
                      {selectedWinNumbers.length >= MAX_WIN_NUMBERS && (
                        <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                          <p className="text-xs text-yellow-700 text-center">
                            ⚠️ เลือกเลขครบ {MAX_WIN_NUMBERS} ตัวแล้ว
                          </p>
                        </div>
                      )}

                      {/* Options */}
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={winOptions.flip}
                            onChange={(e) =>
                              setWinOptions({
                                ...winOptions,
                                flip: e.target.checked,
                              })
                            }
                            className="mr-2"
                          />
                          <span className="text-sm font-medium text-green-800">
                            เลขกลับ
                          </span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={winOptions.double}
                            onChange={(e) =>
                              setWinOptions({
                                ...winOptions,
                                double: e.target.checked,
                              })
                            }
                            className="mr-2"
                          />
                          <span className="text-sm font-medium text-green-800">
                            ใส่เลขเบิล/ตอง
                          </span>
                        </label>
                      </div>

                      {/* Input สำหรับราคา */}
                      {betCategory === "2-digit" ? (
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          <div>
                            <Label className="text-xs text-green-700 font-medium">
                              ราคา บน
                            </Label>
                            <Input
                              type="number"
                              value={win2TopAmount || ""}
                              onChange={(e) =>
                                setWin2TopAmount(Number(e.target.value) || 0)
                              }
                              className="mt-1"
                              placeholder="จำนวน"
                              min="0"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-green-700 font-medium">
                              ล่าง
                            </Label>
                            <Input
                              type="number"
                              value={win2BottomAmount || ""}
                              onChange={(e) =>
                                setWin2BottomAmount(Number(e.target.value) || 0)
                              }
                              className="mt-1"
                              placeholder="จำนวน"
                              min="0"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          <div>
                            <Label className="text-xs text-green-700 font-medium">
                              ราคา บน
                            </Label>
                            <Input
                              type="number"
                              value={win3TopAmount || ""}
                              onChange={(e) =>
                                setWin3TopAmount(Number(e.target.value) || 0)
                              }
                              className="mt-1"
                              placeholder="จำนวน"
                              min="0"
                            />
                          </div>
                          <div>
                            <Label className="text-xs text-green-700 font-medium">
                              โต๊ด
                            </Label>
                            <Input
                              type="number"
                              value={win3TosAmount || ""}
                              onChange={(e) =>
                                setWin3TosAmount(Number(e.target.value) || 0)
                              }
                              className="mt-1"
                              placeholder="จำนวน"
                              min="0"
                            />
                          </div>
                        </div>
                      )}

                      {/* Preview เลขที่สร้างได้ */}
                      {generatedWinNumbers.length > 0 && (
                        <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                          <h4 className="font-bold text-yellow-800 mb-2 text-sm">
                            เลขที่จะได้จากการจับวิน (
                            {generatedWinNumbers.length} ตัว):
                          </h4>
                          <div className="text-xs text-yellow-700 break-words">
                            {generatedWinNumbers.join(", ")}
                          </div>
                        </div>
                      )}

                      {/* ปุ่มจับเลขวิน */}
                      <Button
                        className="w-full bg-green-600 text-white hover:bg-green-700"
                        onClick={
                          betCategory === "2-digit"
                            ? addWin2ToBill
                            : addWin3ToBill
                        }
                      >
                        จับเลขวิน
                      </Button>
                    </div>
                  )}

                  {/* ช่องแสดงตัวเลขที่ป้อน */}
                  <Card className="mb-4 md:mb-6 border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100">
                    <CardContent className="p-2 md:p-4 flex justify-center items-center">
                      <div className="flex space-x-1 md:space-x-2">
                        {Array.from(
                          { length: getMaxDigits() },
                          (_, index) => displayInput[index] ?? ""
                        ).map((digit, index) => (
                          <div
                            key={index}
                            className="w-11 h-11 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full border-2 border-blue-300 flex items-center justify-center text-lg sm:text-xl md:text-2xl font-bold bg-white shadow-md"
                          >
                            {digit || <span className="text-blue-300">0</span>}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* ปุ่มตัวเลข */}
                  <div className="grid grid-cols-3 md:grid-cols-3 gap-3 mb-6">
                    {/* แถวที่ 1-3 */}
                    <div className="col-span-3 grid grid-cols-3 gap-3">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <Button
                          key={num}
                          variant="outline"
                          className="h-16 sm:h-14 text-2xl sm:text-xl font-bold text-blue-800 border-blue-200 hover:bg-blue-50 shadow-sm rounded-xl active:scale-95 transition-all"
                          onClick={() => addDigit(num.toString())}
                        >
                          {num}
                        </Button>
                      ))}
                    </div>

                    {/* แถวที่ 4 */}
                    <Button
                      variant="outline"
                      className="h-16 sm:h-14 text-lg font-medium text-red-600 border-red-200 bg-red-50 hover:bg-red-100 shadow-sm rounded-xl active:scale-95 transition-all"
                      onClick={removeLastDigit}
                    >
                      <ArrowLeft className="h-5 w-5 mr-1 inline-block" />
                      ลบ
                    </Button>
                    <Button
                      variant="outline"
                      className="h-16 sm:h-14 text-2xl sm:text-xl font-bold text-blue-800 border-blue-200 hover:bg-blue-50 shadow-sm rounded-xl active:scale-95 transition-all"
                      onClick={() => addDigit("0")}
                    >
                      0
                    </Button>
                    <Button
                      variant="outline"
                      className="h-16 sm:h-14 text-xl font-bold text-red-600 border-red-200 bg-red-50 hover:bg-red-100 shadow-sm rounded-xl active:scale-95 transition-all"
                      onClick={clearInput}
                    >
                      <X className="h-6 w-6" />
                    </Button>
                  </div>

                  {/* ปุ่มด้านล่างถูกลบออกตามคำขอของผู้ใช้ */}
                </>
              }
            </>
          )}
          {/* This is the end of the input section column. */}
        </div>
      </div>

      {/* Modal บันทึกรายการแทง */}
      {showSaveDialog && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          suppressHydrationWarning={true}
        >
          <div
            className="bg-white rounded-lg p-6 w-full max-w-md"
            suppressHydrationWarning={true}
          >
            <h2 className="text-xl font-bold text-blue-800 mb-4">
              บันทึกรายการแทง
            </h2>
            <div className="mb-4">
              <label
                htmlFor="betListName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                ชื่อรายการแทง
              </label>
              <input
                type="text"
                id="betListName"
                value={saveBetName}
                onChange={(e) => setSaveBetName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="เช่น รายการแทงประจำ, เลขเด็ดงวดนี้"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50"
                onClick={() => setShowSaveDialog(false)}
              >
                ยกเลิก
              </Button>
              <Button
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                onClick={confirmSaveBetList}
              >
                บันทึก
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal แสดงรายการแทงที่บันทึกไว้ */}
      {showSavedLists && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          suppressHydrationWarning={true}
        >
          <div
            className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-auto"
            suppressHydrationWarning={true}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-blue-800">
                รายการแทงที่บันทึกไว้
              </h2>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowSavedLists(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {savedBetLists.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
                <FileText className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                <p className="text-gray-500">ยังไม่มีรายการแทงที่บันทึกไว้</p>
              </div>
            ) : (
              <div className="space-y-4">
                {savedBetLists.map((list) => (
                  <div
                    key={list.id}
                    className="border border-blue-200 rounded-lg p-4 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-bold text-blue-800">{list.name}</h3>
                      <span className="text-sm text-gray-500">{list.date}</span>
                    </div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">
                          {list.items.length} รายการ
                        </span>{" "}
                        • ยอดรวม{" "}
                        <span className="font-medium text-blue-600">
                          ฿{list.totalAmount.toLocaleString()}
                        </span>
                      </div>
                      <span className="text-sm text-green-600">
                        รางวัลที่อาจได้รับ ฿
                        {list.potentialWinnings.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-end space-x-2 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => deleteSavedBetList(list.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        ลบ
                      </Button>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                        onClick={() => loadSavedBetList(list)}
                      >
                        โหลด
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dialog แสดงการแทงหวยสำเร็จ */}
      <Dialog
        open={showBettingSuccessDialog}
        onOpenChange={setShowBettingSuccessDialog}
      >
        <DialogContent className="sm:max-w-md" suppressHydrationWarning={true}>
          <DialogHeader>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <DialogTitle className="text-center text-xl font-semibold text-gray-800">
              แทงหวยสำเร็จ
            </DialogTitle>
            <DialogDescription className="text-center">
              ระบบได้บันทึกรายการแทงหวยของคุณเรียบร้อยแล้ว
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">หมายเลขสลาก:</span>
              <span className="font-mono font-medium text-blue-600">
                {betSuccessData.betId}
              </span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">จำนวนรายการ:</span>
              <span className="font-medium">{betSuccessData.items} รายการ</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">ยอดเงินรวม:</span>
              <span className="font-semibold text-red-600">
                ฿{betSuccessData.totalAmount.toLocaleString("th-TH")}
              </span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">เงินรางวัลที่อาจได้รับ:</span>
              <span className="font-semibold text-green-600">
                ฿{betSuccessData.potentialWinnings.toLocaleString("th-TH")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">เวลาที่แทง:</span>
              <span className="font-medium">{betSuccessData.date}</span>
            </div>
          </div>

          <DialogFooter className="flex justify-between mt-4 gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleAfterBetSuccess}
            >
              แทงหวยต่อไป
            </Button>
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                setShowBettingSuccessDialog(false);
                // นำทางไปยังหน้าสลากของฉัน
                router.push("/lottery-tickets");
              }}
            >
              ดูสลากของฉัน
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog แจ้งเตือนหมดเวลา */}
      <Dialog open={showTimeUpDialog} onOpenChange={setShowTimeUpDialog}>
        <DialogContent className="sm:max-w-md" suppressHydrationWarning={true}>
          <DialogHeader>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 mb-4">
              <Clock className="h-10 w-10 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl font-semibold text-gray-800">
              หมดเวลาการแทงหวย
            </DialogTitle>
            <DialogDescription className="text-center">
              เวลาการแทงหวยสำหรับงวดนี้ได้สิ้นสุดลงแล้ว กรุณารอหวยงวดถัดไป
            </DialogDescription>
          </DialogHeader>

          <div className="text-center p-4">
            <p className="text-gray-600 mb-4">
              ขออภัย เวลาการแทงหวยได้หมดลงแล้ว
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-yellow-800 text-sm">
                💡 ข้อแนะนำ: กรุณาตรวจสอบเวลาการแทงหวยในงวดถัดไป
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700"
              onClick={handleTimeUpDialogClose}
            >
              กลับไปหน้าแรก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
