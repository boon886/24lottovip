import React from 'react';
import { 
  Receipt, 
  TrendingUp, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Calendar, 
  Hash, 
  ArrowRight,
  CheckCircle,
  Clock
} from "lucide-react";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

interface Transaction {
  id: number;
  type: "deposit" | "withdrawal";
  method: string;
  amount: number;
  date: string;
  status: "success" | "pending" | "failed";
  ref?: string;
}

interface BettingHistory {
  id: number;
  lotteryName: string;
  numbers: string;
  amount: number;
  potentialWinning: number;
  date: string;
  status: "won" | "lost" | "pending";
}

interface TransactionHistoryMobileProps {
  transactions: Transaction[];
  bettingHistory?: BettingHistory[];
  onViewAllTransactions?: () => void;
  onViewAllBets?: () => void;
}

export function TransactionHistoryMobile({
  transactions,
  bettingHistory = [],
  onViewAllTransactions,
  onViewAllBets,
}: TransactionHistoryMobileProps) {
  return (
    <div className="rounded-lg border-gray-100 bg-white text-gray-800 border-0 shadow-xl">
      <div className="flex flex-col space-y-1.5 p-4 bg-gradient-to-r from-gray-50 to-orange-50/30 border-b">
        <h3 className="font-semibold tracking-tight text-xl text-gray-800 flex items-center">
          <Receipt className="w-6 h-6 mr-3 text-orange-500" />
          ประวัติการทำรายการ
        </h3>
        <p className="text-sm text-gray-500">ดูประวัติการฝากเงินและการแทงหวยของคุณ</p>
      </div>
      
      <div className="p-0">
        <Tabs defaultValue="transactions" className="w-full">
          <div className="flex justify-center">
            <TabsList className="h-8 items-center justify-center p-1 text-gray-600 grid grid-cols-2 bg-gray-50 my-2 rounded-lg text-xs w-11/12 max-w-sm">
              <TabsTrigger 
                value="transactions"
                className="justify-center whitespace-nowrap rounded-sm px-2 py-1 text-xs font-medium data-[state=active]:shadow-sm flex items-center space-x-1 data-[state=active]:bg-orange-500 data-[state=active]:text-white"
              >
                <Receipt className="w-3 h-3" />
                <span>ประวัติธุรกรรม</span>
              </TabsTrigger>
              <TabsTrigger 
                value="betting"
                className="justify-center whitespace-nowrap rounded-sm px-2 py-1 text-xs font-medium data-[state=active]:shadow-sm flex items-center space-x-1 data-[state=active]:bg-orange-500 data-[state=active]:text-white"
              >
                <TrendingUp className="w-3 h-3" />
                <span>ประวัติการแทง</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="transactions" className="p-3">
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex flex-col p-3 border border-gray-100 rounded-lg hover:bg-orange-50/30 hover:border-orange-200 transition-all duration-200 active:scale-98"
                >
                  {/* ส่วนหัว - ประเภทธุรกรรมและราคา */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-full ${
                        transaction.type === "deposit" 
                          ? "bg-gradient-to-r from-green-100 to-emerald-100" 
                          : "bg-gradient-to-r from-red-100 to-rose-100"
                      }`}>
                        {transaction.type === "deposit" ? (
                          <ArrowDownLeft className="w-4 h-4 text-green-600" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <span className="font-semibold text-gray-800 text-sm">
                        {transaction.type === "deposit" ? "ฝากเงิน" : "ถอนเงิน"} - {transaction.method}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${
                        transaction.type === "deposit" 
                          ? "text-green-600" 
                          : "text-red-600"
                      }`}>
                        {transaction.type === "deposit" ? "+" : "-"}฿{transaction.amount.toLocaleString('th-TH')}
                      </p>
                    </div>
                  </div>
                  
                  {/* ส่วนล่าง - วันที่และสถานะ */}
                  <div className="flex items-center justify-between text-xs mt-1">
                    <div className="flex items-center text-gray-500">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{transaction.date}</span>
                    </div>
                    <div>
                      {transaction.status === "success" ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium inline-flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          สำเร็จ
                        </span>
                      ) : transaction.status === "pending" ? (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium inline-flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          รอดำเนินการ
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                          ล้มเหลว
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* ปุ่มดูทั้งหมด */}
            <div className="mt-4 text-center">
              <Button
                variant="outline"
                onClick={onViewAllTransactions}
                className="inline-flex items-center justify-center text-orange-600 border-orange-200 hover:bg-orange-50 transform active:scale-95 transition-all duration-200 group"
              >
                ดูประวัติธุรกรรมทั้งหมด
                <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="betting" className="p-3">
            <div className="space-y-3">
              {bettingHistory.length > 0 ? (
                bettingHistory.map((bet) => (
                  <div
                    key={bet.id}
                    className="flex flex-col p-3 border border-gray-100 rounded-lg hover:bg-orange-50/30 hover:border-orange-200 transition-all duration-200 active:scale-98"
                  >
                    {/* ส่วนหัว - ประเภทหวยและราคา */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="p-2 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100">
                          <Receipt className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <span className="font-semibold text-gray-800 text-sm">{bet.lotteryName}</span>
                          <div className="flex space-x-1 mt-0.5">
                            {bet.numbers.split('').map((digit, index) => (
                              <span 
                                key={index}
                                className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold bg-gray-100 text-gray-800 rounded"
                              >
                                {digit}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-red-600">-฿{bet.amount.toLocaleString('th-TH')}</p>
                        <p className="text-xs text-green-600">ลุ้นรับ ฿{bet.potentialWinning.toLocaleString('th-TH')}</p>
                      </div>
                    </div>
                    
                    {/* ส่วนล่าง - วันที่และสถานะ */}
                    <div className="flex items-center justify-between text-xs mt-1">
                      <div className="flex items-center text-gray-500">
                        <Calendar className="w-3 h-3 mr-1" />
                        <span>{bet.date}</span>
                      </div>
                      <div>
                        {bet.status === "won" ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            ถูกรางวัล
                          </span>
                        ) : bet.status === "pending" ? (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                            รอผล
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                            ไม่ถูกรางวัล
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-gray-500">
                  <p>ไม่มีประวัติการแทงหวย</p>
                </div>
              )}
            </div>
            
            {/* ปุ่มดูทั้งหมด */}
            {bettingHistory.length > 0 && (
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  onClick={onViewAllBets}
                  className="inline-flex items-center justify-center text-orange-600 border-orange-200 hover:bg-orange-50 transform active:scale-95 transition-all duration-200 group"
                >
                  ดูประวัติการแทงทั้งหมด
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
} 