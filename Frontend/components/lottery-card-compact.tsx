"use client";

import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Lottery } from "@/types/lottery";
import { LotteryTheme } from "./lottery-all-list-grid";
import { cn } from "@/lib/utils";

interface LotteryCardCompactProps {
  lottery: Lottery;
  status?: string;
  closeTime?: string;
  countdown?: string;
  isVip?: boolean;
  theme?: LotteryTheme;
  isMobile?: boolean;
  isClosed?: boolean;
  timeRemaining?: any;
}

const themeColors = {
  thai: {
    border: "border-green-200 hover:border-green-300",
    button:
      "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700",
    badge_open: "bg-green-100 text-green-800 border-green-200",
  },
  mekong: {
    border: "border-sky-200 hover:border-sky-300",
    button:
      "bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700",
    badge_open: "bg-sky-100 text-sky-800 border-sky-200",
  },
  daily: {
    border: "border-rose-200 hover:border-rose-300",
    button:
      "bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700",
    badge_open: "bg-rose-100 text-rose-800 border-rose-200",
  },
  stock: {
    border: "border-indigo-200 hover:border-indigo-300",
    button:
      "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700",
    badge_open: "bg-indigo-100 text-indigo-800 border-indigo-200",
  },
  stock_vip: {
    border: "border-yellow-200 hover:border-yellow-300",
    button:
      "bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700",
    badge_open: "bg-amber-100 text-amber-800 border-amber-200",
  },
  international: {
    border: "border-pink-200 hover:border-pink-300",
    button:
      "bg-gradient-to-r from-pink-500 to-fuchsia-600 hover:from-pink-600 hover:to-fuchsia-700",
    badge_open: "bg-pink-100 text-pink-800 border-pink-200",
  },
  default: {
    border: "border-gray-200 hover:border-blue-300",
    button:
      "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700",
    badge_open: "bg-green-100 text-green-800 border-green-200",
  },
  warning: {
    border: "border-yellow-300 hover:border-yellow-400",
    button:
      "bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700",
    badge_open: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
};

export default function LotteryCardCompact({
  lottery,
  status = "ปิดรับ",
  closeTime,
  countdown,
  isVip = false,
  theme = "default",
  isMobile = false,
  isClosed = false,
  timeRemaining,
}: LotteryCardCompactProps) {
  // สถานะหวย
  const isOpen = status === "เปิดรับแทง";

  // ตรวจสอบว่าเหลือเวลาน้อยกว่า 5 นาที
  const isLessThan5Minutes =
    timeRemaining && !timeRemaining.isExpired && timeRemaining.totalMinutes < 5;

  // เลือก theme ตามสถานะ
  let currentTheme;
  if (isVip) {
    currentTheme = {
      border: "border-yellow-300 hover:border-yellow-400",
      button:
        "bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600",
      badge_open: "bg-amber-100 text-amber-800 border-amber-200",
    };
  } else if (isLessThan5Minutes) {
    // ถ้าเหลือเวลาน้อยกว่า 5 นาที ให้ใช้ theme สีเหลือง
    currentTheme = themeColors.warning;
  } else {
    currentTheme = (theme && themeColors[theme]) || themeColors.default;
  }

  // ตั้งค่าภาพธงชาติตามชื่อหวย
  let flagSrc = lottery.image || "/placeholder.svg";

  return (
    <Card
      className={cn(
        "overflow-hidden hover:shadow-md transition-all duration-200",
        isClosed
          ? "border-gray-300 bg-gray-50 opacity-70"
          : isLessThan5Minutes
          ? "border-yellow-300 bg-yellow-50 animate-pulse"
          : currentTheme.border
      )}
    >
      <CardContent
        className={cn(
          "flex flex-col justify-between h-full",
          isMobile ? "p-2" : "p-1.5 md:p-3"
        )}
      >
        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center">
              <div
                className={cn(
                  "rounded-full overflow-hidden border border-gray-200 mr-2 flex-shrink-0",
                  isMobile ? "w-7 h-7" : "w-8 h-8"
                )}
              >
                <Image
                  src={flagSrc}
                  alt={lottery.name}
                  width={32}
                  height={32}
                  className="object-cover w-full h-full"
                />
              </div>
              <div>
                <h3
                  className={cn(
                    "font-medium leading-tight",
                    isMobile ? "text-xs" : "text-sm"
                  )}
                >
                  {lottery.name}
                </h3>
              </div>
            </div>

            {isVip && (
              <div
                className={cn(
                  "text-white font-bold bg-gradient-to-r from-yellow-500 to-amber-500",
                  isMobile
                    ? "text-[10px] px-1.5 py-0.5 rounded-sm"
                    : "text-xs px-2 py-0.5 rounded"
                )}
              >
                VIP
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <p
              className={cn("text-gray-500", isMobile ? "text-xs" : "text-xs")}
            >
              สถานะ:
            </p>
            <Badge
              className={cn(
                "border",
                isOpen
                  ? currentTheme.badge_open
                  : "bg-gray-100 text-gray-800 border-gray-200",
                isMobile ? "text-[10px] px-1 py-0" : ""
              )}
            >
              {status}
            </Badge>
          </div>

          {closeTime && (
            <div
              className={cn(
                "text-gray-500 mt-1",
                isMobile ? "text-xs" : "text-xs"
              )}
            >
              เวลาปิด: {closeTime}
            </div>
          )}

          {countdown && (
            <div
              className={cn(
                "mt-1 font-medium",
                isClosed
                  ? "text-red-600"
                  : isLessThan5Minutes
                  ? "text-yellow-700 font-bold animate-pulse"
                  : "text-blue-600",
                isMobile ? "text-xs" : "text-xs"
              )}
            >
              {countdown}
              {isLessThan5Minutes && (
                <span className="ml-1 text-yellow-600 font-bold">⚠️</span>
              )}
            </div>
          )}
        </div>

        {isClosed ? (
          <button
            disabled
            className={cn(
              "w-full rounded-md font-medium text-gray-500 bg-gray-300 cursor-not-allowed",
              isMobile ? "py-1 text-xs" : "py-1.5 text-sm"
            )}
          >
            ปิดรับแทงแล้ว
          </button>
        ) : (
          <Link
            href={`/lottery-betting?id=${lottery.id}`}
            className="block mt-2"
          >
            <button
              className={cn(
                "w-full rounded-md font-medium text-white",
                currentTheme.button,
                isMobile ? "py-1 text-xs" : "py-1.5 text-sm"
              )}
            >
              {isLessThan5Minutes ? "⚠️ ใกล้ปิดรับแทง" : "แทงหวย"}
            </button>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}
