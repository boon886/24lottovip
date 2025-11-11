"use client";

import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center py-4 md:py-8 px-4 md:px-6">
      <div className="max-w-md w-full">
        <Card className="border-2 border-blue-200 shadow-lg">
          <CardContent className="p-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-green-100 p-4">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
              ขอบคุณที่ใช้บริการ
            </h1>
            <p className="text-gray-600">
              เราหวังว่าจะได้ให้บริการคุณอีกครั้งในอนาคต
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

