"use client";

import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import LotteryResultCardGrid from "./lottery-result-card-grid";

interface LotteryResult {
  id: string;
  name:
    | string
    | { th?: string; en?: string }
    | Array<{ th?: string; en?: string }>;
  flagSrc: string;
  date: string;
  firstPrize: string;
  lastTwoDigits: string;
}

interface LotteryResultsGridProps {
  results: LotteryResult[];
  title?: string;
  showViewAll?: boolean;
  maxItems?: number;
}

export default function LotteryResultsGrid({
  results,
  title = "ผลหวยล่าสุด",
  showViewAll = true,
  maxItems = 4,
}: LotteryResultsGridProps) {
  return (
    <div className="rounded-lg overflow-hidden bg-gradient-to-r from-blue-600 to-blue-700 shadow-md">
      <div className="flex justify-between items-center px-4 py-2">
        <div className="flex items-center">
          <Trophy className="w-5 h-5 mr-2 text-white" />
          <h3 className="text-white font-bold">{title}</h3>
        </div>
        {showViewAll && (
          <Link
            href="/lottery-results"
            className="text-white text-sm flex items-center"
          >
            ดูทั้งหมด <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        )}
      </div>
      <div className="p-3 bg-gradient-to-b from-blue-50 to-white">
        <div className="grid grid-cols-2 gap-3">
          {results.slice(0, maxItems).map((result) => {
            // แปลง name object เป็น string
            let displayName = "ไม่ระบุชื่อ";
            if (typeof result.name === "string") {
              displayName = result.name;
            } else if (Array.isArray(result.name)) {
              const firstItem = result.name[0];
              if (firstItem && typeof firstItem === "object") {
                displayName = firstItem.th || firstItem.en || "ไม่ระบุชื่อ";
              } else if (typeof firstItem === "string") {
                displayName = firstItem;
              }
            } else if (result.name && typeof result.name === "object") {
              displayName = result.name.th || result.name.en || "ไม่ระบุชื่อ";
            }

            return (
              <LotteryResultCardGrid
                key={result.id}
                id={result.id}
                name={displayName}
                flagSrc={result.flagSrc}
                date={result.date}
                threeDigitTop={result.firstPrize.slice(0, 3)}
                twoDigitBottom={result.lastTwoDigits}
                bgColor={
                  displayName.includes("รัฐบาลไทย")
                    ? "from-red-500 to-red-600"
                    : displayName.includes("ฮานอย")
                    ? "from-green-500 to-green-600"
                    : displayName.includes("ลาว")
                    ? "from-blue-500 to-blue-600"
                    : displayName.includes("หุ้น")
                    ? "from-purple-500 to-purple-600"
                    : "from-blue-500 to-blue-600"
                }
              />
            );
          })}
        </div>
        {showViewAll && (
          <div className="mt-4 text-center">
            <Link
              href="/lottery-results"
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium shadow-md transition-all"
            >
              ดูผลหวยทั้งหมด <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
