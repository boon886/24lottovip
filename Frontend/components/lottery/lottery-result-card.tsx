import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Star, Trophy } from "lucide-react";
import { ResultNumberBall } from "./result-number-ball";
import { format, parseISO } from "date-fns";
import { th } from "date-fns/locale";

interface LotteryResultCardProps {
  lottery: {
    id: string;
    name: string;
    image?: string;
    status: "completed" | "drawing" | "open";
    date: string;
    time?: string;
    results?: {
      topThreeDigits: string;
      lastTwoDigits: string;
    };
    rating?: number;
  };
  onViewDetail?: (lottery: any) => void;
  onBet?: (lottery: any) => void;
}

const StarRating = ({ rating = 0 }: { rating?: number }) => {
  const totalStars = 5;
  return (
    <div className="flex items-center">
      {[...Array(totalStars)].map((_, i) => (
        <Star
          key={i}
          size={12}
          className={`mr-0.5 ${
            i < rating
              ? "fill-yellow-400 text-yellow-400"
              : "fill-gray-300 text-gray-300"
          }`}
        />
      ))}
    </div>
  );
};

const getStatusBadge = (status: "completed" | "drawing" | "open") => {
  switch (status) {
    case "completed":
      return (
        <Badge
          variant="outline"
          className="text-green-600 border-green-300 bg-green-50"
        >
          ออกผลแล้ว
        </Badge>
      );
    case "drawing":
      return (
        <Badge
          variant="outline"
          className="text-yellow-700 border-yellow-300 bg-yellow-50 animate-pulse"
        >
          กำลังออกผล
        </Badge>
      );
    case "open":
      return (
        <Badge
          variant="outline"
          className="text-blue-600 border-blue-300 bg-blue-50"
        >
          เปิดรับแทง
        </Badge>
      );
  }
};

const formatDate = (dateString: string) => {
  try {
    const date = parseISO(dateString);
    return format(date, "d MMMM yyyy", { locale: th });
  } catch (error) {
    console.error("Invalid date format:", dateString, error);
    return dateString;
  }
};

export default function LotteryResultCard({
  lottery,
  onViewDetail,
  onBet,
}: LotteryResultCardProps) {
  const { id, name, image, status, date, time, results, rating } = lottery;

  return (
    <div className="border text-gray-800 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 bg-white dark:bg-gray-800/50 h-full flex flex-col">
      <div className="p-3 flex flex-col flex-grow">
        {/* Header */}
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center">
            <div className="relative w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mr-2 overflow-hidden">
              <Image
                src={image || "/images/default-lottery.png"}
                alt={name}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-800 dark:text-gray-100">
                {name}
              </h3>
              <StarRating rating={rating} />
            </div>
          </div>
          {getStatusBadge(status)}
        </div>

        {/* Date & Time */}
        {status !== "open" && (
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-md p-2 mb-2 border border-gray-200 dark:border-gray-600">
            <div className="flex justify-between items-center">
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-300">
                <Calendar className="w-3 h-3 mr-1" />
                <span>{formatDate(date)}</span>
              </div>
              {time && (
                <div className="flex items-center text-xs text-gray-600 dark:text-gray-300">
                  <Clock className="w-3 h-3 mr-1" />
                  <span>{time}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Results */}
        {results &&
        results.topThreeDigits &&
        results.topThreeDigits !== "000" ? (
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div>
              <div className="text-xs text-gray-500 dark:text-gray-400 text-center mb-1">
                3 ตัวบน
              </div>
              <div className="flex justify-center space-x-1">
                {results.topThreeDigits.split("").map((digit, index) => (
                  <ResultNumberBall
                    key={index}
                    digit={digit}
                    type="top3"
                    size="default"
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 dark:text-gray-400 text-center mb-1">
                2 ตัวล่าง
              </div>
              <div className="flex justify-center space-x-1">
                {results.lastTwoDigits.split("").map((digit, index) => (
                  <ResultNumberBall
                    key={index}
                    digit={digit}
                    type="bottom2"
                    size="default"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 my-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
              ยังไม่มีผลรางวัล
            </p>
          </div>
        )}

        {status === "open" && (
          <div className="text-center py-4 my-2 bg-blue-50/50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm font-medium text-blue-600 dark:text-blue-300">
              เปิดรับแทง
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              ปิดรับ {time}
            </p>
          </div>
        )}

        {status === "drawing" && (
          <div className="text-center py-4 my-2 bg-yellow-50/50 dark:bg-yellow-900/20 rounded-lg animate-pulse">
            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
              กำลังประมวลผล...
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 mt-auto pt-3">
          {onViewDetail && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onViewDetail(id)}
              className="flex-1"
            >
              ดูรายละเอียด
            </Button>
          )}

          {onBet && status === "open" && (
            <Button size="sm" onClick={() => onBet(id)} className="flex-1">
              แทงหวย
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
