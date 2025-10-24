"use client";

import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  TrendingUp,
  Receipt,
  Hash,
  Ticket,
  Wallet,
  CreditCard,
  Smartphone,
  QrCode,
  Copy,
  CheckCircle,
  DollarSign,
  Plus,
  Zap,
  Building,
  Phone,
  User,
  Clock,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from "@/hooks/use-user";
import QRCode from "qrcode";
import { PageHeader } from "@/components/page-header";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { TransactionHistoryMobile } from "@/components/ui/transaction-history-mobile";
import { useMobile } from "@/hooks/use-mobile";

export default function DepositPage() {
  const { balance, setBalance, userId, refreshBalance } = useUser();
  // แก้ไข API URL ให้ชี้ไปที่ domain ที่ถูกต้องตาม docker-compose
  const API_BASE_URL =
    process.env.NODE_ENV === "production"
      ? "https://api.mglotto.com/api" // Production: ใช้ api.mglotto.com/api ตาม docker-compose
      : process.env.NEXT_PUBLIC_API_URL || "http://localhost:4001/api"; // Development
  const isMobile = useMobile();
  const [selectedMethod, setSelectedMethod] = useState<string>("promptpay");
  const [amount, setAmount] = useState("");
  const [isGeneratingPayment, setIsGeneratingPayment] = useState(false);
  const [paymentGenerated, setPaymentGenerated] = useState(false);
  const [paymentData, setPaymentData] = useState<any>({});
  const statusPollerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [currentReference, setCurrentReference] = useState<string>("");

  // Form data for different methods
  const [bankAccount, setBankAccount] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [cryptoWallet, setCryptoWallet] = useState("");
  const [cryptoType, setCryptoType] = useState("");

  // State สำหรับควบคุม Dialog
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [depositSuccessData, setDepositSuccessData] = useState<{
    amount: string;
    method: string;
    reference: string;
    date: string;
  }>({ amount: "", method: "", reference: "", date: "" });

  // Quick amount buttons for each method
  const getQuickAmounts = (method: string) => {
    switch (method) {
      case "peer2pay":
        return [50, 100, 500, 1000, 2000, 5000];
      case "bank":
        return [100, 500, 1000, 3000, 5000, 10000];
      case "truewallet":
        return [20, 50, 100, 500, 1000, 2000];
      case "promptpay":
        return [50, 100, 500, 1000, 2000, 5000];
      case "crypto":
        return [500, 1000, 5000, 10000, 20000, 50000];
      case "credit":
        return [100, 500, 1000, 2000, 5000, 10000];
      default:
        return [100, 500, 1000, 2000, 5000, 10000];
    }
  };

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  const clearStatusPoller = () => {
    if (statusPollerRef.current) {
      clearInterval(statusPollerRef.current);
      statusPollerRef.current = null;
    }
  };

  const startPollingStatus = (reference: string) => {
    clearStatusPoller();
    statusPollerRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/payment/status/${reference}`);
        if (!res.ok) return;
        const json = await res.json();
        const status = json?.data?.status;
        if (status === "success") {
          clearStatusPoller();
          // อัพเดตยอดจากเซิร์ฟเวอร์แทนการจำลอง
          await refreshBalance();
          setDepositSuccessData({
            amount: amount,
            method: "PromptPay",
            reference: reference,
            date: new Date().toLocaleString("th-TH", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
          });
          setShowSuccessDialog(true);
        } else if (status === "failed" || status === "expired") {
          clearStatusPoller();
          toast({
            title: "การชำระเงินไม่สำเร็จ",
            description: `อ้างอิง ${reference}`,
            variant: "destructive",
          });
        }
      } catch (e) {
        // เงียบไว้และรอโพลงวดถัดไป
      }
    }, 3000);
  };

  const handleGeneratePayment = async () => {
    if (!amount || Number.parseFloat(amount) < 1) return;

    setIsGeneratingPayment(true);

    // เรียก API จริงสำหรับช่องทางที่เป็น QR (PromptPay)
    if (selectedMethod === "promptpay") {
      try {
        const reference = `DP${Date.now()}`;
        const body = {
          userId,
          amount: Number.parseFloat(amount),
          bankNumber: phoneNumber || "0831234567", // ใช้เบอร์โทรที่ผู้ใช้กรอก หรือค่า default
          bankName: "PromptPay Deposit",
          bankCode: "014", // PromptPay bank code
          callbackUrl: `${API_BASE_URL}/payment/callback`,
          reference,
        };
        // ใช้ API proxy เพื่อหลีกเลี่ยงปัญหา CORS
        const res = await fetch(`/api/payment/payin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("สร้างรายการฝากไม่สำเร็จ");
        const json = await res.json();
        const emv = json?.data?.qrcode || "";
        const ref = json?.data?.reference || reference;
        const qrImage = emv
          ? await QRCode.toDataURL(emv, { width: 256 })
          : "/placeholder.svg";

        const data: any = {
          qrcode: emv,
          qrImage,
          reference: ref,
          instructions: "สแกน QR Code ด้วยแอปธนาคารเพื่อชำระเงิน",
        };
        setPaymentData(data);
        setPaymentGenerated(true);
        setIsGeneratingPayment(false);
        setCurrentReference(ref);
        startPollingStatus(ref);
        return;
      } catch (err: any) {
        setIsGeneratingPayment(false);
        toast({
          title: "เกิดข้อผิดพลาด",
          description: err?.message || "ไม่สามารถสร้าง QR ได้",
          variant: "destructive",
        });
        return;
      }
    }

    // เดิม: จำลอง API call สำหรับวิธีอื่น ๆ
    setTimeout(() => {
      let data: any = {};

      switch (selectedMethod) {
        case "peer2pay":
          data = {
            paymentUrl: `https://peer2pay.com/pay/abc123?amount=${amount}`,
            qrCode: `/placeholder.svg?height=200&width=200&text=Peer2Pay+QR+${amount}+THB`,
            reference: `P2P${Date.now()}`,
            instructions: "สแกน QR Code หรือคลิกลิงก์เพื่อชำระเงิน",
          };
          break;
        case "bank":
          data = {
            bankName: "ธนาคารกสิกรไทย",
            accountNumber: "123-4-56789-0",
            accountName: "บริษัท เอ็มจี ลอตโต้ จำกัด",
            reference: `BANK${Date.now()}`,
            instructions: "โอนเงินเข้าบัญชีและแนบสลิปการโอน",
          };
          break;
        case "truewallet":
          data = {
            walletNumber: "081-234-5678",
            reference: `TW${Date.now()}`,
            qrCode: `/placeholder.svg?height=200&width=200&text=TrueWallet+QR+${amount}+THB`,
            instructions: "โอนเงินผ่าน TrueWallet หรือสแกน QR Code",
          };
          break;
        case "promptpay":
          // จะไม่เข้ามาทางนี้ เพราะ handle ด้านบนเรียก API จริงแล้ว
          break;
        case "crypto":
          data = {
            walletAddress: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
            network: "TRC20",
            currency: cryptoType || "USDT",
            reference: `CRYPTO${Date.now()}`,
            qrCode: `/placeholder.svg?height=200&width=200&text=Crypto+Wallet+${amount}+THB`,
            instructions: "โอน Cryptocurrency ไปยัง Wallet Address",
          };
          break;
        case "credit":
          data = {
            reference: `CC${Date.now()}`,
            instructions: "กำลังเชื่อมต่อไปยังระบบชำระเงิน...",
          };
          break;
      }

      setPaymentData(data);
      setPaymentGenerated(true);
      setIsGeneratingPayment(false);

      // แสดงป๊อปอัพเมื่อสร้างรายการสำเร็จ (ในสถานการณ์จริงจะแสดงเมื่อยืนยันการชำระเงิน)
      if (selectedMethod === "peer2pay") {
        // จำลองให้ Peer2Pay แสดงป๊อปอัพเสร็จทันที
        const methodName =
          depositMethods.find((m) => m.id === selectedMethod)?.name ||
          selectedMethod;
        simulateSuccessfulPayment(amount, methodName, data.reference);
      }
    }, 1500);
  };

  // ฟังก์ชันจำลองการชำระเงินสำเร็จ
  const simulateSuccessfulPayment = (
    amount: string,
    method: string,
    reference: string
  ) => {
    // เพิ่มยอดเงินในบัญชี (ในเหตุการณ์จริงนี่จะเป็นการอัพเดตจากเซิร์ฟเวอร์)
    const amountNumber = parseFloat(amount);
    setBalance(balance + amountNumber);

    // บันทึกข้อมูลสำหรับแสดงใน Dialog
    setDepositSuccessData({
      amount: amount,
      method: method,
      reference: reference,
      date: new Date().toLocaleString("th-TH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    });

    // แสดง Dialog
    setShowSuccessDialog(true);

    // แสดง toast notification ด้วย
    toast({
      title: "การฝากเงินสำเร็จ",
      description: `ฝากเงินจำนวน ฿${amountNumber.toLocaleString(
        "th-TH"
      )} เรียบร้อยแล้ว`,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const resetForm = () => {
    clearStatusPoller();
    setSelectedMethod("promptpay");
    setPaymentGenerated(false);
    setAmount("");
    setPaymentData({});
    setCurrentReference("");
    setBankAccount("");
    setPhoneNumber("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardName("");
    setCryptoWallet("");
    setCryptoType("");
  };

  const depositMethods = [
    {
      id: "promptpay",
      name: "PromptPay",
      description: "QR Code",
      icon: QrCode,
      color: "green",
      fee: "0%",
      time: "2-5 นาที",
      minAmount: 50,
      features: ["เงินเข้า 2-5 นาที", "สแกน QR ง่าย", "ขั้นต่ำ 50 บาท"],
    },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      orange: {
        border: "border-orange-200 hover:border-orange-400",
        bg: "hover:bg-orange-50/50",
        gradient: "from-orange-500 to-amber-500",
        text: "text-orange-600",
        badge: "bg-orange-100 text-orange-700",
      },
      blue: {
        border: "border-blue-200 hover:border-blue-400",
        bg: "hover:bg-blue-50/50",
        gradient: "from-blue-500 to-cyan-500",
        text: "text-blue-600",
        badge: "bg-blue-100 text-blue-700",
      },
      red: {
        border: "border-red-200 hover:border-red-400",
        bg: "hover:bg-red-50/50",
        gradient: "from-red-500 to-pink-500",
        text: "text-red-600",
        badge: "bg-red-100 text-red-700",
      },
      green: {
        border: "border-green-200 hover:border-green-400",
        bg: "hover:bg-green-50/50",
        gradient: "from-green-500 to-emerald-500",
        text: "text-green-600",
        badge: "bg-green-100 text-green-700",
      },
      purple: {
        border: "border-purple-200 hover:border-purple-400",
        bg: "hover:bg-purple-50/50",
        gradient: "from-purple-500 to-violet-500",
        text: "text-purple-600",
        badge: "bg-purple-100 text-purple-700",
      },
      yellow: {
        border: "border-yellow-200 hover:border-yellow-400",
        bg: "hover:bg-yellow-50/50",
        gradient: "from-yellow-500 to-orange-500",
        text: "text-yellow-600",
        badge: "bg-yellow-100 text-yellow-700",
      },
    };
    return colors[color as keyof typeof colors] || colors.orange;
  };

  const renderMethodForm = () => {
    const method = depositMethods.find((m) => m.id === selectedMethod);
    if (!method) return null;

    const colorClasses = getColorClasses(method.color);

    switch (selectedMethod) {
      case "bank":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="bank-select">เลือกธนาคาร</Label>
              <Select value={bankAccount} onValueChange={setBankAccount}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="เลือกธนาคารของคุณ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kbank">ธนาคารกสิกรไทย</SelectItem>
                  <SelectItem value="scb">ธนาคารไทยพาณิชย์</SelectItem>
                  <SelectItem value="bbl">ธนาคารกรุงเทพ</SelectItem>
                  <SelectItem value="ktb">ธนาคารกรุงไทย</SelectItem>
                  <SelectItem value="tmb">ธนาคารทหารไทย</SelectItem>
                  <SelectItem value="bay">ธนาคารกรุงศรีอยุธยา</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case "truewallet":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="phone">หมายเลขโทรศัพท์ TrueWallet</Label>
              <div className="relative mt-2">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="08X-XXX-XXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        );

      case "credit":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="card-name">ชื่อบนบัตร</Label>
              <div className="relative mt-2">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="card-name"
                  type="text"
                  placeholder="ชื่อ-นามสกุล"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="card-number">หมายเลขบัตร</Label>
              <div className="relative mt-2">
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="card-number"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="card-expiry">วันหมดอายุ</Label>
                <Input
                  id="card-expiry"
                  type="text"
                  placeholder="MM/YY"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="card-cvv">CVV</Label>
                <Input
                  id="card-cvv"
                  type="text"
                  placeholder="123"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        );

      case "crypto":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="crypto-type">เลือกสกุลเงิน</Label>
              <Select value={cryptoType} onValueChange={setCryptoType}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="เลือกสกุลเงินดิจิทัล" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USDT">USDT (Tether)</SelectItem>
                  <SelectItem value="BTC">BTC (Bitcoin)</SelectItem>
                  <SelectItem value="ETH">ETH (Ethereum)</SelectItem>
                  <SelectItem value="BNB">BNB (Binance Coin)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderPaymentResult = () => {
    const method = depositMethods.find((m) => m.id === selectedMethod);
    if (!method) return null;

    switch (selectedMethod) {
      case "peer2pay":
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                ลิงก์ชำระเงินพร้อมแล้ว!
              </h3>
              <p className="text-gray-600">{paymentData.instructions}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-2 border-orange-200 inline-block">
              <img
                src={paymentData.qrCode || "/placeholder.svg"}
                alt="QR Code"
                className="w-48 h-48 mx-auto"
              />
              <p className="text-sm text-gray-500 mt-2">สแกนด้วยแอปธนาคาร</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <Label className="text-sm font-medium text-gray-600">
                ลิงก์ชำระเงิน
              </Label>
              <div className="flex items-center space-x-2 mt-2">
                <Input
                  value={paymentData.paymentUrl}
                  readOnly
                  className="bg-white border-gray-200"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(paymentData.paymentUrl)}
                  className="border-orange-200 hover:bg-orange-50 transform hover:scale-110 active:scale-95 transition-all duration-200"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        );

      case "bank":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto">
              <Building className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                ข้อมูลการโอนเงิน
              </h3>
              <p className="text-gray-600">{paymentData.instructions}</p>
            </div>
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 min-w-[90px]">ธนาคาร:</span>
                  <span className="font-semibold truncate max-w-[180px] text-right">
                    {paymentData.bankName}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 min-w-[90px]">เลขบัญชี:</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold truncate max-w-[150px]">
                      {paymentData.accountNumber}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(paymentData.accountNumber)}
                      className="flex-shrink-0"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 min-w-[90px]">ชื่อบัญชี:</span>
                  <span className="font-semibold truncate max-w-[180px] text-right">
                    {paymentData.accountName}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 min-w-[90px]">จำนวนเงิน:</span>
                  <span className="font-bold text-blue-600 text-lg">
                    ฿{Number.parseFloat(amount).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );

      case "truewallet":
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mx-auto">
              <Wallet className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                โอนเงินผ่าน TrueWallet
              </h3>
              <p className="text-gray-600">{paymentData.instructions}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-2 border-red-200 inline-block">
              <img
                src={paymentData.qrCode || "/placeholder.svg"}
                alt="TrueWallet QR"
                className="w-48 h-48 mx-auto"
              />
              <p className="text-sm text-gray-500 mt-2">
                สแกนด้วยแอป TrueWallet
              </p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 min-w-[90px]">ทรูวอล็ต :</span>
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold truncate max-w-[150px] text-right">
                    {paymentData.walletNumber}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(paymentData.walletNumber)}
                    className="flex-shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );

      case "promptpay":
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto">
              <QrCode className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                ชำระเงินผ่าน PromptPay
              </h3>
              <p className="text-gray-600">{paymentData.instructions}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-2 border-green-200 inline-block">
              <img
                src={paymentData.qrImage || "/placeholder.svg"}
                alt="PromptPay QR"
                className="w-48 h-48 mx-auto"
              />
              <p className="text-sm text-gray-500 mt-2">สแกนด้วยแอปธนาคาร</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">PromptPay ID:</span>
                <span className="font-mono font-bold">-</span>
              </div>
            </div>
          </div>
        );

      case "crypto":
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mx-auto">
              <DollarSign className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                โอน {paymentData.currency}
              </h3>
              <p className="text-gray-600">{paymentData.instructions}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-2 border-purple-200 inline-block">
              <img
                src={paymentData.qrCode || "/placeholder.svg"}
                alt="Crypto QR"
                className="w-48 h-48 mx-auto"
              />
              <p className="text-sm text-gray-500 mt-2">
                สแกนด้วยแอป Crypto Wallet
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Wallet Address:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(paymentData.walletAddress)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
              <div className="bg-white p-2 rounded border break-all text-xs font-mono">
                {paymentData.walletAddress}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Network:</span>
                <span className="font-semibold">{paymentData.network}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Currency:</span>
                <span className="font-semibold">{paymentData.currency}</span>
              </div>
            </div>
          </div>
        );

      case "credit":
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-yellow-100 rounded-full mx-auto">
              <CreditCard className="w-8 h-8 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                กำลังประมวลผล...
              </h3>
              <p className="text-gray-600">{paymentData.instructions}</p>
            </div>
            <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-yellow-700">
                  กำลังเชื่อมต่อระบบชำระเงิน...
                </span>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // ข้อมูลรายการธุรกรรมสำหรับแสดงในประวัติ
  const transactionHistory = [
    {
      id: 1,
      type: "deposit" as const,
      method: "Peer2Pay",
      amount: 5000,
      date: "2024-01-15 10:30",
      status: "success" as "success" | "pending" | "failed",
      ref: "P2P001234567",
    },
    {
      id: 2,
      type: "deposit" as const,
      method: "TrueWallet",
      amount: 2000,
      date: "2024-01-14 16:45",
      status: "success" as "success" | "pending" | "failed",
      ref: "TW987654321",
    },
    {
      id: 3,
      type: "deposit" as const,
      method: "โอนผ่านธนาคาร",
      amount: 1500,
      date: "2024-01-14 14:20",
      status: "success" as "success" | "pending" | "failed",
      ref: "BANK123456789",
    },
    {
      id: 4,
      type: "withdrawal" as const,
      method: "ธนาคาร",
      amount: 3000,
      date: "2024-01-13 09:15",
      status: "success" as "success" | "pending" | "failed",
      ref: "WD001234567",
    },
    {
      id: 5,
      type: "deposit" as const,
      method: "PromptPay",
      amount: 800,
      date: "2024-01-12 13:20",
      status: "pending" as "success" | "pending" | "failed",
      ref: "PP555666777",
    },
  ];

  // ข้อมูลประวัติการแทงหวย
  const bettingHistory = [
    {
      id: 1,
      lotteryName: "หวยรัฐบาลไทย",
      numbers: "123",
      amount: 500,
      potentialWinning: 4500,
      date: "2024-01-15",
      status: "won" as const,
    },
    {
      id: 2,
      lotteryName: "หวยฮานอย",
      numbers: "45",
      amount: 300,
      potentialWinning: 2850,
      date: "2024-01-14",
      status: "pending" as const,
    },
    {
      id: 3,
      lotteryName: "หวยลาว",
      numbers: "678",
      amount: 200,
      potentialWinning: 1800,
      date: "2024-01-14",
      status: "lost" as const,
    },
    {
      id: 4,
      lotteryName: "หวยหุ้นไทย",
      numbers: "89",
      amount: 400,
      potentialWinning: 3800,
      date: "2024-01-13",
      status: "won" as const,
    },
    {
      id: 5,
      lotteryName: "หวยยี่กี",
      numbers: "7",
      amount: 100,
      potentialWinning: 320,
      date: "2024-01-13",
      status: "lost" as const,
    },
  ];

  // ฟังก์ชันนำทางไปหน้าประวัติธุรกรรมทั้งหมด
  const handleViewAllTransactions = () => {
    // นำทางไปยังหน้าประวัติธุรกรรมทั้งหมด
    console.log("View all transactions");
  };

  // ฟังก์ชันนำทางไปหน้าประวัติการแทงทั้งหมด
  const handleViewAllBets = () => {
    // นำทางไปยังหน้าประวัติการแทงทั้งหมด
    console.log("View all bets");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="container px-4 py-8 max-w-6xl mx-auto">
        <PageHeader
          title="ฝากเงินเข้าระบบ"
          description="เพิ่มเงินเข้าบัญชี MG Lottery ของคุณ"
          breadcrumbItems={[
            { label: "หน้าหลัก", href: "/" },
            { label: "การเงิน", href: "/financial-summary" },
            { label: "ฝากเงิน" },
          ]}
        />

        {true && (
          /* Selected Method Form */
          <div className="grid lg:grid-cols-3 gap-8 mb-8">
            {/* Deposit Form */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-orange-50/30 overflow-hidden">
                <div
                  className={`bg-gradient-to-r ${
                    getColorClasses(
                      depositMethods.find((m) => m.id === selectedMethod)
                        ?.color || "orange"
                    ).gradient
                  } p-6 text-white`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <Plus className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">
                          {
                            depositMethods.find((m) => m.id === selectedMethod)
                              ?.name
                          }
                        </h2>
                        <p className="text-white/80">
                          กรอกข้อมูลและจำนวนเงินที่ต้องการฝาก
                        </p>
                      </div>
                    </div>
                    {/* ปุ่มเปลี่ยนถูกตัดออก เพื่อให้เหลือ flow เดียว */}
                  </div>
                </div>

                <CardContent className="p-6">
                  {!paymentGenerated ? (
                    <div className="space-y-6">
                      {/* Method-specific form */}
                      {renderMethodForm()}

                      {/* Amount Input */}
                      <div className="space-y-3">
                        <Label
                          htmlFor="amount"
                          className="text-lg font-semibold text-gray-700"
                        >
                          จำนวนเงิน (บาท)
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500 w-5 h-5" />
                          <Input
                            id="amount"
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="pl-10 text-xl font-bold h-14 border-2 border-orange-200 focus:border-orange-400 bg-white"
                            min={
                              depositMethods.find(
                                (m) => m.id === selectedMethod
                              )?.minAmount || 1
                            }
                            step="0.01"
                          />
                        </div>
                        {amount && (
                          <p className="text-sm text-gray-600">
                            จำนวนเงินที่จะได้รับ:{" "}
                            <span className="font-bold text-orange-600">
                              ฿
                              {Number.parseFloat(
                                amount || "0"
                              ).toLocaleString()}
                            </span>
                          </p>
                        )}
                      </div>

                      {/* Quick Amount Buttons */}
                      <div className="space-y-3">
                        <Label className="text-sm font-medium text-gray-600">
                          จำนวนเงินยอดนิยม
                        </Label>
                        <div className="grid grid-cols-3 gap-3">
                          {getQuickAmounts(selectedMethod).map((value) => (
                            <Button
                              key={value}
                              variant="outline"
                              onClick={() => handleQuickAmount(value)}
                              className={`h-12 border-2 transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                amount === value.toString()
                                  ? "border-orange-400 bg-orange-50 text-orange-700 shadow-md"
                                  : "border-orange-200 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md"
                              }`}
                            >
                              ฿{value.toLocaleString()}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Generate Payment Button */}
                      <Button
                        onClick={handleGeneratePayment}
                        disabled={
                          !amount ||
                          Number.parseFloat(amount) <
                            (depositMethods.find((m) => m.id === selectedMethod)
                              ?.minAmount || 1) ||
                          isGeneratingPayment
                        }
                        className="w-full h-14 text-lg font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:transform-none disabled:hover:scale-100"
                      >
                        {isGeneratingPayment ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>กำลังสร้างข้อมูลการชำระเงิน...</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <Zap className="w-5 h-5" />
                            <span>สร้างข้อมูลการชำระเงิน</span>
                          </div>
                        )}
                      </Button>
                    </div>
                  ) : (
                    /* Payment Generated */
                    <div>
                      {renderPaymentResult()}

                      {/* Amount Summary */}
                      <div className="mt-6 bg-orange-50 p-4 rounded-lg border border-orange-200">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">
                            จำนวนเงินที่ต้องชำระ:
                          </span>
                          <span className="text-2xl font-bold text-orange-600">
                            ฿{Number.parseFloat(amount).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center mt-2 text-sm">
                          <span className="text-gray-600">รหัสอ้างอิง:</span>
                          <span className="font-mono">
                            {paymentData.reference}
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 flex space-x-3">
                        <Button
                          onClick={resetForm}
                          variant="outline"
                          className="flex-1 border-orange-200 text-orange-600 hover:bg-orange-50 transform hover:scale-105 active:scale-95 transition-all duration-300"
                        >
                          ฝากเงินใหม่
                        </Button>
                        {/* ตัดปุ่มแก้ไขช่องทาง/จำนวนเงินออก ให้โฟกัส flow เดียว */}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* History Section - แสดงคอมโพเนนต์ต่างกันตามขนาดหน้าจอ */}
        {isMobile ? (
          <TransactionHistoryMobile
            transactions={transactionHistory}
            bettingHistory={bettingHistory}
            onViewAllTransactions={handleViewAllTransactions}
            onViewAllBets={handleViewAllBets}
          />
        ) : (
          <Card className="border-0 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-orange-50/30 border-b">
              <CardTitle className="text-xl text-gray-800 flex items-center">
                <Receipt className="w-6 h-6 mr-3 text-orange-500" />
                ประวัติการทำรายการ
              </CardTitle>
              <CardDescription>
                ดูประวัติการฝากเงินและการแทงหวยของคุณ
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="transactions" className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-gray-50 mt-4 rounded-xl">
                  <TabsTrigger
                    value="transactions"
                    className="flex items-center space-x-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white"
                  >
                    <Receipt className="w-4 h-4" />
                    <span>ประวัติธุรกรรม</span>
                  </TabsTrigger>
                  <TabsTrigger
                    value="betting"
                    className="flex items-center space-x-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white"
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>ประวัติการแทง</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="transactions" className="p-6 pt-4">
                  <div className="space-y-4">
                    {transactionHistory.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-orange-50/30 hover:border-orange-200 transition-all duration-300 transform hover:scale-102 hover:shadow-md cursor-pointer"
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`p-3 rounded-full ${
                              transaction.type === "deposit"
                                ? "bg-gradient-to-r from-green-100 to-emerald-100"
                                : "bg-gradient-to-r from-red-100 to-rose-100"
                            }`}
                          >
                            {transaction.type === "deposit" ? (
                              <ArrowDownLeft className="w-5 h-5 text-green-600" />
                            ) : (
                              <ArrowUpRight className="w-5 h-5 text-red-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-800">
                              {transaction.type === "deposit"
                                ? "ฝากเงิน"
                                : "ถอนเงิน"}{" "}
                              - {transaction.method}
                            </p>
                            <div className="flex items-center text-sm text-gray-500 space-x-4">
                              <div className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1" />
                                <span>{transaction.date}</span>
                              </div>
                              <div className="flex items-center">
                                <Hash className="w-3 h-3 mr-1" />
                                <span>{transaction.ref}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-bold text-lg ${
                              transaction.type === "deposit"
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {transaction.type === "deposit" ? "+" : "-"}฿
                            {transaction.amount.toLocaleString()}
                          </p>
                          <div className="mt-1">
                            {transaction.status === "success" && (
                              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                สำเร็จ
                              </span>
                            )}
                            {transaction.status === "pending" && (
                              <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                                รอดำเนินการ
                              </span>
                            )}
                            {transaction.status === "failed" && (
                              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                                ไม่สำเร็จ
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 text-center">
                    <Button
                      variant="outline"
                      className="text-orange-600 border-orange-200 hover:bg-orange-50 transform hover:scale-105 active:scale-95 transition-all duration-300 group"
                    >
                      ดูประวัติธุรกรรมทั้งหมด
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="betting" className="p-6 pt-4">
                  <div className="space-y-4">
                    {bettingHistory.map((bet) => (
                      <div
                        key={bet.id}
                        className="flex flex-col p-4 border border-gray-100 rounded-xl hover:bg-orange-50/30 hover:border-orange-200 transition-all duration-300 transform hover:scale-102 hover:shadow-md cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="p-3 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100">
                              <Ticket className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-800">
                                {bet.lotteryName}
                              </h4>
                              <p className="text-sm text-gray-500">
                                {bet.date}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            {bet.status === "won" && (
                              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                ถูกรางวัล
                              </span>
                            )}
                            {bet.status === "lost" && (
                              <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                                ไม่ถูกรางวัล
                              </span>
                            )}
                            {bet.status === "pending" && (
                              <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                                รอผล
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="text-gray-500">เลขที่แทง:</span>
                            <div className="font-mono font-bold text-orange-600 text-lg">
                              {bet.numbers}
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-500">ยอดแทง:</span>
                            <div className="font-bold text-red-600">
                              ฿{bet.amount.toLocaleString()}
                            </div>
                          </div>
                        </div>

                        {bet.status === "won" && (
                          <div className="mt-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                            <div className="flex items-center justify-between">
                              <span className="text-green-700 font-medium">
                                ยอดที่ได้รับ:
                              </span>
                              <span className="font-bold text-green-600 text-lg">
                                +฿{bet.potentialWinning.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 text-center">
                    <Button
                      variant="outline"
                      className="text-orange-600 border-orange-200 hover:bg-orange-50"
                    >
                      ดูประวัติการแทงทั้งหมด
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Dialog แสดงผลการฝากเงินสำเร็จ */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <DialogTitle className="text-center text-xl font-semibold text-gray-800">
              ฝากเงินสำเร็จแล้ว
            </DialogTitle>
            <DialogDescription className="text-center">
              ระบบได้อัพเดตยอดเงินในบัญชีของคุณเรียบร้อยแล้ว
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">จำนวนเงิน:</span>
              <span className="font-semibold text-green-600">
                ฿{parseFloat(depositSuccessData.amount).toLocaleString("th-TH")}
              </span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">วิธีฝาก:</span>
              <span className="font-semibold">{depositSuccessData.method}</span>
            </div>
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">รหัสอ้างอิง:</span>
              <span className="font-mono font-medium">
                {depositSuccessData.reference}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">เวลา:</span>
              <span className="font-medium">{depositSuccessData.date}</span>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg flex items-center text-sm mt-4">
            <div className="bg-blue-100 rounded-full p-2 mr-3">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-blue-800">
                ยอดเงินปัจจุบัน:{" "}
                <span className="font-semibold">
                  ฿{balance.toLocaleString("th-TH")}
                </span>
              </p>
              <p className="text-blue-600 text-xs">
                อัพเดตเมื่อ {new Date().toLocaleTimeString("th-TH")}
              </p>
            </div>
          </div>

          <DialogFooter className="flex justify-between mt-4 gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setShowSuccessDialog(false);
                resetForm();
              }}
            >
              ฝากเงินอีกครั้ง
            </Button>
            <Button
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              onClick={() => {
                setShowSuccessDialog(false);
                // นำทางกลับไปยังหน้า financial-summary
                window.location.href = "/financial-summary";
              }}
            >
              กลับสู่หน้าหลัก
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
