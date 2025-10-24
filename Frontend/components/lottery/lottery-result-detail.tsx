import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Award, TrendingUp } from "lucide-react";

interface LotteryResultDetailProps {
  period: {
    _id: string;
    name: string | { th?: string; en?: string };
    closeAt: string;
    status: string;
    result: {
      topThreeDigits?: string;
      lastTwoDigits?: string;
      aw_3up?: string;
      aw_2up?: string;
      aw_2down?: string;
      t3?: string[];
      run1up?: string[];
      run1down?: string[];
    };
    round?: number;
  };
}

export function LotteryResultDetail({ period }: LotteryResultDetailProps) {
  const name =
    typeof period.name === "string"
      ? period.name
      : period.name?.th || period.name?.en || "ไม่ระบุชื่อ";

  const closeDate = new Date(period.closeAt);
  const result = period.result || {};

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold">{name}</CardTitle>
          <Badge variant={period.status === "closed" ? "default" : "secondary"}>
            {period.status === "closed" ? "ปิดแล้ว" : "เปิดอยู่"}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(closeDate)}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{formatTime(closeDate)}</span>
          </div>
          {period.round && (
            <div className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              <span>งวดที่ {period.round}</span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {period.status === "closed" && result ? (
          <div className="space-y-6">
            {/* ผลรางวัลหลัก */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 3 ตัวบน */}
              {(result.topThreeDigits || result.aw_3up) && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-5 w-5 text-green-600" />
                    <h3 className="font-semibold text-green-800">3 ตัวบน</h3>
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {result.topThreeDigits || result.aw_3up}
                  </div>
                </div>
              )}

              {/* 2 ตัวบน */}
              {(result.lastTwoDigits || result.aw_2up) && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-5 w-5 text-blue-600" />
                    <h3 className="font-semibold text-blue-800">2 ตัวบน</h3>
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    {result.lastTwoDigits || result.aw_2up}
                  </div>
                </div>
              )}

              {/* 2 ตัวล่าง */}
              {result.aw_2down && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="h-5 w-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-800">2 ตัวล่าง</h3>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">
                    {result.aw_2down}
                  </div>
                </div>
              )}
            </div>

            {/* 3 ตัวโต้ด */}
            {result.t3 && result.t3.length > 0 && (
              <div className="bg-orange-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-5 w-5 text-orange-600" />
                  <h3 className="font-semibold text-orange-800">3 ตัวโต้ด</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {result.t3.map((number, index) => (
                    <div
                      key={index}
                      className="bg-white p-2 rounded text-center"
                    >
                      <span className="font-semibold text-orange-600">
                        {number}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* วิ่งบน */}
            {result.run1up && result.run1up.length > 0 && (
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-5 w-5 text-red-600" />
                  <h3 className="font-semibold text-red-800">วิ่งบน</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {result.run1up.map((number, index) => (
                    <div
                      key={index}
                      className="bg-white p-2 rounded text-center"
                    >
                      <span className="font-semibold text-red-600">
                        {number}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* วิ่งล่าง */}
            {result.run1down && result.run1down.length > 0 && (
              <div className="bg-indigo-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-semibold text-indigo-800">วิ่งล่าง</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {result.run1down.map((number, index) => (
                    <div
                      key={index}
                      className="bg-white p-2 rounded text-center"
                    >
                      <span className="font-semibold text-indigo-600">
                        {number}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-muted-foreground">
              {period.status === "closed"
                ? "ยังไม่มีผลรางวัล"
                : "ยังไม่ปิดรับแทง"}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
