"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  Calendar,
  Hash,
  Users,
  Timer,
  Sparkles,
  ArrowRight,
  Trophy,
  BarChart2,
  Star,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ResultNumberBall } from "@/components/lottery/result-number-ball";
import { useYeekeeSessionKeepAlive } from "@/hooks/useSessionKeepAlive";

// Interfaces
interface YeekeeResult {
  top3?: string;
  bottom2?: string;
}

interface YeekeeRound {
  id: number;
  roundNumber: number;
  startTime: string;
  endTime: string;
  status: "open" | "drawing" | "completed" | "upcoming";
  participants: number;
  result: YeekeeResult | null;
  timeLeftDisplay?: string;
  progress?: number;
}

// Constants
const YEKKEE_DRAWING_DURATION_MS = 1 * 60 * 1000;
const YEKKEE_ROUND_DURATION_MS = 15 * 60 * 1000;
const TOTAL_YEKKEE_ROUNDS = 88;

// Helper function to format time
const pad = (n: number) => n.toString().padStart(2, "0");
const formatTime = (date: Date) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`;

// Main Component
export default function LotteryYeekeePage() {
  const searchParams = useSearchParams();
  const initialRoundIdParam = searchParams?.get("round");

  const [currentTime, setCurrentTime] = useState(new Date());
  const [yeekeeRounds, setYeekeeRounds] = useState<YeekeeRound[]>([]);
  const [activeTab, setActiveTab] = useState("allRounds");
  const [isMounted, setIsMounted] = useState(false);

  // เปิดใช้งาน session keep alive สำหรับหน้า yeekee
  const { performRefresh: refreshYeekeeSession } = useYeekeeSessionKeepAlive();

  useEffect(() => {
    setIsMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const generateRounds = () => {
      const rounds: YeekeeRound[] = [];
      const todayAnchor = new Date(currentTime);
      todayAnchor.setHours(6, 0, 0, 0); // Start at 06:00 AM

      for (let i = 0; i < TOTAL_YEKKEE_ROUNDS; i++) {
        const roundNumber = i + 1;

        const roundStartTimeMs =
          todayAnchor.getTime() + i * YEKKEE_ROUND_DURATION_MS;
        const bettingEndTimeMs = roundStartTimeMs + YEKKEE_ROUND_DURATION_MS;
        const drawingEndTimeMs = bettingEndTimeMs + YEKKEE_DRAWING_DURATION_MS;

        let status: YeekeeRound["status"] = "upcoming";
        let timeLeftDisplay: string | undefined = undefined;
        let progress: number | undefined = undefined;

        const existingRound =
          yeekeeRounds.length > 0
            ? yeekeeRounds.find((r) => r.id === roundNumber)
            : undefined;
        let result: YeekeeResult | null = existingRound?.result || null;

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
            existingRound?.participants || Math.floor(Math.random() * 200) + 50,
          result,
          timeLeftDisplay,
          progress,
        });
      }
      setYeekeeRounds(rounds);
    };
    generateRounds();
  }, [currentTime, isMounted]);

  const currentRound = useMemo(
    () =>
      yeekeeRounds.find((r) => r.status === "drawing") ||
      yeekeeRounds.find((r) => r.status === "open") ||
      yeekeeRounds.find((r) => r.status === "upcoming"),
    [yeekeeRounds]
  );

  const latestResults = useMemo(
    () =>
      yeekeeRounds
        .filter((r) => r.status === "completed")
        .slice(-10)
        .reverse(),
    [yeekeeRounds]
  );

  const hotNumbers = useMemo(() => {
    const numberCounts: { [key: string]: number } = {};
    latestResults.forEach((r) => {
      if (r.result?.top3) {
        r.result.top3.split("").forEach((digit) => {
          numberCounts[digit] = (numberCounts[digit] || 0) + 1;
        });
      }
      if (r.result?.bottom2) {
        r.result.bottom2.split("").forEach((digit) => {
          numberCounts[digit] = (numberCounts[digit] || 0) + 1;
        });
      }
    });
    return Object.entries(numberCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([number, count]) => ({ number, count }));
  }, [latestResults]);

  if (!isMounted) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-500 mx-auto"></div>
          <h2 className="text-2xl font-semibold mt-4 text-gray-700 dark:text-gray-300">
            กำลังโหลดข้อมูลหวยยี่กี...
          </h2>
          <p className="text-gray-500 dark:text-gray-400">กรุณารอสักครู่</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-purple-50 via-fuchsia-50 to-white dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900 min-h-screen">
      <div className="container mx-auto py-6 px-4">
        {/* Header */}
        <header className="mb-6 text-center relative overflow-hidden py-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-700 shadow-2xl shadow-purple-500/20">
          <div className="absolute inset-0 bg-grid-white/[0.1] bg-[size:20px_20px] opacity-30 animate-pulse"></div>
          <div className="relative">
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl drop-shadow-lg">
              หวยจับยี่กี
            </h1>
            <p className="mt-3 max-w-md mx-auto text-base text-purple-100 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl drop-shadow-sm">
              ออกผลทุก 15 นาที! 88 รอบต่อวัน! ลุ้นรวยได้ทั้งวัน!
            </p>
          </div>
        </header>

        {/* Current Round Card */}
        {currentRound && <CurrentRoundCard round={currentRound} />}

        {/* Tabs */}
        <div className="mt-8 sticky top-0 z-20 bg-white/60 dark:bg-gray-900/60 backdrop-blur-md rounded-t-lg">
          <div className="flex justify-center border-b border-gray-200 dark:border-gray-700">
            <TabButton
              id="allRounds"
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              icon={<Trophy />}
            >
              ตารางผลยี่กี
            </TabButton>
            <TabButton
              id="stats"
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              icon={<BarChart2 />}
            >
              สถิติและเลขเด็ด
            </TabButton>
          </div>
        </div>

        <div className="mt-6">
          {activeTab === "allRounds" && <AllRoundsGrid rounds={yeekeeRounds} />}
          {activeTab === "stats" && (
            <StatsDashboard
              latestResults={latestResults}
              hotNumbers={hotNumbers}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// Sub-components
const CurrentRoundCard = ({ round }: { round: YeekeeRound }) => {
  const isDrawing = round.status === "drawing";
  const isOpen = round.status === "open";
  const isUpcoming = round.status === "upcoming";

  const cardClass = cn(
    "rounded-2xl overflow-hidden transition-all duration-500 transform hover:-translate-y-1 relative group",
    {
      "bg-gradient-to-br from-amber-100 to-yellow-200 dark:from-amber-900/50 dark:to-yellow-800/50 shadow-2xl shadow-yellow-500/20":
        isDrawing,
      "bg-gradient-to-br from-emerald-100 to-green-200 dark:from-emerald-900/50 dark:to-green-800/50 shadow-2xl shadow-green-500/30":
        isOpen,
      "bg-gradient-to-br from-gray-100 to-slate-200 dark:from-gray-800/50 dark:to-slate-700/50 shadow-lg shadow-slate-500/20":
        isUpcoming,
    }
  );

  const glowClass = cn(
    "absolute -top-1/2 -left-1/2 w-[200%] h-[200%] rounded-full animate-spin-slow opacity-25 blur-3xl",
    {
      "bg-yellow-400/70": isDrawing,
      "bg-green-400/60": isOpen,
      hidden: isUpcoming,
    }
  );

  const textColorClass = cn({
    "text-amber-800 dark:text-amber-100": isDrawing,
    "text-emerald-800 dark:text-emerald-100": isOpen,
    "text-gray-800 dark:text-gray-200": isUpcoming,
  });

  const buttonClass = cn(
    "w-full text-xl font-bold py-4 rounded-xl shadow-lg transition-transform transform group-hover:scale-[1.03]",
    {
      "bg-gradient-to-r from-amber-500 to-yellow-500 text-white shadow-yellow-500/40":
        isDrawing,
      "bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-green-500/40":
        isOpen,
      "bg-gradient-to-r from-gray-500 to-slate-500 text-white cursor-not-allowed":
        isUpcoming,
    }
  );

  return (
    <div className={cardClass}>
      <div className={glowClass}></div>
      <div className="relative p-6 space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <Badge
            variant="secondary"
            className={cn("text-base font-semibold border-2", {
              "bg-yellow-200/50 text-yellow-900 border-yellow-300/80 dark:bg-yellow-800/50 dark:text-yellow-100":
                isDrawing,
              "bg-green-200/50 text-green-900 border-green-300/80 dark:bg-green-800/50 dark:text-green-100":
                isOpen,
              "bg-gray-200/50 text-gray-900 border-gray-300/80 dark:bg-gray-700/50 dark:text-gray-100":
                isUpcoming,
            })}
          >
            {isOpen ? "รอบปัจจุบัน" : isDrawing ? "กำลังออกผล" : "รอบถัดไป"}
          </Badge>
          <div className={`font-bold text-2xl ${textColorClass}`}>
            <span className="opacity-70">รอบที่</span> #{round.roundNumber}
          </div>
        </div>

        <div className="grid md:grid-cols-5 gap-6 items-center">
          {/* Timer Section */}
          <div className="md:col-span-2 text-center">
            <p
              className={`text-lg uppercase tracking-widest ${textColorClass} mb-2`}
            >
              {isOpen && "เหลือเวลาปิดรับ"}
              {isDrawing && "กำลังออกผลใน"}
              {isUpcoming && "จะเปิดใน"}
            </p>
            <div className="inline-block mx-auto bg-white/40 dark:bg-black/20 rounded-2xl p-4 shadow-inner w-full">
              <div
                className={`text-7xl font-bold ${textColorClass} tracking-tighter tabular-nums drop-shadow-lg`}
              >
                {isOpen || isDrawing ? round.timeLeftDisplay : round.startTime}
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="md:col-span-3 space-y-4">
            <div className="bg-black/5 dark:bg-white/5 p-4 rounded-lg">
              <p className={`text-sm font-medium mb-2 ${textColorClass}`}>
                ความคืบหน้าการเดิมพัน
              </p>
              <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-2.5 overflow-hidden">
                <div
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-500",
                    {
                      "bg-gradient-to-r from-amber-400 to-yellow-400 animate-pulse":
                        isDrawing,
                      "bg-gradient-to-r from-emerald-400 to-green-400": isOpen,
                      "bg-gray-400": isUpcoming,
                    }
                  )}
                  style={{
                    width: `${isOpen ? round.progress : isDrawing ? 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-black/5 dark:bg-white/5 p-3 rounded-lg">
                <p
                  className={`text-sm font-medium ${textColorClass} opacity-80`}
                >
                  เวลา
                </p>
                <p className={`font-semibold text-base ${textColorClass}`}>
                  <Clock className="w-4 h-4 inline-block mr-1.5 opacity-70" />
                  {round.startTime} - {round.endTime}
                </p>
              </div>
              <div className="bg-black/5 dark:bg-white/5 p-3 rounded-lg">
                <p
                  className={`text-sm font-medium ${textColorClass} opacity-80`}
                >
                  ผู้เล่น
                </p>
                <p className={`font-semibold text-base ${textColorClass}`}>
                  <Users className="w-4 h-4 inline-block mr-1.5 opacity-70" />
                  {round.participants} คน
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Button */}
        <div className="pt-4">
          <Link
            href={`/lottery-betting?type=yeekee&round=${
              round.roundNumber
            }&lotteryName=${encodeURIComponent(
              `หวยยี่กี รอบที่ ${round.roundNumber}`
            )}`}
          >
            <Button className={buttonClass} disabled={isUpcoming}>
              <Sparkles className="w-6 h-6 mr-2 -ml-1 transition-transform group-hover:scale-125 group-hover:rotate-12" />
              {isOpen
                ? "แทงเลยรอบนี้!"
                : isDrawing
                ? "ดูผลรางวัล"
                : "เตรียมตัวแทงล่วงหน้า"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

const TabButton = ({
  id,
  activeTab,
  setActiveTab,
  children,
  icon,
}: {
  id: string;
  activeTab: string;
  setActiveTab: (id: string) => void;
  children: React.ReactNode;
  icon: React.ReactNode;
}) => {
  const isActive = activeTab === id;
  return (
    <button
      onClick={() => setActiveTab(id)}
      className={cn(
        "flex items-center justify-center px-6 py-3 text-sm sm:text-base font-medium transition-all duration-200 border-b-2 grow sm:grow-0",
        isActive
          ? "border-purple-600 text-purple-600 dark:border-purple-400 dark:text-purple-300"
          : "border-transparent text-gray-500 dark:text-gray-400 hover:text-purple-600 hover:border-purple-300 dark:hover:text-purple-300 dark:hover:border-purple-400"
      )}
    >
      <span className="mr-2">{icon}</span>
      {children}
    </button>
  );
};

const AllRoundsGrid = ({ rounds }: { rounds: YeekeeRound[] }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {rounds.map((round) => (
      <RoundCard key={round.id} round={round} />
    ))}
  </div>
);

const RoundCard = ({ round }: { round: YeekeeRound }) => {
  const statusConfig = {
    completed: {
      bg: "bg-white dark:bg-gray-800/50",
      border: "border-blue-500",
      text: "text-blue-800 dark:text-blue-300",
      iconBg: "bg-blue-500",
      button:
        "border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/50",
      buttonText: "ดูผล",
    },
    drawing: {
      bg: "bg-amber-50 dark:bg-amber-900/20",
      border: "border-amber-500",
      text: "text-amber-800 dark:text-amber-300",
      iconBg: "bg-amber-500",
      button:
        "border-amber-200 dark:border-amber-700 text-amber-600 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50",
      buttonText: "กำลังออกผล",
    },
    open: {
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      border: "border-emerald-500",
      text: "text-emerald-800 dark:text-emerald-300",
      iconBg: "bg-emerald-500",
      button:
        "bg-emerald-500 text-white hover:bg-emerald-600 shadow-md shadow-emerald-500/30",
      buttonText: "แทงหวย",
    },
    upcoming: {
      bg: "bg-gray-100 dark:bg-gray-800/30",
      border: "border-gray-300 dark:border-gray-700",
      text: "text-gray-500 dark:text-gray-400",
      iconBg: "bg-gray-400 dark:bg-gray-600",
      button:
        "bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400 cursor-not-allowed",
      buttonText: "แทงล่วงหน้า",
    },
  };

  const config = statusConfig[round.status];

  const getHref = () => {
    if (round.status === "completed" && round.result) {
      return `/lottery-results/details/${round.id}?top3=${round.result.top3}&bottom2=${round.result.bottom2}`;
    }
    if (round.status === "drawing") {
      return `/lottery-results/details/${round.id}`;
    }
    return `/lottery-betting?type=yeekee&round=${
      round.roundNumber
    }&lotteryName=${encodeURIComponent(
      `หวยยี่กี รอบที่ ${round.roundNumber}`
    )}`;
  };

  return (
    <Card
      className={`border-l-4 rounded-lg shadow-sm hover:shadow-lg hover:scale-[1.03] transition-all duration-200 ${config.border} ${config.bg}`}
    >
      <CardContent className="p-3 flex flex-col justify-between h-full">
        <div>
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center mr-2 text-white font-bold text-sm shadow-md ${config.iconBg}`}
              >
                {round.roundNumber}
              </div>
              <div className={config.text}>
                <p className="font-bold">รอบที่ {round.roundNumber}</p>
                <p className="text-xs">
                  {round.startTime} - {round.endTime}
                </p>
              </div>
            </div>
            {round.status === "open" && (
              <Badge
                variant="outline"
                className="border-emerald-300 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/50"
              >
                {round.timeLeftDisplay}
              </Badge>
            )}
          </div>

          {round.status === "completed" && round.result ? (
            <div className="grid grid-cols-2 gap-2 my-2">
              <div className="text-center p-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                  3 ตัวบน
                </p>
                <div className="flex justify-center space-x-1">
                  {round.result.top3?.split("").map((digit, i) => (
                    <ResultNumberBall key={i} digit={digit} type="top3" />
                  ))}
                </div>
              </div>
              <div className="text-center p-2">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                  2 ตัวล่าง
                </p>
                <div className="flex justify-center space-x-1">
                  {round.result.bottom2?.split("").map((digit, i) => (
                    <ResultNumberBall key={i} digit={digit} type="bottom2" />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-[92px] my-2 flex items-center justify-center bg-gray-50/50 dark:bg-gray-800/30 rounded-lg">
              <p className={`text-sm ${config.text}`}>
                {round.status === "drawing"
                  ? "กำลังออกผลรางวัล..."
                  : round.status === "open"
                  ? "กำลังเปิดรับแทง..."
                  : "ยังไม่เปิดรับ"}
              </p>
            </div>
          )}
        </div>

        <Link href={getHref()} className="mt-auto">
          <Button
            variant={
              round.status === "completed" || round.status === "drawing"
                ? "outline"
                : "default"
            }
            size="sm"
            className={`w-full group ${config.button}`}
            disabled={round.status === "upcoming"}
          >
            {config.buttonText}
            {round.status === "open" && (
              <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
            )}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

const StatsDashboard = ({
  latestResults,
  hotNumbers,
}: {
  latestResults: YeekeeRound[];
  hotNumbers: { number: string; count: number }[];
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 shadow-md bg-white dark:bg-gray-800/50">
        <CardHeader>
          <CardTitle className="flex items-center text-gray-800 dark:text-gray-200">
            <Trophy className="mr-2 text-purple-500" />
            ผลยี่กี 10 รอบล่าสุด
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {latestResults.map((round) => (
              <div
                key={round.id}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center mr-3 dark:bg-purple-800/50 dark:text-purple-300">
                    {round.roundNumber}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                      รอบที่ {round.roundNumber}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {round.startTime} - {round.endTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      3 บน
                    </p>
                    <div className="flex justify-center space-x-1 mt-1">
                      {round.result?.top3?.split("").map((digit, i) => (
                        <ResultNumberBall key={i} digit={digit} type="top3" />
                      ))}
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      2 ล่าง
                    </p>
                    <div className="flex justify-center space-x-1 mt-1">
                      {round.result?.bottom2?.split("").map((digit, i) => (
                        <ResultNumberBall
                          key={i}
                          digit={digit}
                          type="bottom2"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-md bg-white dark:bg-gray-800/50">
        <CardHeader>
          <CardTitle className="flex items-center text-gray-800 dark:text-gray-200">
            <Flame className="mr-2 text-orange-500" />
            เลขเด็ดมาแรง
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            เลขที่ออกบ่อยที่สุดใน 10 รอบล่าสุด
          </p>
          <div className="space-y-3">
            {hotNumbers.map(({ number, count }) => (
              <div key={number} className="flex items-center">
                <div className="w-10 h-10 font-bold text-white flex items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-600 mr-4 shadow-lg">
                  {number}
                </div>
                <div className="flex items-baseline">
                  <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {count}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 ml-1.5">
                    ครั้ง
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
