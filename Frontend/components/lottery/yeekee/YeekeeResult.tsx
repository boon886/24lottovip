import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from 'lucide-react';

interface YeekeeResultProps {
  top3: string;
  bottom2: string;
  roundNumber: number;
  drawTime: string;
}

export function YeekeeResult({ top3, bottom2, roundNumber, drawTime }: YeekeeResultProps) {
  return (
    <Card className="bg-gradient-to-r from-yellow-500 to-amber-600 text-white">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl">ผลรางวัลรอบที่ {roundNumber}</CardTitle>
          <span className="text-sm">เวลา {drawTime}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-sm mb-1">เลข 3 ตัวบน</div>
            <div className="flex items-center justify-center space-x-2">
              <Sparkles className="h-6 w-6" />
              <span className="text-4xl font-bold">{top3}</span>
              <Sparkles className="h-6 w-6" />
            </div>
          </div>
          <div className="text-center">
            <div className="text-sm mb-1">เลข 2 ตัวล่าง</div>
            <div className="flex items-center justify-center">
              <span className="text-3xl font-bold">{bottom2}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 