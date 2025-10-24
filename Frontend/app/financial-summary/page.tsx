"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Calendar,
  TrendingUp,
  Receipt,
  CircleDollarSign,
  Wallet,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthRequired } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function FinancialSummaryPage() {
  const router = useRouter();
  const { currentUser } = useAuthRequired();
  const balance = currentUser?.remainCredit || 0;

  // ข้อมูลธุรกรรมจำลอง
  const transactions = [
    {
      id: 1,
      type: "deposit",
      method: "โอนผ่านธนาคาร",
      amount: 5000,
      date: "2024-05-15 10:30",
      status: "สำเร็จ",
      reference: "DEP123456789",
    },
    {
      id: 2,
      type: "withdraw",
      method: "Peer2Pay",
      amount: 2000,
      date: "2024-05-14 16:45",
      status: "สำเร็จ",
      reference: "WD987654321",
    },
    {
      id: 3,
      type: "deposit",
      method: "TrueWallet",
      amount: 1000,
      date: "2024-05-12 13:20",
      status: "สำเร็จ",
      reference: "DEP456789012",
    },
    {
      id: 4,
      type: "withdraw",
      method: "โอนผ่านธนาคาร",
      amount: 3000,
      date: "2024-05-10 14:35",
      status: "กำลังดำเนินการ",
      reference: "WD345678901",
    },
    {
      id: 5,
      type: "deposit",
      method: "PromptPay",
      amount: 1500,
      date: "2024-05-07 09:15",
      status: "สำเร็จ",
      reference: "DEP567890123",
    },
  ];

  // ข้อมูลสถิติการเงินจำลอง
  const financialStats = {
    totalDeposit: 25750,
    totalWithdraw: 12300,
    winnings: 8500,
    lotterySpending: 5600,
  };

  return (
    <div className="container py-8 max-w-6xl mx-auto">
      {/* Header Section */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full mb-4">
          <Wallet className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          รายการทางการเงิน
        </h1>
        <p className="text-gray-600">
          จัดการเรื่องการเงิน ฝาก-ถอน และดูประวัติธุรกรรมของคุณ
        </p>
      </div>

      {/* Balance Card */}
      <Card className="mb-8 border-0 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-400 p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h2 className="text-lg font-semibold text-blue-50">
                ยอดเงินคงเหลือ
              </h2>
              <div className="text-4xl font-bold mt-2">
                ฿{balance.toLocaleString("th-TH")}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                onClick={() => router.push("/financial-summary/deposit")}
                className="bg-white text-blue-600 font-semibold hover:bg-blue-50"
              >
                <ArrowUpRight className="w-5 h-5 mr-2" />
                ฝากเงิน
              </Button>
              <Button
                size="lg"
                onClick={() => router.push("/financial-summary/withdraw")}
                className="bg-white/20 hover:bg-white/30 font-semibold"
              >
                <ArrowDownLeft className="w-5 h-5 mr-2" />
                ถอนเงิน
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-3 gap-8 mb-8">
        {/* Quick Actions Card */}
        <div className="md:col-span-1">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800">เมนูลัด</CardTitle>
              <CardDescription>
                ดำเนินการฝากและถอนเงินได้อย่างรวดเร็ว
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 mb-3 justify-start h-14"
                onClick={() => router.push("/financial-summary/deposit")}
              >
                <div className="bg-white/20 p-2 rounded-md mr-3">
                  <ArrowUpRight className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">ฝากเงิน</div>
                  <div className="text-xs text-green-50">
                    ฝากเงินเข้าบัญชีของคุณ
                  </div>
                </div>
                <ArrowRight className="ml-auto h-5 w-5" />
              </Button>

              <Button
                className="w-full bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 mb-3 justify-start h-14"
                onClick={() => router.push("/financial-summary/withdraw")}
              >
                <div className="bg-white/20 p-2 rounded-md mr-3">
                  <ArrowDownLeft className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold">ถอนเงิน</div>
                  <div className="text-xs text-red-50">
                    ถอนเงินออกจากบัญชีของคุณ
                  </div>
                </div>
                <ArrowRight className="ml-auto h-5 w-5" />
              </Button>

              <Button
                variant="outline"
                className="w-full border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 justify-start h-14 mb-3"
                onClick={() => router.push("/lottery-tickets")}
              >
                <div className="bg-gray-100 p-2 rounded-md mr-3">
                  <Receipt className="h-5 w-5 text-gray-600" />
                </div>
                <div className="text-left text-gray-700">
                  <div className="font-semibold">ตรวจสอบสลาก</div>
                  <div className="text-xs text-gray-500">
                    ตรวจสอบสลากที่ซื้อไว้
                  </div>
                </div>
                <ArrowRight className="ml-auto h-5 w-5 text-gray-400" />
              </Button>

              <Button
                variant="outline"
                className="w-full border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 justify-start h-14"
                onClick={() => router.push("/lottery-results")}
              >
                <div className="bg-gray-100 p-2 rounded-md mr-3">
                  <TrendingUp className="h-5 w-5 text-gray-600" />
                </div>
                <div className="text-left text-gray-700">
                  <div className="font-semibold">ผลการออกรางวัล</div>
                  <div className="text-xs text-gray-500">
                    ตรวจสอบผลรางวัลล่าสุด
                  </div>
                </div>
                <ArrowRight className="ml-auto h-5 w-5 text-gray-400" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Financial Stats Card */}
        <div className="md:col-span-2">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-xl text-gray-800 flex items-center">
                <BarChart3 className="mr-2 h-5 w-5 text-blue-500" />
                สรุปข้อมูลทางการเงิน
              </CardTitle>
              <CardDescription>
                ภาพรวมการเคลื่อนไหวทางการเงินของคุณ
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
                  <div className="text-xs text-green-600 mb-1">
                    ยอดฝากทั้งหมด
                  </div>
                  <div className="text-lg font-bold text-green-700">
                    ฿{financialStats.totalDeposit.toLocaleString("th-TH")}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-pink-50 p-4 rounded-xl border border-red-100">
                  <div className="text-xs text-red-600 mb-1">ยอดถอนทั้งหมด</div>
                  <div className="text-lg font-bold text-red-700">
                    ฿{financialStats.totalWithdraw.toLocaleString("th-TH")}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-xl border border-purple-100">
                  <div className="text-xs text-purple-600 mb-1">เงินรางวัล</div>
                  <div className="text-lg font-bold text-purple-700">
                    ฿{financialStats.winnings.toLocaleString("th-TH")}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-xl border border-amber-100">
                  <div className="text-xs text-amber-600 mb-1">ซื้อสลาก</div>
                  <div className="text-lg font-bold text-amber-700">
                    ฿{financialStats.lotterySpending.toLocaleString("th-TH")}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="font-medium text-gray-700 mb-2">
                  รายการย้อนหลัง
                </h3>
                <div className="space-y-3">
                  {transactions.slice(0, 3).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <div className="flex items-center">
                        <div
                          className={`p-2 rounded-full ${
                            tx.type === "deposit"
                              ? "bg-green-100 text-green-600"
                              : "bg-red-100 text-red-600"
                          } mr-3`}
                        >
                          {tx.type === "deposit" ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <ArrowDownLeft className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">
                            {tx.type === "deposit" ? "ฝากเงิน" : "ถอนเงิน"} (
                            {tx.method})
                          </div>
                          <div className="flex items-center text-xs text-gray-500">
                            <Calendar className="h-3 w-3 mr-1" />
                            {tx.date}
                          </div>
                        </div>
                      </div>
                      <div>
                        <div
                          className={`font-semibold ${
                            tx.type === "deposit"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {tx.type === "deposit" ? "+" : "-"}฿
                          {tx.amount.toLocaleString("th-TH")}
                        </div>
                        <div className="text-xs text-right text-gray-500">
                          {tx.reference}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button
                variant="outline"
                className="w-full border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                ดูรายการทั้งหมด
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Transaction History */}
      <Card className="shadow-lg border-0">
        <CardHeader>
          <Tabs defaultValue="transactions">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-gray-800">
                ประวัติรายการ
              </CardTitle>
              <TabsList>
                <TabsTrigger value="transactions">
                  <CircleDollarSign className="h-4 w-4 mr-2" />
                  ธุรกรรม
                </TabsTrigger>
                <TabsTrigger value="bets">
                  <Receipt className="h-4 w-4 mr-2" />
                  สลากที่ซื้อ
                </TabsTrigger>
              </TabsList>
            </div>
            <CardDescription>
              ประวัติการทำธุรกรรมและการซื้อสลากของคุณ
            </CardDescription>

            <TabsContent value="transactions" className="mt-4">
              <div className="space-y-4">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 hover:bg-gray-50 transition-all"
                  >
                    <div className="flex items-center">
                      <div
                        className={`p-3 rounded-full ${
                          tx.type === "deposit"
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        } mr-4`}
                      >
                        {tx.type === "deposit" ? (
                          <ArrowUpRight className="h-5 w-5" />
                        ) : (
                          <ArrowDownLeft className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">
                          {tx.type === "deposit" ? "ฝากเงิน" : "ถอนเงิน"} (
                          {tx.method})
                        </div>
                        <div className="flex items-center text-xs text-gray-500">
                          <Calendar className="h-3 w-3 mr-1" />
                          {tx.date}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div
                        className={`font-bold text-lg ${
                          tx.type === "deposit"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {tx.type === "deposit" ? "+" : "-"}฿
                        {tx.amount.toLocaleString("th-TH")}
                      </div>
                      <div className="mt-1">
                        <span
                          className={`px-2 py-1 text-xs rounded-full font-medium ${
                            tx.status === "สำเร็จ"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 text-center">
                <Button
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  ดูรายการทั้งหมด
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="bets" className="mt-4">
              <div className="text-center py-8">
                <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <Receipt className="h-6 w-6 text-gray-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-800">
                  ไม่มีรายการซื้อสลากล่าสุด
                </h3>
                <p className="text-gray-500 mt-2">
                  ตรวจสอบผลสลากและซื้อสลากได้ในหน้าแทงหวย
                </p>
                <Button
                  className="mt-4"
                  onClick={() => router.push("/lottery-betting")}
                >
                  ไปที่หน้าแทงหวย
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardHeader>
      </Card>
    </div>
  );
}
