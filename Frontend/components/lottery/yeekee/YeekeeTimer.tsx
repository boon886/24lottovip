import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Timer, Clock } from 'lucide-react';

interface YeekeeTimerProps {
  currentRound: number;
  endTime: string;
  timeLeft: string;
  status: 'open' | 'drawing' | 'completed' | 'upcoming';
}

const statusColors = {
  open: 'bg-green-500',
  drawing: 'bg-yellow-500',
  completed: 'bg-blue-500',
  upcoming: 'bg-gray-500'
};

const statusText = {
  open: 'เปิดรับแทง',
  drawing: 'กำลังออกผล',
  completed: 'ออกผลแล้ว',
  upcoming: 'รอเปิดรับแทง'
};

export function YeekeeTimer({ currentRound, endTime, timeLeft, status }: YeekeeTimerProps) {
  return (
    <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-2xl font-bold">
            รอบที่ {currentRound}
          </CardTitle>
          <Badge className={`${statusColors[status]} text-white px-4 py-1`}>
            {statusText[status]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>ปิดรับ {endTime}</span>
          </div>
          {status === 'open' && (
            <div className="flex items-center space-x-2">
              <Timer className="h-5 w-5" />
              <span className="text-xl font-bold">{timeLeft}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 