"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { th } from "date-fns/locale";
import {
  Search,
  Filter,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  Ticket,
  Award,
  AlertCircle,
  CheckCircle,
  XCircle,
  Download,
  Share2,
  Gift,
  Zap,
  TrendingUp,
  FileText,
  BarChart3,
  Printer,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import type {
  LotteryTicket,
  WinStatus,
  BetType,
  BetNumber,
} from "@/types/lottery";
import confetti from "canvas-confetti";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import QRCode from "qrcode";
import { betService } from "@/services/bet";
import { useAuthRequired } from "@/contexts/AuthContext";

// เพิ่ม Type Definition สำหรับ window.android
declare global {
  interface Window {
    android?: {
      printReceipt(content: string): Promise<void>;
    };
  }
}

// เพิ่ม Type Definition สำหรับ PrintContent
interface PrintContentItem {
  type: string;
  content: string;
  align: string;
  size?: number;
  weight?: string;
  font?: string;
}

// Interface สำหรับ Category
interface LotteryCategory {
  id: string;
  name: {
    th: string;
    en: string;
  };
  sortOrder: number;
  itemsCount: number;
  items?: any[];
}

// ประเภทสถานะของตั๋ว
const TICKET_STATUSES = [
  { id: "pending", name: "รอผล", color: "bg-yellow-100 text-yellow-800" },
  { id: "won", name: "ถูกรางวัล", color: "bg-green-100 text-green-800" },
  { id: "lost", name: "ไม่ถูกรางวัล", color: "bg-red-100 text-red-800" },
  { id: "cancelled", name: "ยกเลิก", color: "bg-gray-100 text-gray-800" },
];

// เพิ่มข้อมูลตัวอย่างประเภทการแทงหวย
const BET_TYPES = [
  {
    id: "3up",
    name: "3 ตัวบน",
    description: "แทงเลข 3 ตัว ตรงตามผลรางวัล",
    payout: "900",
    example: "123",
    minBet: 1,
    maxBet: 10000,
  },
  {
    id: "3down",
    name: "3 ตัวล่าง",
    description: "แทงเลข 3 ตัวท้าย ตรงตามผลรางวัล",
    payout: "900",
    example: "456",
    minBet: 1,
    maxBet: 10000,
  },
  {
    id: "3tod",
    name: "3 ตัวโต๊ด",
    description: "แทงเลข 3 ตัว สลับตำแหน่งได้",
    payout: "150",
    example: "789 = 798, 897, 879, 987, 978",
    minBet: 1,
    maxBet: 10000,
  },
  {
    id: "2up",
    name: "2 ตัวบน",
    description: "แทงเลข 2 ตัว ตรงตามผลรางวัล",
    payout: "90",
    example: "45",
    minBet: 1,
    maxBet: 20000,
  },
  {
    id: "2down",
    name: "2 ตัวล่าง",
    description: "แทงเลข 2 ตัวท้าย ตรงตามผลรางวัล",
    payout: "90",
    example: "67",
    minBet: 1,
    maxBet: 20000,
  },
  {
    id: "run3",
    name: "วิ่ง 3 ตัว",
    description: "แทงเลข 1 ตัว ให้มีในผลรางวัล 3 ตัว",
    payout: "4",
    example: "9 (ถูกถ้ามีเลข 9 ในผลรางวัล)",
    minBet: 1,
    maxBet: 50000,
  },
  {
    id: "run2",
    name: "วิ่ง 2 ตัว",
    description: "แทงเลข 1 ตัว ให้มีในผลรางวัล 2 ตัว",
    payout: "3",
    example: "8 (ถูกถ้ามีเลข 8 ในผลรางวัล)",
    minBet: 1,
    maxBet: 50000,
  },
];

// ฟังก์ชันจัดกลุ่มตัวเลขตามความยาว
const groupNumbersByLength = (numbers: string[] | BetNumber[]) => {
  const groups: Record<number, Array<string | BetNumber>> = {};

  numbers.forEach((num) => {
    const numStr = typeof num === "string" ? num : num.number;
    const length = numStr.length;
    if (!groups[length]) {
      groups[length] = [];
    }
    groups[length].push(num);
  });

  return groups;
};

// ฟังก์ชันแปลงวันที่เป็นภาษาไทย
const formatThaiDate = (dateString: string) => {
  try {
    const date = new Date(dateString);
    return format(date, "d MMMM yyyy", { locale: th });
  } catch (error) {
    return dateString;
  }
};

// ฟังก์ชันแสดงสีตามประเภทหวย (สีตามรูปแบบเดิม)
const getLotteryTypeColor = (type: string | undefined) => {
  // ใช้สีพื้นฐานตามประเภทหวย
  const colors: Record<string, string> = {
    thai: "bg-red-100 text-red-800",
    international: "bg-blue-100 text-blue-800",
    stock: "bg-green-100 text-green-800",
    yeekee: "bg-purple-100 text-purple-800",
    hanoi: "bg-yellow-100 text-yellow-800",
    laos: "bg-indigo-100 text-indigo-800",
    malay: "bg-pink-100 text-pink-800",
  };

  return colors[type || ""] || "bg-blue-100 text-blue-800";
};

// ฟังก์ชันแสดงสีตามสถานะตั๋ว (ใช้ betResult และ betRefund)
const getStatusColor = (
  status: string | undefined,
  winStatus: WinStatus | undefined,
  betResult?: number,
  betRefund?: number
) => {
  if (status === "pending")
    return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
  if (betResult === 1 && betRefund && betRefund > 0)
    return "bg-green-100 text-green-800 hover:bg-green-200 border-green-200";
  if (betResult === 0 || (betResult === 1 && (!betRefund || betRefund === 0)))
    return "bg-red-100 text-red-800 hover:bg-red-200 border-red-200";
  if (winStatus === "cancelled")
    return "bg-gray-100 text-gray-800 hover:bg-gray-200 border-gray-200";
  return "bg-gray-100 text-gray-800 hover:bg-gray-200 border-gray-200";
};

// ฟังก์ชันแสดงไอคอนตามสถานะตั๋ว (ใช้ betResult และ betRefund)
const getStatusIcon = (
  status: string | undefined,
  winStatus: WinStatus | undefined,
  betResult?: number,
  betRefund?: number
) => {
  if (status === "pending") return <Clock className="w-4 h-4" />;
  if (betResult === 1 && betRefund && betRefund > 0)
    return <CheckCircle className="w-4 h-4" />;
  if (betResult === 0 || (betResult === 1 && (!betRefund || betRefund === 0)))
    return <XCircle className="w-4 h-4" />;
  if (winStatus === "cancelled") return <AlertCircle className="w-4 h-4" />;
  return <AlertCircle className="w-4 h-4" />;
};

// ฟังก์ชันแสดงข้อความตามสถานะตั๋ว (ใช้ betResult และ betRefund)
const getStatusText = (
  status: string | undefined,
  winStatus: WinStatus | undefined,
  betResult?: number,
  betRefund?: number
) => {
  if (status === "pending") return "รอผล";
  if (betResult === 1 && betRefund && betRefund > 0)
    return `ถูกรางวัล (฿${betRefund.toLocaleString()})`;
  if (betResult === 0 || (betResult === 1 && (!betRefund || betRefund === 0)))
    return "ไม่ถูกรางวัล";
  if (winStatus === "cancelled") return "ยกเลิก";
  return "ไม่ทราบสถานะ";
};

// ฟังก์ชันแสดงธงชาติตามประเภทหวย
const getLotteryFlag = (lotteryType: string | undefined) => {
  // ใช้ default-lottery.png สำหรับทุกประเภทหวย เนื่องจากไม่มีรูปธงชาติ
  return "/images/default-lottery.png";
};

// เพิ่มฟังก์ชันคำนวณเงินรางวัลที่อาจได้รับ
const calculatePotentialWinningsByType = (betType: string, amount: number) => {
  const payoutRates: Record<string, number> = {
    "3up": 900, // 3 ตัวบน จ่าย 900
    "3tod": 150, // 3 ตัวโต๊ด จ่าย 150
    "2up": 90, // 2 ตัวบน จ่าย 90
    "2down": 90, // 2 ตัวล่าง จ่าย 90
    run3: 4, // วิ่ง 3 ตัว จ่าย 4
    run2: 3, // วิ่ง 2 ตัว จ่าย 3
  };
  return amount * (payoutRates[betType] || 0);
};

// เพิ่มฟังก์ชันสร้าง QR Code
const generateQRCode = async (data: string): Promise<string> => {
  try {
    return await QRCode.toDataURL(data, {
      errorCorrectionLevel: "H",
      margin: 1,
      width: 150,
      color: {
        dark: "#000",
        light: "#FFF",
      },
    });
  } catch (err) {
    console.error("Error generating QR code:", err);
    return "";
  }
};

// โหลดฟอนต์ไทย
const loadThaiFont = async () => {
  try {
    const response = await fetch("/fonts/THSarabunNew.ttf");
    const fontBuffer = await response.arrayBuffer();
    return fontBuffer;
  } catch (error) {
    console.error("Error loading Thai font:", error);
    return null;
  }
};

// ปรับปรุงฟังก์ชันสำหรับพิมพ์บน PC
const printTicketOnPC = async (ticket: LotteryTicket) => {
  try {
    // แปลงข้อมูลตั๋วให้เป็น string ที่ถูกต้อง
    const processNumbers = (numbers: any[]) => {
      return numbers
        .map((num) => {
          if (typeof num === "string") return num;
          if (typeof num === "object" && num !== null) return num.number || "";
          return "";
        })
        .filter((num) => num !== "");
    };

    // สร้าง iframe สำหรับพิมพ์
    const printFrame = document.createElement("iframe");
    printFrame.style.display = "none";
    document.body.appendChild(printFrame);

    let itemsHtml = "";
    let totalBetEntries = 0;
    let totalAmountCalc = 0;

    // สร้าง QR Code
    const qrCodeData = {
      ticketId: ticket.id,
      orderId: ticket.orderId,
      timestamp: new Date().toISOString(),
    };
    const qrCodeUrl = await generateQRCode(JSON.stringify(qrCodeData));

    // จัดการข้อมูลการแทง
    if (ticket.betTypes && ticket.betTypes.length > 0) {
      const groupedData = groupNumbersByBetType(ticket.betTypes);
      itemsHtml = Object.entries(groupedData)
        .map(
          ([type, data]: [string, { numbers: string[]; amount: number }]) => {
            const processedNumbers = processNumbers(data.numbers);
            totalBetEntries += processedNumbers.length;
            const subtotal = processedNumbers.length * data.amount;
            totalAmountCalc += subtotal;
            return `
          <div class="bet-type">
            <div class="bet-type-header">
              ${getBetTypeName(type)} - ${data.amount.toLocaleString()} บาท/เลข
            </div>
            <div class="number-group">
              ${processedNumbers
                .map(
                  (num: string) => `
                <span class="number">${num}</span>
              `
                )
                .join("")}
            </div>
            <div class="bet-summary">
              ${
                processedNumbers.length
              } เลข × ${data.amount.toLocaleString()} บาท = ${subtotal.toLocaleString()} บาท
            </div>
          </div>
        `;
          }
        )
        .join("");
    } else if (ticket.numbers && ticket.numbers.length > 0) {
      const processedNumbers = processNumbers(ticket.numbers);
      totalBetEntries = processedNumbers.length;
      totalAmountCalc = ticket.betAmount * processedNumbers.length;
      itemsHtml = `
        <div class="bet-type">
          <div class="bet-type-header">รายการแทงทั่วไป - ${ticket.betAmount.toLocaleString()} บาท/เลข</div>
          <div class="number-group">
            ${processedNumbers
              .map(
                (num: string) => `
              <span class="number">${num}</span>
            `
              )
              .join("")}
          </div>
          <div class="bet-summary">
            ${totalBetEntries} เลข × ${ticket.betAmount.toLocaleString()} บาท = ${totalAmountCalc.toLocaleString()} บาท
          </div>
        </div>
      `;
    }

    // สร้าง HTML สำหรับพิมพ์
    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>MG Lottery - โพยหวย</title>
          <style>
            @page { 
              size: 80mm 297mm; 
              margin: 0; 
              padding: 0;
            }
            @media print {
              body { 
                width: 80mm;
                margin: 0;
                padding: 0;
              }
              .content {
                padding: 10px;
              }
            }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              margin: 0;
              padding: 0;
              width: 80mm;
              color: #000;
              background: #fff;
            }
            .content {
              padding: 10px;
            }
            .header { 
              text-align: center; 
              margin-bottom: 10px;
              padding: 10px;
              background: #f8f9fa;
              border-bottom: 1px dashed #dee2e6;
            }
            .header h1 { 
              font-size: 24px; 
              margin: 0 0 5px 0;
              color: #1a365d;
            }
            .header-info {
              font-size: 12px;
              color: #4a5568;
              margin-bottom: 5px;
            }
            .divider { 
              border-top: 1px dashed #000; 
              margin: 10px 0; 
            }
            .info { 
              margin: 10px 0;
              font-size: 14px;
            }
            .info-item {
              margin: 5px 0;
              display: flex;
              justify-content: space-between;
            }
            .bet-type {
              background: #f8f9fa;
              border: 1px solid #e2e8f0;
              border-radius: 4px;
              margin: 10px 0;
              padding: 8px;
            }
            .bet-type-header {
              font-weight: bold;
              margin-bottom: 8px;
              color: #2d3748;
              font-size: 14px;
            }
            .number-group {
              display: flex;
              flex-wrap: wrap;
              gap: 4px;
              margin: 8px 0;
            }
            .number {
              background: #fff;
              border: 1px solid #cbd5e0;
              padding: 4px 8px;
              border-radius: 4px;
              font-family: monospace;
              font-size: 14px;
            }
            .bet-summary {
              text-align: right;
              font-size: 12px;
              color: #4a5568;
              margin-top: 8px;
              padding-top: 8px;
              border-top: 1px dashed #e2e8f0;
            }
            .summary {
              background: #f8f9fa;
              padding: 10px;
              border-radius: 4px;
              margin: 10px 0;
            }
            .summary-item {
              display: flex;
              justify-content: space-between;
              margin: 5px 0;
              font-size: 14px;
            }
            .summary-total {
              font-weight: bold;
              font-size: 16px;
              color: #2d3748;
              border-top: 1px solid #e2e8f0;
              padding-top: 8px;
              margin-top: 8px;
            }
            .qr-code {
              text-align: center;
              margin: 15px 0;
            }
            .qr-code img {
              max-width: 150px;
              height: auto;
            }
            .footer {
              text-align: center;
              margin-top: 15px;
              padding: 10px;
              border-top: 1px dashed #e2e8f0;
              font-size: 12px;
              color: #4a5568;
            }
            .special-note {
              background: #ebf8ff;
              color: #2c5282;
              padding: 8px;
              border-radius: 4px;
              margin: 10px 0;
              font-size: 12px;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div class="content">
            <div class="header">
              <h1>MG LOTTERY</h1>
              <div class="header-info">${ticket.lotteryName}</div>
              <div class="header-info">สาขา: สำนักงานใหญ่</div>
            </div>

            <div class="info">
              <div class="info-item">
                <span>วันที่:</span>
                <span>${formatThaiDate(ticket.drawDate)}</span>
              </div>
              <div class="info-item">
                <span>เวลา:</span>
                <span>${ticket.drawTime}</span>
              </div>
              <div class="info-item">
                <span>Order ID:</span>
                <span style="font-family: monospace;">${ticket.orderId}</span>
              </div>
              <div class="info-item">
                <span>วันที่พิมพ์:</span>
                <span>${format(new Date(), "dd/MM/yyyy HH:mm:ss")}</span>
              </div>
            </div>

            <div class="divider"></div>

            <div style="text-align: center; font-weight: bold; margin: 10px 0;">
              รายการแทง
            </div>

            ${itemsHtml}

            <div class="summary">
              <div class="summary-item">
                <span>จำนวนรายการแทง:</span>
                <span>${totalBetEntries} เลข</span>
              </div>
              <div class="summary-item">
                <span>ยอดรวม:</span>
                <span>${totalAmountCalc.toLocaleString()} บาท</span>
              </div>
              <div class="summary-item summary-total">
                <span>เงินรางวัลที่อาจได้:</span>
                <span>${ticket.potentialWinnings.toLocaleString()} บาท</span>
              </div>
            </div>

            ${
              ticket.specialNote
                ? `
              <div class="special-note">
                ${ticket.specialNote}
              </div>
            `
                : ""
            }

            <div class="qr-code">
              <img src="${qrCodeUrl}" alt="QR Code" />
              <div style="font-size: 10px; color: #666; margin-top: 5px;">
                สแกนเพื่อตรวจสอบตั๋ว
              </div>
            </div>

            <div class="footer">
              <div>ขอให้โชคดี!</div>
              <div style="font-size: 10px; margin-top: 5px;">
                พิมพ์เมื่อ: ${format(new Date(), "dd/MM/yyyy HH:mm:ss")}
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    // ใส่เนื้อหาลงใน iframe
    const frameDoc = printFrame.contentWindow?.document;
    if (frameDoc) {
      frameDoc.open();
      frameDoc.write(printContent);
      frameDoc.close();

      // รอให้รูปภาพโหลดเสร็จ
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // สั่งพิมพ์
      printFrame.contentWindow?.print();

      // ลบ iframe หลังจากพิมพ์เสร็จ
      setTimeout(() => {
        document.body.removeChild(printFrame);
      }, 1000);
    }
  } catch (error) {
    console.error("Error printing ticket on PC:", error);
    alert("เกิดข้อผิดพลาดในการพิมพ์: " + (error as Error).message);
  }
};

// ปรับปรุงฟังก์ชัน printTicketOnPOS
const printTicketOnPOS = async (ticket: LotteryTicket) => {
  try {
    // ฟังก์ชันแปลงข้อมูลตัวเลขให้เป็น string ที่ถูกต้อง
    const processNumbers = (numbers: any[]) => {
      return numbers
        .map((num) => {
          if (typeof num === "string") return num;
          if (typeof num === "object" && num !== null) return num.number || "";
          return "";
        })
        .filter((num) => num !== "");
    };

    // สร้างข้อความสำหรับพิมพ์
    const printContent: PrintContentItem[] = [
      {
        type: "text",
        content: "     MG LOTTERY     ",
        align: "center",
        size: 24,
        weight: "bold",
      },
      { type: "text", content: "==================", align: "center" },
      {
        type: "text",
        content: ticket.lotteryName,
        align: "center",
        size: 20,
        weight: "bold",
      },
      { type: "text", content: "สาขา: สำนักงานใหญ่", align: "center" },
      { type: "text", content: "------------------", align: "center" },
      {
        type: "text",
        content: `วันที่: ${formatThaiDate(ticket.drawDate)}`,
        align: "left",
      },
      { type: "text", content: `เวลา: ${ticket.drawTime}`, align: "left" },
      {
        type: "text",
        content: `Order ID: ${ticket.orderId}`,
        align: "left",
        font: "monospace",
      },
      { type: "text", content: "------------------", align: "center" },
      {
        type: "text",
        content: "รายการที่แทง:",
        align: "center",
        weight: "bold",
      },
    ];

    let totalBetEntries = 0;
    let totalAmountCalc = 0;

    if (ticket.betTypes && ticket.betTypes.length > 0) {
      const groupedBetTypes = groupNumbersByBetType(ticket.betTypes);
      Object.entries(groupedBetTypes).forEach(
        ([type, data]: [string, { numbers: string[]; amount: number }]) => {
          const processedNumbers = processNumbers(data.numbers);
          totalBetEntries += processedNumbers.length;
          const subtotal = processedNumbers.length * data.amount;
          totalAmountCalc += subtotal;

          printContent.push(
            { type: "text", content: "", align: "center" },
            {
              type: "text",
              content: `${getBetTypeName(type)}`,
              align: "left",
              weight: "bold",
            },
            { type: "text", content: `${data.amount} บาท/เลข`, align: "left" }
          );

          // แบ่งกลุ่มตัวเลขเป็นแถวละ 5 ตัว
          const chunks = processedNumbers.reduce(
            (acc: string[][], num: string, i: number) => {
              const chunkIndex = Math.floor(i / 5);
              if (!acc[chunkIndex]) acc[chunkIndex] = [];
              acc[chunkIndex].push(num);
              return acc;
            },
            []
          );

          chunks.forEach((chunk: string[]) => {
            printContent.push({
              type: "text",
              content: chunk.join("  "),
              align: "center",
              size: 20,
              font: "monospace",
            });
          });

          printContent.push({
            type: "text",
            content: `${processedNumbers.length} เลข × ${
              data.amount
            } = ${subtotal.toLocaleString()} บาท`,
            align: "right",
            size: 12,
          });
        }
      );
    } else if (ticket.numbers && ticket.numbers.length > 0) {
      const processedNumbers = processNumbers(ticket.numbers);
      totalBetEntries = processedNumbers.length;
      totalAmountCalc = ticket.betAmount * processedNumbers.length;

      printContent.push(
        { type: "text", content: "", align: "center" },
        {
          type: "text",
          content: `รายการแทงทั่วไป - ${ticket.betAmount} บาท/เลข`,
          align: "left",
          weight: "bold",
        }
      );

      const chunks = processedNumbers.reduce(
        (acc: string[][], num: string, i: number) => {
          const chunkIndex = Math.floor(i / 5);
          if (!acc[chunkIndex]) acc[chunkIndex] = [];
          acc[chunkIndex].push(num);
          return acc;
        },
        []
      );

      chunks.forEach((chunk: string[]) => {
        printContent.push({
          type: "text",
          content: chunk.join("  "),
          align: "center",
          size: 20,
          font: "monospace",
        });
      });

      printContent.push({
        type: "text",
        content: `${totalBetEntries} เลข × ${
          ticket.betAmount
        } = ${totalAmountCalc.toLocaleString()} บาท`,
        align: "right",
        size: 12,
      });
    }

    // เพิ่มสรุปรายการ
    printContent.push(
      { type: "text", content: "------------------", align: "center" },
      { type: "text", content: "สรุปรายการ", align: "center", weight: "bold" },
      {
        type: "text",
        content: `จำนวนรายการแทง: ${totalBetEntries} เลข`,
        align: "left",
      },
      {
        type: "text",
        content: `ยอดรวม: ${totalAmountCalc.toLocaleString()} บาท`,
        align: "left",
        weight: "bold",
      },
      {
        type: "text",
        content: `รางวัลที่อาจได้: ${ticket.potentialWinnings.toLocaleString()} บาท`,
        align: "left",
        weight: "bold",
      }
    );

    // เพิ่มโน้ตพิเศษ (ถ้ามี)
    if (ticket.specialNote) {
      printContent.push(
        { type: "text", content: "------------------", align: "center" },
        { type: "text", content: ticket.specialNote, align: "center", size: 12 }
      );
    }

    // เพิ่ม QR Code
    printContent.push(
      { type: "text", content: "------------------", align: "center" },
      {
        type: "qr",
        content: JSON.stringify({
          ticketId: ticket.id,
          orderId: ticket.orderId,
          timestamp: new Date().toISOString(),
        }),
        align: "center",
        size: 200,
      },
      {
        type: "text",
        content: "สแกนเพื่อตรวจสอบตั๋ว",
        align: "center",
        size: 12,
      }
    );

    // ส่วนท้าย
    printContent.push(
      { type: "text", content: "------------------", align: "center" },
      { type: "text", content: "ขอให้โชคดี!", align: "center", weight: "bold" },
      {
        type: "text",
        content: `พิมพ์เมื่อ: ${format(new Date(), "dd/MM/yyyy HH:mm:ss")}`,
        align: "center",
        size: 10,
      },
      { type: "text", content: "\\n\\n", align: "center" } // เว้นบรรทัดท้ายกระดาษ
    );

    // เรียกใช้ SUNMI Print Service
    if (window.android?.printReceipt) {
      await window.android.printReceipt(JSON.stringify(printContent));
    } else {
      console.log(
        "POS Print Content (Fallback):",
        JSON.stringify(printContent, null, 2)
      );
      throw new Error("ไม่พบบริการพิมพ์ใบเสร็จ (Android)");
    }
  } catch (error) {
    console.error("Error printing ticket on POS:", error);
    alert("เกิดข้อผิดพลาดในการพิมพ์: " + (error as Error).message);
  }
};

export default function LotteryTicketsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useMobile();
  const { currentUser } = useAuthRequired();

  // เพิ่ม state สำหรับการโหลดข้อมูลเพิ่มเติม
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 10;

  // สถานะสำหรับการค้นหาและกรอง
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<LotteryTicket | null>(
    null
  );
  const [showTicketDetails, setShowTicketDetails] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  // เพิ่ม state สำหรับข้อมูลจาก API
  const [tickets, setTickets] = useState<LotteryTicket[]>([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [loadingError, setLoadingError] = useState<string | null>(null);

  // เพิ่ม state สำหรับกลุ่มหวย
  const [categories, setCategories] = useState<LotteryCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  // เพิ่ม ref สำหรับ PDF content
  const pdfContentRef = useRef<HTMLDivElement>(null);

  // ฟังก์ชันดึงข้อมูลกลุ่มหวยจาก API
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      const response = await betService.getCategories();

      if (response.success && response.data) {
        setCategories(response.data.categories);
        console.log(
          "✅ โหลดกลุ่มหวยสำเร็จ:",
          response.data.categories.length,
          "กลุ่ม"
        );
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      // ใช้ fallback categories ถ้าไม่สามารถดึงจากฐานข้อมูลได้
      setCategories([
        {
          id: "all",
          name: { th: "ทั้งหมด", en: "All" },
          sortOrder: 0,
          itemsCount: 0,
        },
      ]);
    } finally {
      setCategoriesLoading(false);
    }
  };

  // ฟังก์ชันดึงข้อมูลโพยหวยจาก API
  const fetchTickets = async (pageNum: number = 1, reset: boolean = false) => {
    try {
      setIsLoading(true);
      setLoadingError(null);

      // ใช้ userId จาก currentUser ที่ได้จาก JWT
      const userId = currentUser?.id;

      if (!userId) {
        setLoadingError("ไม่พบข้อมูล User ID");
        return;
      }

      const response = await betService.getLotteryTickets(
        userId,
        pageNum,
        ITEMS_PER_PAGE,
        selectedStatus === "all" ? undefined : selectedStatus,
        searchQuery || undefined,
        selectedType === "all" ? undefined : selectedType
      );

      if (response.success && response.data) {
        const newTickets = response.data.tickets;

        if (reset || pageNum === 1) {
          setTickets(newTickets);
        } else {
          setTickets((prev) => [...prev, ...newTickets]);
        }

        setTotalTickets(response.data.pagination.total);
        setHasMore(
          response.data.pagination.current < response.data.pagination.pages
        );
        setPage(pageNum);
      } else {
        setLoadingError(response.message || "ไม่สามารถโหลดข้อมูลโพยหวยได้");
      }
    } catch (error) {
      console.error("Error fetching tickets:", error);
      setLoadingError("เกิดข้อผิดพลาดในการโหลดข้อมูล");
      // ใช้ array ว่างแทนเมื่อไม่สามารถดึงข้อมูลได้
      setTickets([]);
      setTotalTickets(0);
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect สำหรับโหลดกลุ่มหวยเมื่อ component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // useEffect สำหรับโหลดข้อมูลเมื่อ component mount และเมื่อ filter เปลี่ยน
  useEffect(() => {
    const timeoutId = setTimeout(
      () => {
        fetchTickets(1, true);
      },
      searchQuery ? 500 : 0
    ); // debounce search input

    return () => clearTimeout(timeoutId);
  }, [selectedStatus, searchQuery, selectedType]);

  // ฟังก์ชันโหลดข้อมูลเพิ่มเติม
  const loadMore = async () => {
    if (!hasMore || isLoading) return;

    try {
      await fetchTickets(page + 1, false);
    } catch (error) {
      console.error("Error loading more tickets:", error);
    }
  };

  // ข้อมูลตั๋วหลังจากที่ Backend กรองแล้ว - ไม่ต้องกรองซ้อน
  const filteredTickets = useMemo(() => {
    // Backend ได้กรองตาม category parameter แล้ว ดังนั้นใช้ข้อมูลที่ได้รับตรงๆ
    return tickets || [];
  }, [tickets]);

  // จัดกลุ่มตั๋วตาม tab
  const ticketsByTab = useMemo(() => {
    const grouped: Record<string, LotteryTicket[]> = {
      all: filteredTickets,
      pending: filteredTickets.filter(
        (t) => t.status === "pending" || t.status === "open"
      ),
      completed: filteredTickets.filter(
        (t) => t.status === "closed" || t.status === "completed"
      ),
      won: filteredTickets.filter((t) => t.winStatus === "won"),
    };
    return grouped;
  }, [filteredTickets]);

  // แสดง confetti เมื่อดูตั๋วที่ถูกรางวัล
  useEffect(() => {
    if (selectedTicket?.winStatus === "won" && showTicketDetails) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => {
        return Math.random() * (max - min) + min;
      };

      const interval: any = setInterval(() => {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);

        // ยิง confetti จากทั้งซ้ายและขวา
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [selectedTicket, showTicketDetails]);

  // แสดงรายละเอียดตั๋ว
  const handleViewTicketDetails = (ticket: LotteryTicket) => {
    setSelectedTicket(ticket);
    setShowTicketDetails(true);
  };

  // สลับการแสดงรายละเอียดตั๋ว
  const toggleExpandTicket = (ticketId: string) => {
    if (expandedTicketId === ticketId) {
      setExpandedTicketId(null);
    } else {
      setExpandedTicketId(ticketId);
    }
  };

  // ปิดหน้าต่างรายละเอียดตั๋ว
  const closeTicketDetails = () => {
    setShowTicketDetails(false);
    setSelectedTicket(null);
  };

  // ปรับปรุงฟังก์ชันสำหรับบันทึก PDF
  const handleDownloadPDF = async (ticket: LotteryTicket) => {
    if (!pdfContentRef.current) return;

    try {
      setIsLoading(true);

      // สร้าง QR Code
      const qrData = {
        ticketId: ticket.id,
        lotteryName: ticket.lotteryName,
        drawDate: ticket.drawDate,
        numbers: ticket.numbers,
        timestamp: new Date().toISOString(),
      };
      const qrCodeDataUrl = await generateQRCode(JSON.stringify(qrData));

      // แปลง HTML เป็นรูปภาพ
      const canvas = await html2canvas(pdfContentRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        onclone: (document) => {
          // ปรับขนาดตัวอักษรให้ใหญ่ขึ้นเพื่อความชัดเจนใน PDF
          const element = document.getElementById("pdf-content");
          if (element) {
            element.style.fontSize = "16px";
          }
        },
      });

      // สร้าง PDF
      const pdf = new jsPDF({
        format: "a4",
        unit: "mm",
        orientation: "portrait",
      });

      // เพิ่มข้อมูลเมตา
      pdf.setProperties({
        title: `โพยหวย ${ticket.lotteryName}`,
        subject: `งวดวันที่ ${formatThaiDate(ticket.drawDate)}`,
        author: "MG Lottery",
        keywords: "lottery ticket, หวย, โพยหวย",
        creator: "MG Lottery System",
      });

      // คำนวณขนาดเพื่อให้พอดีกับหน้า A4
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10; // ระยะขอบ 10mm

      // เพิ่มส่วนหัว
      pdf.setFillColor(59, 130, 246); // bg-blue-500
      pdf.rect(0, 0, pageWidth, 15, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.text("MG LOTTERY", margin, 10);

      // เพิ่มวันที่และเวลาที่ออก PDF
      pdf.setTextColor(128, 128, 128);
      pdf.setFontSize(8);
      const now = new Date();
      const dateStr = format(now, "dd/MM/yyyy HH:mm:ss");
      pdf.text(`Generated: ${dateStr}`, pageWidth - margin - 50, 10);

      // คำนวณขนาดรูปภาพหลัก
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // เพิ่มรูปภาพหลัก
      const imgData = canvas.toDataURL("image/png");
      pdf.addImage(imgData, "PNG", margin, 20, imgWidth, imgHeight);

      // เพิ่ม QR Code
      const qrSize = 30;
      pdf.addImage(
        qrCodeDataUrl,
        "PNG",
        pageWidth - margin - qrSize,
        pageHeight - margin - qrSize,
        qrSize,
        qrSize
      );

      // เพิ่มส่วนท้าย
      const footerY = pageHeight - margin;
      pdf.setTextColor(128, 128, 128);
      pdf.setFontSize(8);
      pdf.text("Generated by MG Lottery System", margin, footerY);
      pdf.text(`Ticket ID: ${ticket.id}`, pageWidth - margin - 30, footerY);

      // เพิ่มเส้นคั่น
      pdf.setDrawColor(200, 200, 200);
      pdf.line(margin, footerY - 2, pageWidth - margin, footerY - 2);

      // สร้างชื่อไฟล์
      const fileName = `MG-lottery-ticket-${ticket.id}-${format(
        new Date(ticket.drawDate),
        "dd-MM-yyyy"
      )}.pdf`;

      // บันทึก PDF
      pdf.save(fileName);

      alert("ดาวน์โหลด PDF สำเร็จ");
    } catch (error) {
      console.error("Error downloading PDF:", error);
      alert("เกิดข้อผิดพลาดในการดาวน์โหลด PDF");
    } finally {
      setIsLoading(false);
    }
  };

  // เพิ่มฟังก์ชันสำหรับแชร์
  const handleShare = async (ticket: LotteryTicket) => {
    try {
      // สร้าง URL สำหรับแชร์
      const shareUrl = `${window.location.origin}/lottery-tickets/${ticket.id}`;

      // ข้อความสำหรับแชร์
      const shareText = `ดูโพยหวยของฉัน: ${
        ticket.lotteryName
      } งวดวันที่ ${formatThaiDate(ticket.drawDate)}`;

      // ตรวจสอบว่าเบราว์เซอร์รองรับ Web Share API หรือไม่
      if (navigator.share) {
        await navigator.share({
          title: "แชร์โพยหวย",
          text: shareText,
          url: shareUrl,
        });
      } else {
        // ถ้าไม่รองรับ Web Share API ให้คัดลอกลิงก์แทน
        await navigator.clipboard.writeText(shareUrl);
        alert("คัดลอกลิงก์สำหรับแชร์แล้ว");
      }
    } catch (error) {
      console.error("Error sharing:", error);
      if (error instanceof Error && error.name !== "AbortError") {
        alert("เกิดข้อผิดพลาดในการแชร์");
      }
    }
  };

  // ฟังก์ชันหลักสำหรับการพิมพ์
  const handlePrint = async (ticket: LotteryTicket) => {
    try {
      setIsLoading(true);

      // ตรวจสอบว่าอยู่ใน Android WebView หรือไม่
      const isAndroidWebView =
        /Android/.test(navigator.userAgent) && /wv/.test(navigator.userAgent);

      if (isAndroidWebView) {
        await printTicketOnPOS(ticket);
      } else {
        await printTicketOnPC(ticket);
      }
    } catch (error) {
      console.error("Error printing ticket:", error);
      alert("เกิดข้อผิดพลาดในการพิมพ์: " + (error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="flex flex-col space-y-6">
        {/* ส่วนหัว */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-900">
              โพยหวยของฉัน
            </h1>
            <p className="text-gray-600 mt-1">
              ดูรายการโพยหวยและตรวจสอบผลรางวัล
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Button
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex-1 sm:flex-none"
              onClick={() => router.push("/lottery-results")}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              ดูผลหวยล่าสุด
            </Button>
          </div>
        </div>

        {/* แสดง Loading Error */}
        {loadingError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
              <span className="text-red-700">{loadingError}</span>
            </div>
            <Button
              onClick={() => fetchTickets(1, true)}
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              ลองใหม่
            </Button>
          </div>
        )}

        {/* ย้ายส่วนสรุปมาไว้ตรงนี้ */}
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="font-medium text-blue-800">สรุปโพยหวยทั้งหมด</h3>
            </div>

            <div className="flex items-center mb-4 md:mb-0">
              <Button
                onClick={() => fetchTickets(1, true)}
                size="sm"
                variant="outline"
                className="border-blue-200 text-blue-700 hover:bg-blue-50"
                disabled={isLoading}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-1 ${isLoading ? "animate-spin" : ""}`}
                />
                รีเฟรช
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500 mb-1">ตั๋วทั้งหมด</p>
                <p className="text-lg font-bold text-blue-900">
                  {totalTickets}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500 mb-1">ตัวเลขทั้งหมด</p>
                <p className="text-lg font-bold text-blue-900">
                  {filteredTickets.reduce(
                    (sum, ticket) => sum + (ticket.numbers?.length || 0),
                    0
                  )}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500 mb-1">ยอดรวม</p>
                <p className="text-lg font-bold text-blue-900">
                  ฿
                  {filteredTickets
                    .reduce(
                      (sum, ticket) =>
                        sum +
                        (ticket.betAmount || 0) * (ticket.numbers?.length || 0),
                      0
                    )
                    .toLocaleString()}
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500 mb-1">รางวัลที่อาจได้</p>
                <p className="text-lg font-bold text-green-700">
                  ฿
                  {filteredTickets
                    .reduce(
                      (sum, ticket) => sum + (ticket.potentialWinnings || 0),
                      0
                    )
                    .toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ส่วนค้นหาและกรอง */}
        <div className="bg-white rounded-xl shadow-md border border-blue-100 p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="ค้นหาตามชื่อหวย"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-blue-200 focus:border-blue-500 h-10"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="appearance-none w-full bg-white border border-blue-200 rounded-md pl-3 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={categoriesLoading}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name.th || category.name.en}
                      {category.itemsCount > 0 && ` (${category.itemsCount})`}
                    </option>
                  ))}
                </select>
                <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="appearance-none w-full bg-white border border-blue-200 rounded-md pl-3 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {TICKET_STATUSES.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.name}
                    </option>
                  ))}
                </select>
                <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* แท็บสำหรับแสดงตั๋วตามสถานะ */}
        <Tabs
          defaultValue="all"
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid grid-cols-4 mb-4 bg-blue-50 p-1 rounded-lg">
            <TabsTrigger
              value="all"
              className={cn(
                "rounded-md data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm",
                "transition-all duration-200"
              )}
            >
              ทั้งหมด ({ticketsByTab.all.length})
            </TabsTrigger>
            <TabsTrigger
              value="pending"
              className={cn(
                "rounded-md data-[state=active]:bg-white data-[state=active]:text-amber-700 data-[state=active]:shadow-sm",
                "transition-all duration-200"
              )}
            >
              รอผล ({ticketsByTab.pending.length})
            </TabsTrigger>
            <TabsTrigger
              value="completed"
              className={cn(
                "rounded-md data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm",
                "transition-all duration-200"
              )}
            >
              ออกผลแล้ว ({ticketsByTab.completed.length})
            </TabsTrigger>
            <TabsTrigger
              value="won"
              className={cn(
                "rounded-md data-[state=active]:bg-white data-[state=active]:text-green-700 data-[state=active]:shadow-sm",
                "transition-all duration-200"
              )}
            >
              ถูกรางวัล ({ticketsByTab.won.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-0">
            <TicketList
              tickets={ticketsByTab.all}
              expandedTicket={expandedTicketId}
              toggleExpandTicket={toggleExpandTicket}
              onViewDetails={handleViewTicketDetails}
            />
          </TabsContent>

          <TabsContent value="pending" className="mt-0">
            <TicketList
              tickets={ticketsByTab.pending}
              expandedTicket={expandedTicketId}
              toggleExpandTicket={toggleExpandTicket}
              onViewDetails={handleViewTicketDetails}
            />
          </TabsContent>

          <TabsContent value="completed" className="mt-0">
            <TicketList
              tickets={ticketsByTab.completed}
              expandedTicket={expandedTicketId}
              toggleExpandTicket={toggleExpandTicket}
              onViewDetails={handleViewTicketDetails}
            />
          </TabsContent>

          <TabsContent value="won" className="mt-0">
            <TicketList
              tickets={ticketsByTab.won}
              expandedTicket={expandedTicketId}
              toggleExpandTicket={toggleExpandTicket}
              onViewDetails={handleViewTicketDetails}
            />
          </TabsContent>
        </Tabs>

        {/* Load More Button */}
        {hasMore && !isLoading && (
          <div className="flex justify-center mt-6">
            <Button
              onClick={loadMore}
              variant="outline"
              className="border-blue-200 text-blue-700 hover:bg-blue-50"
            >
              โหลดเพิ่มเติม
            </Button>
          </div>
        )}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-center items-center py-8">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-blue-600 font-medium">กำลังโหลด...</span>
            </div>
          </div>
        )}

        {/* No More Data */}
        {!hasMore && filteredTickets.length > 0 && !isLoading && (
          <div className="text-center py-8 text-gray-500">
            <p>แสดงโพยหวยทั้งหมดแล้ว</p>
          </div>
        )}
      </div>

      {/* Modal แสดงรายละเอียดตั๋ว */}
      {showTicketDetails && selectedTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
            {/* ส่วนเนื้อหาสำหรับ PDF */}
            <div ref={pdfContentRef} id="pdf-content">
              <div
                className={cn(
                  "h-2 w-full rounded-t-xl",
                  getLotteryTypeColor(selectedTicket.lotteryType)
                )}
              ></div>

              <div className="p-6">
                <div className="mb-4 flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full overflow-hidden mr-3 border-2 border-blue-200 flex items-center justify-center bg-blue-50">
                      <Image
                        src={
                          getLotteryFlag(selectedTicket.lotteryType) ||
                          "/placeholder.svg"
                        }
                        alt={selectedTicket.lotteryName}
                        width={32}
                        height={24}
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-blue-900">
                        {selectedTicket.lotteryName}
                      </h2>
                      <div className="flex items-center text-gray-600 text-sm space-x-2">
                        <span className="inline-flex items-center">
                          <Calendar className="h-3.5 w-3.5 mr-1" />
                          {formatThaiDate(selectedTicket.drawDate)}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center">
                          <Clock className="h-3.5 w-3.5 mr-1" />
                          {selectedTicket.drawTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <Badge
                      className={cn(
                        "px-3 py-1 text-sm font-medium flex items-center gap-1 rounded-full transition-colors",
                        "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                        getStatusColor(
                          selectedTicket.status,
                          selectedTicket.winStatus,
                          (selectedTicket as any).betResult,
                          (selectedTicket as any).betRefund
                        )
                      )}
                    >
                      {getStatusIcon(
                        selectedTicket.status,
                        selectedTicket.winStatus,
                        (selectedTicket as any).betResult,
                        (selectedTicket as any).betRefund
                      )}
                      <span>
                        {getStatusText(
                          selectedTicket.status,
                          selectedTicket.winStatus,
                          (selectedTicket as any).betResult,
                          (selectedTicket as any).betRefund
                        )}
                      </span>
                    </Badge>
                    <div className="text-xs text-gray-500">
                      Order ID:{" "}
                      <span className="font-mono font-medium">
                        {selectedTicket.orderId}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-b border-gray-200 py-4 mb-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center">
                      <Ticket className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="font-medium text-gray-700">
                        รายละเอียดตั๋ว
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-700 border-blue-200"
                    >
                      {selectedTicket.betType}
                    </Badge>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">
                    รายการที่แทง ({selectedTicket.numbers.length} ตัวเลข)
                  </h3>

                  {/* แสดงตัวเลขตามประเภทการแทง */}
                  <div className="space-y-4">
                    {Object.entries(
                      groupNumbersByBetType(selectedTicket.betTypes)
                    ).length > 0 ? (
                      Object.entries(
                        groupNumbersByBetType(selectedTicket.betTypes)
                      ).map(([type, data]) => {
                        // ปรับปรุงตรรกะการแยกเลข
                        const betNumbers = (data.numbers as any[]).map((n) =>
                          typeof n === "string"
                            ? { number: n, isWinning: undefined }
                            : n
                        ) as { number: string; isWinning?: boolean }[];

                        const winningNumbers = betNumbers.filter(
                          (n) => n.isWinning === true
                        );
                        const losingNumbers =
                          selectedTicket.winStatus === "lost"
                            ? betNumbers
                            : betNumbers.filter((n) => n.isWinning !== true);

                        // data.numbers จาก groupNumbersByBetType เป็น string[] อยู่แล้ว
                        const pendingNumbers =
                          selectedTicket.winStatus === "pending"
                            ? data.numbers
                            : [];
                        const cancelledNumbers =
                          selectedTicket.winStatus === "cancelled"
                            ? data.numbers
                            : [];

                        return (
                          <div key={type} className="space-y-2">
                            <h4 className="text-xs font-medium text-gray-500">
                              {getBetTypeName(type)} ({data.numbers.length}{" "}
                              ตัวเลข) - {data.amount} บาท/เลข
                            </h4>

                            {/* แสดงเลขที่ถูกรางวัล */}
                            {winningNumbers.length > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-medium text-green-700">
                                    เลขที่ถูกรางวัล ({winningNumbers.length}{" "}
                                    ตัวเลข)
                                  </h4>
                                  <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <CheckCircle className="w-3 h-3" />
                                    ถูกรางวัล
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {winningNumbers.map((betNum, idx) => (
                                    <div
                                      key={idx}
                                      className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-green-500 to-green-600 animate-pulse"
                                    >
                                      {betNum.number}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* แสดงเลขที่ไม่ถูกรางวัล */}
                            {losingNumbers.length > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-medium text-red-700">
                                    เลขที่ไม่ถูกรางวัล ({losingNumbers.length}{" "}
                                    ตัวเลข)
                                  </h4>
                                  <span className="text-xs text-red-600 font-medium bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <XCircle className="w-3 h-3" />
                                    ไม่ถูกรางวัล
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {losingNumbers.map((betNum, idx) => (
                                    <div
                                      key={idx}
                                      className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-red-500 to-red-600"
                                    >
                                      {betNum.number}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* แสดงเลขที่รอผล */}
                            {pendingNumbers.length > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-medium text-blue-700">
                                    เลขที่รอผล ({pendingNumbers.length} ตัวเลข)
                                  </h4>
                                  <span className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    รอผล
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {pendingNumbers.map((numStr, idx) => (
                                    <div
                                      key={idx}
                                      className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-yellow-400 to-yellow-500"
                                    >
                                      {numStr}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* แสดงเลขที่ถูกยกเลิก */}
                            {cancelledNumbers.length > 0 && (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-medium text-gray-500">
                                    เลขที่ถูกยกเลิก ({cancelledNumbers.length}{" "}
                                    ตัวเลข)
                                  </h4>
                                  <span className="text-xs text-gray-600 font-medium bg-gray-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <XCircle className="w-3 h-3" />
                                    ยกเลิก
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {cancelledNumbers.map((numStr, idx) => (
                                    <div
                                      key={idx}
                                      className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-gray-500 to-gray-600"
                                    >
                                      {numStr}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      // กรณีไม่มี betTypes ให้แสดงตัวเลขแบบแยกประเภท
                      <div className="space-y-2">
                        <h4 className="text-xs font-medium text-gray-500">
                          {selectedTicket.betType} (
                          {selectedTicket.numbers.length} ตัวเลข) -{" "}
                          {selectedTicket.betAmount} บาท/เลข
                        </h4>

                        {/* แยกเลขที่ถูกและไม่ถูกรางวัล */}
                        {(() => {
                          // allBetNumbers ถูกสร้างอย่างถูกต้องแล้ว
                          const allBetNumbers = (
                            selectedTicket.numbers as any[]
                          ).map((n) =>
                            typeof n === "string"
                              ? { number: n, isWinning: undefined }
                              : n
                          ) as { number: string; isWinning?: boolean }[];

                          const winningNumbers = allBetNumbers.filter(
                            (n) => n.isWinning === true
                          );
                          const losingNumbers =
                            selectedTicket.winStatus === "lost"
                              ? allBetNumbers
                              : allBetNumbers.filter(
                                  (n) => n.isWinning !== true
                                );

                          // pendingNumbers และ cancelledNumbers ควรมาจาก allBetNumbers.map(n => n.number)
                          // เพื่อให้เป็น string[] สำหรับการแสดงผล
                          const pendingNumbers =
                            selectedTicket.winStatus === "pending"
                              ? allBetNumbers
                                  .filter(
                                    (n) =>
                                      n.isWinning === undefined ||
                                      n.isWinning === null
                                  )
                                  .map((n) => n.number)
                              : [];
                          const cancelledNumbers =
                            selectedTicket.winStatus === "cancelled"
                              ? allBetNumbers.map((n) => n.number) // ในกรณี cancelled อาจจะแสดงทุกเลขที่เป็นสีเทา
                              : [];

                          return (
                            <>
                              {/* แสดงเลขที่ถูกรางวัล */}
                              {winningNumbers.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-medium text-green-700">
                                      เลขที่ถูกรางวัล ({winningNumbers.length}{" "}
                                      ตัวเลข)
                                    </h4>
                                    <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <CheckCircle className="w-3 h-3" />
                                      ถูกรางวัล
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {winningNumbers.map((betNum, idx) => (
                                      <div
                                        key={idx}
                                        className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-green-500 to-green-600 animate-pulse"
                                      >
                                        {betNum.number}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* แสดงเลขที่ไม่ถูกรางวัล */}
                              {losingNumbers.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-medium text-red-700">
                                      เลขที่ไม่ถูกรางวัล ({losingNumbers.length}{" "}
                                      ตัวเลข)
                                    </h4>
                                    <span className="text-xs text-red-600 font-medium bg-red-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <XCircle className="w-3 h-3" />
                                      ไม่ถูกรางวัล
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {losingNumbers.map((betNum, idx) => (
                                      <div
                                        key={idx}
                                        className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-red-500 to-red-600"
                                      >
                                        {betNum.number}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* แสดงเลขที่รอผล */}
                              {pendingNumbers.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-medium text-blue-700">
                                      เลขที่รอผล ({pendingNumbers.length}{" "}
                                      ตัวเลข)
                                    </h4>
                                    <span className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      รอผล
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {pendingNumbers.map((numStr, idx) => (
                                      <div
                                        key={idx}
                                        className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-yellow-400 to-yellow-500"
                                      >
                                        {numStr}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* แสดงเลขที่ถูกยกเลิก */}
                              {cancelledNumbers.length > 0 && (
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <h4 className="text-xs font-medium text-gray-500">
                                      เลขที่ถูกยกเลิก ({cancelledNumbers.length}{" "}
                                      ตัวเลข)
                                    </h4>
                                    <span className="text-xs text-gray-600 font-medium bg-gray-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <XCircle className="w-3 h-3" />
                                      ยกเลิก
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {cancelledNumbers.map((numStr, idx) => (
                                      <div
                                        key={idx}
                                        className="px-3 py-1.5 rounded-md text-white font-medium text-sm shadow-sm bg-gradient-to-r from-gray-500 to-gray-600"
                                      >
                                        {numStr}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>

                {/* เพิ่มส่วนแสดงผลรางวัลจริง */}
                {selectedTicket.status === "completed" &&
                  selectedTicket.actualWinningNumbers && (
                    <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 mb-6 relative overflow-hidden">
                      {/* พื้นหลังลวดลาย */}
                      <div className="absolute inset-0 opacity-5">
                        <div
                          className="absolute inset-0 bg-repeat"
                          style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 0l10 10-10 10L0 10z' fill='%23000000' fill-opacity='0.1'/%3E%3C/svg%3E")`,
                            backgroundSize: "20px 20px",
                          }}
                        />
                      </div>

                      {/* เส้นประดับด้านบน */}
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200" />

                      {/* หัวข้อ */}
                      <div className="relative flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <div className="p-2 bg-amber-200 rounded-lg mr-3">
                            <Award className="h-6 w-6 text-amber-700" />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-amber-900">
                              ผลรางวัลประจำงวด
                            </h3>
                            <p className="text-sm text-amber-600">
                              {formatThaiDate(selectedTicket.drawDate)}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="bg-amber-100 text-amber-700 border-amber-200"
                        >
                          {selectedTicket.lotteryName}
                        </Badge>
                      </div>

                      {/* แสดงผลรางวัล */}
                      <div className="relative space-y-4">
                        {Object.entries(
                          selectedTicket.actualWinningNumbers
                        ).map(([type, numbers]) => (
                          <div
                            key={type}
                            className="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm transition-all hover:shadow-md"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center">
                                {type.includes("3") ? (
                                  <span className="text-lg font-bold text-amber-700">
                                    3
                                  </span>
                                ) : (
                                  <span className="text-lg font-bold text-amber-700">
                                    2
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="text-sm text-gray-600">
                                  {getBetTypeName(type)}
                                </p>
                                <div className="flex items-center mt-0.5">
                                  {(numbers as string[]).map((num, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center justify-center w-8 h-8 rounded bg-gradient-to-br from-amber-500 to-amber-600 text-white font-bold text-lg shadow-sm mx-0.5 first:ml-0"
                                    >
                                      {num}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center">
                              <div className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-sm font-medium">
                                {type.includes("run") ? "วิ่ง" : "ตรง"}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* ไอคอนประดับมุม */}
                      <div className="absolute bottom-2 right-2 opacity-10">
                        <Gift className="h-20 w-20 text-amber-500" />
                      </div>
                    </div>
                  )}

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-blue-700 mb-1">ราคาต่อตัวเลข</p>
                    <p className="text-lg font-bold text-blue-900">
                      ฿{selectedTicket.betAmount}
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3">
                    <p className="text-xs text-green-700 mb-1">ยอดรวมทั้งหมด</p>
                    <p className="text-lg font-bold text-green-900">
                      ฿
                      {selectedTicket.betAmount * selectedTicket.numbers.length}
                    </p>
                  </div>
                </div>

                {/* ส่วนแสดงเงินรางวัล */}
                <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-xl p-6 mb-6 relative overflow-hidden">
                  {/* พื้นหลังลวดลาย */}
                  <div className="absolute inset-0 opacity-5">
                    <div
                      className="absolute inset-0 bg-repeat"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10S0 15.523 0 10z' fill='%23000000' fill-opacity='0.1'/%3E%3C/svg%3E")`,
                        backgroundSize: "20px 20px",
                      }}
                    />
                  </div>

                  {/* เส้นประดับด้านบน */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-200 via-emerald-300 to-teal-200" />

                  {/* หัวข้อ */}
                  <div className="relative flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="p-2 bg-emerald-200 rounded-lg mr-3">
                        <Award className="h-6 w-6 text-emerald-700" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-emerald-900">
                          เงินรางวัลที่อาจได้รับ
                        </h3>
                        <p className="text-sm text-emerald-600">
                          คำนวณตามอัตราจ่ายมาตรฐาน
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* รายละเอียดการจ่ายเงินรางวัล */}
                  <div className="relative space-y-3">
                    {selectedTicket.betTypes &&
                      selectedTicket.betTypes.map(
                        (bet: BetType, index: number) => {
                          const potentialWinning =
                            calculatePotentialWinningsByType(
                              bet.type,
                              bet.amount
                            );
                          return (
                            <div
                              key={index}
                              className="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm transition-all hover:shadow-md"
                            >
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
                                  <span className="text-lg font-bold text-emerald-700">
                                    {bet.numbers.length}
                                  </span>
                                </div>
                                <div>
                                  <p className="text-sm text-gray-600">
                                    {getBetTypeName(bet.type)}
                                  </p>
                                  <p className="text-xs text-emerald-600">
                                    {bet.amount.toLocaleString()} บาท ×{" "}
                                    {bet.numbers.length} เลข
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-emerald-700">
                                  {potentialWinning.toLocaleString()} บาท
                                </div>
                                <div className="text-xs text-gray-500">
                                  อัตราจ่าย{" "}
                                  {calculatePotentialWinningsByType(
                                    bet.type,
                                    1
                                  ).toLocaleString()}{" "}
                                  เท่า
                                </div>
                              </div>
                            </div>
                          );
                        }
                      )}
                  </div>

                  {/* สรุปยอดรวม */}
                  <div className="relative mt-4 pt-4 border-t border-emerald-200">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-emerald-800 mb-1">
                          รวมเงินรางวัลที่อาจได้รับทั้งหมด
                        </p>
                        <p className="text-xs text-emerald-600">
                          จากการแทงทั้งหมด {selectedTicket.numbers.length} เลข
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-emerald-700">
                          ฿{selectedTicket.potentialWinnings.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ไอคอนประดับมุม */}
                  <div className="absolute bottom-2 right-2 opacity-10">
                    <TrendingUp className="h-20 w-20 text-emerald-500" />
                  </div>

                  {/* หมายเหตุ */}
                  <div className="relative mt-4 text-xs text-emerald-600 text-center">
                    * เงินรางวัลที่แสดงเป็นการคำนวณเบื้องต้น
                    อาจมีการเปลี่ยนแปลงตามเงื่อนไขและโปรโมชั่น
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50"
                  onClick={closeTicketDetails}
                >
                  ปิด
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50"
                  onClick={() => handlePrint(selectedTicket)}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      กำลังพิมพ์...
                    </>
                  ) : (
                    <>
                      <Printer className="h-4 w-4 mr-2" />
                      พิมพ์โพยหวย
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50"
                  onClick={() => handleShare(selectedTicket)}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  แชร์
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ปรับปรุงปุ่มโหลดเพิ่มเติม */}
      {hasMore && (
        <div className="flex justify-center mt-6">
          <Button
            variant="outline"
            className="border-blue-200 text-blue-700 hover:bg-blue-50"
            onClick={loadMore}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                กำลังโหลด...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                โหลดเพิ่มเติม
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

// เพิ่มส่วนแสดงตัวอย่างวิธีการแทง
function BetTypeExamples() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      {BET_TYPES.map((type) => (
        <Card key={type.id} className="overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3">
            <h3 className="text-white font-semibold flex items-center">
              <Ticket className="w-4 h-4 mr-2" />
              {type.name}
            </h3>
          </div>
          <CardContent className="p-4">
            <p className="text-sm text-gray-600 mb-2">{type.description}</p>
            <div className="bg-blue-50 p-2 rounded-md mb-2">
              <p className="text-xs text-gray-500">ตัวอย่าง:</p>
              <p className="text-sm font-medium text-blue-700">
                {type.example}
              </p>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">อัตราจ่าย:</span>
              <span className="font-semibold text-green-600">
                x{type.payout}
              </span>
            </div>
            <div className="text-xs text-gray-500 mt-2">
              <div>เดิมพันขั้นต่ำ: {type.minBet} บาท</div>
              <div>เดิมพันสูงสุด: {type.maxBet.toLocaleString()} บาท</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ปรับปรุงฟังก์ชันแปลงชื่อประเภทการแทง
const getBetTypeName = (type: string) => {
  const types: Record<string, string> = {
    "3up": "3 ตัวบน",
    "3tod": "3 ตัวโต๊ด",
    "2up": "2 ตัวบน",
    "2down": "2 ตัวล่าง",
    run3: "วิ่ง 3 ตัว",
    run2: "วิ่ง 2 ตัว",
  };
  return types[type] || type;
};

// คอมโพเนนต์แสดงรายการตั๋ว
function TicketList({
  tickets,
  expandedTicket,
  toggleExpandTicket,
  onViewDetails,
}: {
  tickets: LotteryTicket[];
  expandedTicket: string | null;
  toggleExpandTicket: (id: string) => void;
  onViewDetails: (ticket: LotteryTicket) => void;
}) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
        <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-4">
          <Ticket className="h-10 w-10 text-blue-500" />
        </div>
        <h3 className="text-xl font-medium text-gray-700 mb-2">ไม่พบโพยหวย</h3>
        <p className="text-gray-500 text-center max-w-md mb-4">
          คุณยังไม่มีโพยหวยในหมวดหมู่นี้ ลองเปลี่ยนตัวกรองหรือซื้อหวยใหม่
        </p>
        <Button
          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
          onClick={() => (window.location.href = "/lottery-betting")}
        >
          <Zap className="h-4 w-4 mr-2" />
          ซื้อหวยเลย
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {tickets.map((ticket) => (
        <Card
          key={ticket.id}
          className={cn(
            "overflow-hidden transition-all duration-300 border-blue-100 hover:border-blue-300 hover:shadow-sm",
            expandedTicket === ticket.id ? "shadow-sm" : ""
          )}
        >
          <div
            className={cn(
              "h-1 w-full",
              getLotteryTypeColor(ticket.lotteryType)
            )}
          ></div>

          <CardContent className="p-3">
            {/* Main Content - แถวเดียว */}
            <div className="flex items-center justify-between">
              {/* Left Section - ข้อมูลหลัก */}
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-blue-200 flex-shrink-0 bg-blue-50">
                  <Image
                    src={
                      getLotteryFlag(ticket.lotteryType) || "/placeholder.svg"
                    }
                    alt={ticket.lotteryName}
                    width={24}
                    height={18}
                    className="object-cover w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-blue-900 text-sm truncate">
                      {ticket.lotteryName}
                    </h3>
                    <Badge
                      className={cn(
                        "px-2 py-0.5 text-xs font-medium flex items-center flex-shrink-0",
                        getStatusColor(
                          ticket.status,
                          ticket.winStatus,
                          (ticket as any).betResult,
                          (ticket as any).betRefund
                        )
                      )}
                    >
                      {getStatusIcon(
                        ticket.status,
                        ticket.winStatus,
                        (ticket as any).betResult,
                        (ticket as any).betRefund
                      )}
                      <span className="ml-1">
                        {getStatusText(
                          ticket.status,
                          ticket.winStatus,
                          (ticket as any).betResult,
                          (ticket as any).betRefund
                        )}
                      </span>
                    </Badge>
                  </div>

                  <div className="flex items-center space-x-3 text-xs text-gray-500 mt-0.5">
                    <span className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      {formatThaiDate(ticket.drawDate)}
                    </span>
                    <span className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {ticket.drawTime}
                    </span>
                    <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-xs">
                      #{ticket.orderId.slice(-6)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Section - ยอดเงินและปุ่ม */}
              <div className="flex items-center space-x-3 flex-shrink-0">
                <div className="text-right">
                  <div className="text-xs text-gray-500">ยอดแทง</div>
                  <div className="font-bold text-blue-900 text-sm">
                    ฿{ticket.betAmount?.toLocaleString() || "0"}
                  </div>
                  {ticket.status === "pending" && ticket.potentialWinnings && (
                    <div className="text-xs text-green-600">
                      คาดรับ ฿{ticket.potentialWinnings.toLocaleString()}
                    </div>
                  )}
                </div>

                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-blue-600 hover:bg-blue-50"
                    onClick={() => onViewDetails(ticket)}
                  >
                    <FileText className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-blue-600 hover:bg-blue-50"
                    onClick={() => toggleExpandTicket(ticket.id)}
                  >
                    {expandedTicket === ticket.id ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Bet Type Info - แถวที่สอง (ถ้าจำเป็น) */}
            {ticket.betType && ticket.betType !== "การแทงหวย" && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <Badge
                  variant="outline"
                  className="bg-blue-50 text-blue-700 border-blue-200 text-xs px-2 py-0.5"
                >
                  {ticket.betType}
                </Badge>
              </div>
            )}

            {/* ส่วนขยาย - กระชับขึ้น */}
            {expandedTicket === ticket.id && (
              <div className="border-t border-gray-200 bg-gray-50/50 p-3 animate-fadeIn">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {/* Column 1: ข้อมูลการเดิมพันและผู้แทง */}
                  <div className="space-y-3">
                    {/* ข้อมูลการเดิมพัน */}
                    <div className="bg-white rounded-md p-2.5 border">
                      <h6 className="text-xs font-medium text-gray-600 mb-2 flex items-center">
                        <BarChart3 className="h-3.5 w-3.5 mr-1.5 text-blue-500" />
                        ข้อมูลการเดิมพัน
                      </h6>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-500">ยอดแทง:</span>
                          <span className="font-medium text-blue-800">
                            ฿{ticket.betAmount?.toLocaleString()}
                          </span>
                        </div>
                        {ticket.potentialWinnings && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">คาดรับ:</span>
                            <span className="font-medium text-green-700">
                              ฿{ticket.potentialWinnings.toLocaleString()}
                            </span>
                          </div>
                        )}
                        {(ticket as any).betResult === 1 &&
                          (ticket as any).betRefund &&
                          (ticket as any).betRefund > 0 && (
                            <div className="flex justify-between">
                              <span className="text-gray-500">ยอดที่ได้:</span>
                              <span className="font-medium text-green-800">
                                ฿
                                {(
                                  (ticket as any).betRefund || 0
                                ).toLocaleString()}
                              </span>
                            </div>
                          )}
                      </div>
                    </div>

                    {/* ข้อมูลผู้ใช้ */}
                    {(ticket as any).buyer && (
                      <div className="bg-white rounded-md p-2.5 border">
                        <h6 className="text-xs font-medium text-gray-600 mb-2 flex items-center">
                          <FileText className="h-3.5 w-3.5 mr-1.5 text-purple-500" />
                          ผู้แทง
                        </h6>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-500">Username:</span>
                            <span className="font-medium">
                              {(ticket as any).buyer.username}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">ชื่อ:</span>
                            <span className="font-medium">
                              {(ticket as any).buyer.name}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Column 2: ข้อมูลงวดและหมายเหตุ */}
                  <div className="space-y-3">
                    {/* ข้อมูลงวด */}
                    {(ticket as any).period && (
                      <div className="bg-white rounded-md p-2.5 border">
                        <h6 className="text-xs font-medium text-gray-600 mb-2 flex items-center">
                          <Clock className="h-3.5 w-3.5 mr-1.5 text-orange-500" />
                          ข้อมูลงวด
                        </h6>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-500">เปิดรับ:</span>
                            <span className="font-medium text-green-700">
                              {(ticket as any).period.openAt
                                ? new Date(
                                    (ticket as any).period.openAt
                                  ).toLocaleTimeString("th-TH", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "-"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">ปิดรับ:</span>
                            <span className="font-medium text-red-700">
                              {(ticket as any).period.closeAt
                                ? new Date(
                                    (ticket as any).period.closeAt
                                  ).toLocaleTimeString("th-TH", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "-"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* หมายเหตุ */}
                    {(ticket as any).note && (
                      <div className="bg-white rounded-md p-2.5 border">
                        <h6 className="text-xs font-medium text-gray-600 mb-2">
                          หมายเหตุ
                        </h6>
                        <p className="text-xs text-gray-600">
                          {(ticket as any).note}
                        </p>
                      </div>
                    )}

                    {/* ข้อมูลเพิ่มเติม */}
                    <div className="bg-white rounded-md p-2.5 border">
                      <h6 className="text-xs font-medium text-gray-600 mb-2">
                        รายละเอียด
                      </h6>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-500">สร้างเมื่อ:</span>
                          <span className="font-medium">
                            {ticket.createdAt
                              ? new Date(ticket.createdAt).toLocaleString(
                                  "th-TH",
                                  {
                                    year: "2-digit",
                                    month: "2-digit",
                                    day: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )
                              : "-"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">รหัส:</span>
                          <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                            {ticket.orderId}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ปรับปรุงฟังก์ชัน groupNumbersByBetType
const groupNumbersByBetType = (betTypes: BetType[] | undefined) => {
  if (!betTypes || betTypes.length === 0) {
    return {};
  }

  const groups: Record<string, { numbers: string[]; amount: number }> = {};

  betTypes.forEach((bet) => {
    if (!groups[bet.type]) {
      groups[bet.type] = {
        numbers: [],
        amount: bet.amount,
      };
    }
    groups[bet.type].numbers.push(...bet.numbers);
  });

  return groups;
};
