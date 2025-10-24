"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import Image from "next/image";
import { Lottery } from "@/types/lottery";
import LotteryCardCompact from "./lottery-card-compact";

export type LotteryTheme =
  | "thai"
  | "mekong"
  | "daily"
  | "stock"
  | "stock_vip"
  | "international"
  | "default";

interface LotteryAllListGridProps {
  title: string;
  subtitle?: string;
  flagSrc: string;
  lotteries: Lottery[];
  initialExpanded?: boolean;
  isVip?: boolean;
  theme?: LotteryTheme;
  isMobile?: boolean;
}

export default function LotteryAllListGrid({
  title,
  subtitle,
  flagSrc,
  lotteries,
  initialExpanded = true,
  isVip = false,
  theme = "default",
  isMobile = false,
}: LotteryAllListGridProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);

  // Debug logging
  console.log(
    `🎯 Rendering "${title}": ${lotteries.length} lotteries, expanded: ${isExpanded}`
  );

  // ฟังก์ชันสำหรับจัดการเวลาและสถานะ
  const getDisplayStatus = (lottery: any): string => {
    if (lottery.isClosed) {
      return "ปิดรับ";
    }
    return "เปิดรับแทง";
  };

  const formatCountdown = (timeRemaining: any): string => {
    if (!timeRemaining || timeRemaining.isExpired) {
      return "";
    }

    const { days, hours, minutes, seconds } = timeRemaining;

    // ถ้าเวลาหมดแล้ว
    if (days <= 0 && hours <= 0 && minutes <= 0 && seconds <= 0) {
      return "ปิดรับแทงแล้ว";
    }

    // ถ้ามีวัน ให้แสดง วัน:ชั่วโมง:นาที:วินาที
    if (days > 0) {
      return `ปิดในอีก ${days} วัน ${hours
        .toString()
        .padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
    }
    // ถ้าไม่มีวัน ให้แสดง ชั่วโมง:นาที:วินาที
    else if (hours > 0) {
      return `ปิดในอีก ${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
    // ถ้าเหลือแค่นาทีและวินาที
    else {
      return `ปิดในอีก ${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
    }
  };

  return (
    <div
      className={`border rounded-lg overflow-hidden shadow-sm bg-white ${
        isMobile ? "border-gray-100" : "border-gray-200 mb-4"
      }`}
    >
      <div
        className={`flex items-center justify-between cursor-pointer ${
          isVip
            ? "bg-gradient-to-r from-yellow-50 to-amber-50 border-b border-yellow-100"
            : theme === "thai"
            ? "bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-100"
            : theme === "international"
            ? "bg-gradient-to-r from-pink-50 to-fuchsia-50 border-b border-pink-100"
            : theme === "mekong"
            ? "bg-gradient-to-r from-sky-50 to-blue-50 border-b border-sky-100"
            : theme === "daily"
            ? "bg-gradient-to-r from-rose-50 to-red-50 border-b border-rose-100"
            : theme === "stock"
            ? "bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100"
            : "bg-gray-50 border-b border-gray-200"
        } ${isMobile ? "p-2.5" : "p-3"}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center flex-grow">
          <Image
            src={flagSrc || "/placeholder.svg"}
            alt={title}
            width={isMobile ? 20 : 24}
            height={isMobile ? 15 : 18}
            className="mr-2"
          />
          <div className="flex-grow">
            <h3
              className={`font-bold ${
                isVip
                  ? "text-amber-700"
                  : theme === "thai"
                  ? "text-green-800"
                  : theme === "international"
                  ? "text-pink-800"
                  : theme === "mekong"
                  ? "text-sky-800"
                  : theme === "daily"
                  ? "text-rose-800"
                  : theme === "stock"
                  ? "text-indigo-800"
                  : "text-gray-800"
              } ${isMobile ? "text-sm" : ""}`}
            >
              {title}
            </h3>
            {subtitle && (
              <p
                className={`text-gray-500 ${isMobile ? "text-xs" : "text-xs"}`}
              >
                {subtitle}
              </p>
            )}
          </div>
          <span
            className={`ml-2 text-gray-500 ${isMobile ? "text-xs" : "text-xs"}`}
          >
            ({lotteries.length})
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp
            className={`h-5 w-5 ${
              isVip
                ? "text-amber-500"
                : theme === "thai"
                ? "text-green-500"
                : theme === "international"
                ? "text-pink-500"
                : theme === "mekong"
                ? "text-sky-500"
                : theme === "daily"
                ? "text-rose-500"
                : theme === "stock"
                ? "text-indigo-500"
                : "text-gray-500"
            }`}
          />
        ) : (
          <ChevronDown
            className={`h-5 w-5 ${
              isVip
                ? "text-amber-500"
                : theme === "thai"
                ? "text-green-500"
                : theme === "international"
                ? "text-pink-500"
                : theme === "mekong"
                ? "text-sky-500"
                : theme === "daily"
                ? "text-rose-500"
                : theme === "stock"
                ? "text-indigo-500"
                : "text-gray-500"
            }`}
          />
        )}
      </div>

      {isExpanded && (
        <div
          className={`grid gap-2 ${
            isMobile ? "p-1.5 grid-cols-2" : "p-1 md:p-3 grid-cols-3"
          }`}
        >
          {lotteries.length === 0 && (
            <div className="col-span-full text-center py-4 text-gray-500">
              ไม่มีหวยในหมวดนี้
            </div>
          )}
          {lotteries.map((lottery) => {
            // คำนวณ timeRemaining ใหม่ทุกครั้งที่ render เพื่อให้ได้ข้อมูลล่าสุด
            const currentTimeRemaining = lottery.timeRemaining;
            const countdownText = formatCountdown(currentTimeRemaining);

            return (
              <LotteryCardCompact
                key={lottery.id}
                lottery={lottery}
                isVip={isVip}
                status={getDisplayStatus(lottery)}
                closeTime={lottery.formattedCloseTime}
                countdown={countdownText}
                theme={theme}
                isMobile={isMobile}
                isClosed={lottery.isClosed}
                timeRemaining={currentTimeRemaining}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
