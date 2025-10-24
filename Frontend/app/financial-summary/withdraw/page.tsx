"use client";

import { useState, useEffect } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  CheckCircle,
  DollarSign,
  Zap,
  ArrowLeft,
  Building,
  Phone,
  User,
} from "lucide-react";
import { useUser } from "@/hooks/use-user";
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
import {
  userService,
  type BankAccount as UserBankAccount,
} from "@/services/user";

export default function WithdrawPage() {
  const { remainCredit, setRemainCredit } = useUser();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [isGeneratingWithdraw, setIsGeneratingWithdraw] = useState(false);
  const [withdrawGenerated, setWithdrawGenerated] = useState(false);
  const [withdrawData, setWithdrawData] = useState<any>({});

  // Form data for different methods
  const [bankAccount, setBankAccount] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");
  const [cryptoWallet, setCryptoWallet] = useState("");
  const [cryptoType, setCryptoType] = useState("");

  // Bank accounts (real data)
  const [bankAccounts, setBankAccounts] = useState<
    (UserBankAccount & { _id?: string })[]
  >([]);
  const [isLoadingBankAccounts, setIsLoadingBankAccounts] = useState(false);
  const [bankAccountsError, setBankAccountsError] = useState<string | null>(
    null
  );

  // State สำหรับควบคุม Dialog
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [withdrawSuccessData, setWithdrawSuccessData] = useState<{
    amount: string;
    fee: number;
    netAmount: number;
    method: string;
    reference: string;
    date: string;
    estimatedTime: string;
  }>({
    amount: "",
    fee: 0,
    netAmount: 0,
    method: "",
    reference: "",
    date: "",
    estimatedTime: "",
  });

  // ข้อมูลจำลอง
  const currentBalance = 25750.5;
  const minWithdraw = 100;
  const maxWithdraw = 50000;

  // Quick amount buttons for each method
  const getQuickAmounts = (method: string) => {
    switch (method) {
      case "peer2pay":
        return [100, 500, 1000, 2000, 5000, 10000];
      case "bank":
        return [500, 1000, 5000, 10000, 20000, 50000];
      case "truewallet":
        return [50, 100, 500, 1000, 2000, 5000];
      case "crypto":
        return [1000, 5000, 10000, 20000, 50000, 100000];
      case "credit":
        return [100, 500, 1000, 2000, 5000, 10000];
      default:
        return [100, 500, 1000, 2000, 5000, 10000];
    }
  };

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  // Load bank accounts when selecting bank method
  useEffect(() => {
    if (selectedMethod !== "bank") return;
    let isCancelled = false;
    const load = async () => {
      try {
        setIsLoadingBankAccounts(true);
        setBankAccountsError(null);
        const accounts = await userService.getBankAccounts();
        if (isCancelled) return;
        setBankAccounts(accounts as any);
        // Auto-select default account or first one
        if ((accounts as any)?.length > 0) {
          const defaultAcc: any = (accounts as any).find(
            (a: any) => a.isDefault
          );
          const first: any = (accounts as any)[0];
          const id =
            defaultAcc?.id || defaultAcc?._id || first?.id || first?._id || "";
          setBankAccount(id);
        } else {
          setBankAccount("");
        }
      } catch (err: any) {
        if (isCancelled) return;
        setBankAccountsError(
          err?.message || "เกิดข้อผิดพลาดในการดึงบัญชีธนาคาร"
        );
        setBankAccounts([]);
        setBankAccount("");
      } finally {
        if (!isCancelled) setIsLoadingBankAccounts(false);
      }
    };
    load();
    return () => {
      isCancelled = true;
    };
  }, [selectedMethod]);

  const handleGenerateWithdraw = async () => {
    if (!amount || Number.parseFloat(amount) < 1) return;

    // ตรวจสอบว่ามีเงินพอสำหรับถอนหรือไม่
    if (Number.parseFloat(amount) > remainCredit) {
      toast({
        title: "ยอดเงินไม่เพียงพอ",
        description: "คุณมีเงินไม่เพียงพอสำหรับการถอนครั้งนี้",
        variant: "destructive",
      });
      return;
    }

    setIsGeneratingWithdraw(true);

    // ตรวจสอบการเลือกบัญชีเมื่อเป็นการโอนผ่านธนาคาร
    if (selectedMethod === "bank" && !bankAccount) {
      toast({
        title: "กรุณาเลือกบัญชีธนาคาร",
        description: "ต้องเลือกบัญชีที่จะรับเงินก่อนยืนยันการถอน",
        variant: "destructive",
      });
      setIsGeneratingWithdraw(false);
      return;
    }

    try {
      // เรียก API ถอนเงินจริง
      const parsedAmount = Number.parseFloat(amount);
      const res = await userService.withdraw(
        parsedAmount,
        selectedMethod === "bank" ? bankAccount : undefined,
        selectedMethod === "truewallet" ? phoneNumber : undefined,
        "การถอนเงินจากหน้า Withdraw"
      );

      // อัปเดตเครดิตจากผลลัพธ์จริง
      setRemainCredit(res.balance);

      let data: any = {};

      switch (selectedMethod) {
        case "peer2pay":
          data = {
            withdrawUrl: `https://peer2pay.com/withdraw/abc123?amount=${amount}`,
            qrCode: `/placeholder.svg?height=200&width=200&text=Peer2Pay+Withdraw+${amount}+THB`,
            reference:
              (res as any)?.withdrawal?.reference || `WP2P${Date.now()}`,
            instructions: "สแกน QR Code หรือคลิกลิงก์เพื่อรับเงิน",
            fee: (res as any)?.withdrawal?.fee ?? 0,
            estimatedTime: "1-2 นาที",
            status: (res as any)?.withdrawal?.status || "pending",
          };
          break;
        case "bank": {
          const selected = bankAccounts.find(
            (a: any) => (a.id || a._id) === bankAccount
          );
          data = {
            bankName: selected?.bankName || "-",
            accountNumber: selected?.accountNumber || "-",
            accountName: selected?.accountName || "-",
            reference:
              (res as any)?.withdrawal?.reference || `WBANK${Date.now()}`,
            instructions: "เงินจะโอนเข้าบัญชีธนาคารของคุณ",
            fee: (res as any)?.withdrawal?.fee ?? 15,
            estimatedTime: "5-15 นาที",
            status: (res as any)?.withdrawal?.status || "pending",
          };
          break;
        }
        case "truewallet":
          data = {
            walletNumber: "081-234-5678",
            reference:
              (res as any)?.withdrawal?.reference || `WTW${Date.now()}`,
            qrCode: `/placeholder.svg?height=200&width=200&text=TrueWallet+Withdraw+${amount}+THB`,
            instructions: "เงินจะโอนเข้า TrueWallet ของคุณ",
            fee:
              (res as any)?.withdrawal?.fee ??
              Math.ceil(Number.parseFloat(amount) * 0.01),
            estimatedTime: "ทันที",
            status: (res as any)?.withdrawal?.status || "pending",
          };
          break;
        case "crypto":
          data = {
            walletAddress: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
            network: "TRC20",
            currency: cryptoType || "USDT",
            reference: `WCRYPTO${Date.now()}`,
            qrCode: `/placeholder.svg?height=200&width=200&text=Crypto+Withdraw+${amount}+THB`,
            instructions: "โอน Cryptocurrency ไปยัง Wallet ของคุณ",
            fee: Math.ceil(Number.parseFloat(amount) * 0.005),
            estimatedTime: "10-30 นาที",
          };
          break;
        case "credit":
          data = {
            reference: `WCC${Date.now()}`,
            instructions: "กำลังเชื่อมต่อไปยังระบบถอนเงิน...",
            fee: Math.ceil(Number.parseFloat(amount) * 0.025),
            estimatedTime: "ทันที",
          };
          break;
      }
      setWithdrawData(data);
      setWithdrawGenerated(true);

      // แสดงป๊อปอัพเมื่อสร้างรายการสำเร็จ (ถ้าจำเป็น)
      if (selectedMethod === "peer2pay") {
        const methodName =
          withdrawMethods.find((m) => m.id === selectedMethod)?.name ||
          selectedMethod;
        simulateSuccessfulWithdraw(
          amount,
          methodName,
          data.reference,
          data.fee,
          data.estimatedTime
        );
      }
    } catch (err: any) {
      toast({
        title: "ถอนเงินไม่สำเร็จ",
        description: err?.message || "กรุณาลองอีกครั้ง",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingWithdraw(false);
    }
  };

  // ฟังก์ชันจำลองการถอนเงินสำเร็จ
  const simulateSuccessfulWithdraw = (
    amount: string,
    method: string,
    reference: string,
    fee: number,
    estimatedTime: string
  ) => {
    // หักยอดเงินในบัญชี (ในเหตุการณ์จริงนี่จะเป็นการอัพเดตจากเซิร์ฟเวอร์)
    const amountNumber = parseFloat(amount);
    const netAmount = amountNumber - fee;
    setRemainCredit(remainCredit - amountNumber);

    // บันทึกข้อมูลสำหรับแสดงใน Dialog
    setWithdrawSuccessData({
      amount: amount,
      fee: fee,
      netAmount: netAmount,
      method: method,
      reference: reference,
      date: new Date().toLocaleString("th-TH", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      estimatedTime: estimatedTime,
    });

    // แสดง Dialog
    setShowSuccessDialog(true);

    // แสดง toast notification ด้วย
    toast({
      title: "การถอนเงินสำเร็จ",
      description: `ถอนเงินจำนวน ฿${amountNumber.toLocaleString(
        "th-TH"
      )} เรียบร้อยแล้ว`,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const resetForm = () => {
    setSelectedMethod(null);
    setWithdrawGenerated(false);
    setAmount("");
    setWithdrawData({});
    setBankAccount("");
    setPhoneNumber("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardName("");
    setCryptoWallet("");
    setCryptoType("");
  };

  type WithdrawMethod = {
    id: string;
    name: string;
    description: string;
    icon: any;
    color: "orange" | "blue" | "red" | "purple" | "yellow";
    fee: string;
    time: string;
    minAmount: number;
    features: string[];
    badge?: string;
  };

  const withdrawMethods: WithdrawMethod[] = [
    // {
    //   id: "peer2pay",
    //   name: "Peer2Pay",
    //   description: "แนะนำ",
    //   icon: Smartphone,
    //   color: "orange",
    //   fee: "0%",
    //   time: "1-2 นาที",
    //   minAmount: 100,
    //   badge: "ยอดนิยม",
    //   features: ["เงินออกทันที 1-2 นาที", "ไม่มีค่าธรรมเนียม", "ขั้นต่ำ 100 บาท"],
    // },
    {
      id: "bank",
      name: "โอนผ่านธนาคาร",
      description: "ทุกธนาคาร",
      icon: Building,
      color: "blue",
      fee: "15 บาท",
      time: "5-15 นาที",
      minAmount: 500,
      features: ["เงินออก 5-15 นาที", "ปลอดภัยสูง", "ขั้นต่ำ 500 บาท"],
    },
    // {
    //   id: "truewallet",
    //   name: "TrueWallet",
    //   description: "กระเป๋าเงินดิจิทัล",
    //   icon: Wallet,
    //   color: "red",
    //   fee: "1%",
    //   time: "ทันที",
    //   minAmount: 50,
    //   features: ["เงินออกทันที", "สะดวกรวดเร็ว", "ขั้นต่ำ 50 บาท"],
    // },
    // {
    //   id: "crypto",
    //   name: "Cryptocurrency",
    //   description: "USDT, BTC",
    //   icon: DollarSign,
    //   color: "purple",
    //   fee: "0.5%",
    //   time: "10-30 นาที",
    //   minAmount: 1000,
    //   badge: "ใหม่",
    //   features: ["เงินออก 10-30 นาที", "ไม่มีขีดจำกัด", "ขั้นต่ำ 1,000 บาท"],
    // },
    // {
    //   id: "credit",
    //   name: "บัตรเครดิต",
    //   description: "Visa, Mastercard",
    //   icon: CreditCard,
    //   color: "yellow",
    //   fee: "2.5%",
    //   time: "ทันที",
    //   minAmount: 100,
    //   features: ["เงินออกทันที", "สะดวกที่สุด", "ขั้นต่ำ 100 บาท"],
    // },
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
    const method = withdrawMethods.find((m) => m.id === selectedMethod);
    if (!method) return null;

    switch (selectedMethod) {
      case "bank":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="bank-select">เลือกบัญชีธนาคารของคุณ</Label>
              <Select value={bankAccount} onValueChange={setBankAccount}>
                <SelectTrigger className="mt-2">
                  <SelectValue
                    placeholder={
                      isLoadingBankAccounts
                        ? "กำลังโหลดบัญชีธนาคาร..."
                        : bankAccountsError
                        ? "โหลดบัญชีธนาคารไม่สำเร็จ"
                        : "เลือกบัญชีธนาคารที่ต้องการรับเงิน"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingBankAccounts && (
                    <div className="px-3 py-2 text-sm text-gray-500">
                      กำลังโหลด...
                    </div>
                  )}
                  {!isLoadingBankAccounts && bankAccountsError && (
                    <div className="px-3 py-2 text-sm text-red-600">
                      {bankAccountsError}
                    </div>
                  )}
                  {!isLoadingBankAccounts &&
                    !bankAccountsError &&
                    bankAccounts.length === 0 && (
                      <div className="px-3 py-2 text-sm text-gray-500">
                        ไม่มีบัญชีธนาคาร กรุณาเพิ่มบัญชีในโปรไฟล์
                      </div>
                    )}
                  {!isLoadingBankAccounts &&
                    !bankAccountsError &&
                    bankAccounts.map((acc) => (
                      <SelectItem
                        key={(acc.id || (acc as any)._id) as string}
                        value={(acc.id || (acc as any)._id) as string}
                      >
                        {`${acc.bankName} - ${acc.accountNumber}`}{" "}
                        {acc.isDefault ? "(หลัก)" : ""}
                      </SelectItem>
                    ))}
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

  const renderWithdrawResult = () => {
    const method = withdrawMethods.find((m) => m.id === selectedMethod);
    if (!method) return null;

    const netAmount = Number.parseFloat(amount) - (withdrawData.fee || 0);

    switch (selectedMethod) {
      case "peer2pay":
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                การถอนเงินสำเร็จ!
              </h3>
              <p className="text-gray-600">{withdrawData.instructions}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-2 border-orange-200 inline-block">
              <img
                src={withdrawData.qrCode || "/placeholder.svg"}
                alt="QR Code"
                className="w-48 h-48 mx-auto"
              />
              <p className="text-sm text-gray-500 mt-2">
                QR Code สำหรับรับเงิน
              </p>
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
                กำลังโอนเงิน
              </h3>
              <p className="text-gray-600">{withdrawData.instructions}</p>
            </div>
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">ธนาคาร:</span>
                  <span className="font-semibold">{withdrawData.bankName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">เลขบัญชี:</span>
                  <span className="font-mono font-bold">
                    {withdrawData.accountNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ชื่อบัญชี:</span>
                  <span className="font-semibold">
                    {withdrawData.accountName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">จำนวนเงินที่ได้รับ:</span>
                  <span className="font-bold text-green-600 text-lg">
                    ฿{netAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                การถอนเงินสำเร็จ!
              </h3>
              <p className="text-gray-600">{withdrawData.instructions}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">จำนวนเงินที่ได้รับ:</span>
                <span className="font-bold text-green-600 text-lg">
                  ฿{netAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="container py-8 max-w-6xl mx-auto">
        <PageHeader
          title="ถอนเงินออกจากระบบ"
          description="ถอนเงินจากบัญชี MG Lottery ของคุณ"
          breadcrumbItems={[
            { label: "หน้าหลัก", href: "/" },
            { label: "การเงิน", href: "/financial-summary" },
            { label: "ถอนเงิน" },
          ]}
        />

        {!selectedMethod ? (
          /* Withdraw Methods Selection */
          <Card className="border-0 shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-pink-600 p-6 text-white">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <ArrowUpRight className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">ช่องทางการถอนเงิน</h2>
                  <p className="text-red-100">
                    เลือกวิธีการถอนเงินที่สะดวกสำหรับคุณ
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="p-6">
              {/* Balance Display */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6 rounded-xl mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-100">เครดิตคงเหลือ.----</p>
                    <h2 className="text-3xl font-bold mt-1">
                      {remainCredit.toLocaleString("th-TH")} บาท
                    </h2>
                  </div>
                  <div className="p-3 bg-white/20 rounded-full">
                    <Wallet className="w-8 h-8" />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {withdrawMethods.map((method) => {
                  const colorClasses = getColorClasses(method.color);
                  const IconComponent = method.icon;

                  return (
                    <div
                      key={method.id}
                      className="group cursor-pointer transform hover:scale-105 transition-all duration-300"
                      onClick={() => setSelectedMethod(method.id)}
                    >
                      <div
                        className={`border-2 ${colorClasses.border} ${colorClasses.bg} rounded-xl p-6 transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1 active:scale-95`}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div
                              className={`p-3 bg-gradient-to-r ${colorClasses.gradient} rounded-lg transform group-hover:rotate-6 transition-all duration-300`}
                            >
                              <IconComponent className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-800">
                                {method.name}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {method.description}
                              </p>
                            </div>
                          </div>
                          {method.badge && (
                            <span
                              className={`px-2 py-1 ${colorClasses.badge} text-xs font-medium rounded-full`}
                            >
                              {method.badge}
                            </span>
                          )}
                        </div>

                        <div className="space-y-2 mb-4">
                          {method.features.map((feature, index) => (
                            <div
                              key={index}
                              className="flex items-center text-sm text-gray-600"
                            >
                              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>

                        <div className="text-center">
                          <div
                            className={`text-2xl font-bold ${colorClasses.text} mb-1`}
                          >
                            {method.fee}
                          </div>
                          <div className="text-sm text-gray-500">
                            ค่าธรรมเนียม
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Important Notice */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <div className="p-1 bg-blue-100 rounded-full mt-0.5">
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-blue-800 mb-1">
                      ข้อมูลสำคัญ
                    </h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• ระบบจะดำเนินการถอนเงินอัตโนมัติ</li>
                      <li>
                        • หากมีปัญหาการถอนเงิน กรุณาติดต่อฝ่ายบริการลูกค้า
                      </li>
                      <li>• สามารถถอนเงินได้ตลอด 24 ชั่วโมง</li>
                      <li>
                        • ยอดถอนขั้นต่ำและสูงสุดขึ้นอยู่กับช่องทางที่เลือก
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Selected Method Form */
          <div className="grid lg:grid-cols-3 gap-8 mb-8">
            {/* Withdraw Form */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-red-50/30 overflow-hidden">
                <div
                  className={`bg-gradient-to-r ${
                    getColorClasses(
                      withdrawMethods.find((m) => m.id === selectedMethod)
                        ?.color || "red"
                    ).gradient
                  } p-6 text-white`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-white/20 rounded-lg">
                        <ArrowUpRight className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">
                          {
                            withdrawMethods.find((m) => m.id === selectedMethod)
                              ?.name
                          }
                        </h2>
                        <p className="text-white/80">
                          กรอกข้อมูลและจำนวนเงินที่ต้องการถอน
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={resetForm}
                      className="bg-white text-gray-700 hover:bg-gray-100 border border-white/20 shadow-sm font-medium transform hover:scale-105 transition-all duration-300 hover:shadow-lg active:scale-95"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                      เปลี่ยน
                    </Button>
                  </div>
                </div>

                <CardContent className="p-6">
                  {!withdrawGenerated ? (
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
                          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-500 w-5 h-5" />
                          <Input
                            id="amount"
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="pl-10 text-xl font-bold h-14 border-2 border-red-200 focus:border-red-400 bg-white"
                            min={
                              withdrawMethods.find(
                                (m) => m.id === selectedMethod
                              )?.minAmount || 1
                            }
                            max={remainCredit}
                            step="0.01"
                          />
                        </div>
                        {amount && (
                          <p className="text-sm text-gray-600">
                            ยอดเงินคงเหลือหลังถอน:{" "}
                            <span className="font-bold text-red-600">
                              ฿
                              {(
                                remainCredit - Number.parseFloat(amount || "0")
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
                              disabled={value > remainCredit}
                              className={`h-12 border-2 transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                                amount === value.toString()
                                  ? "border-red-400 bg-red-50 text-red-700 shadow-md"
                                  : "border-red-200 hover:border-red-300 hover:bg-red-50 hover:shadow-md"
                              }`}
                            >
                              ฿{value.toLocaleString()}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Generate Withdraw Button */}
                      <Button
                        onClick={handleGenerateWithdraw}
                        disabled={
                          !amount ||
                          Number.parseFloat(amount) <
                            (withdrawMethods.find(
                              (m) => m.id === selectedMethod
                            )?.minAmount || 1) ||
                          Number.parseFloat(amount) > remainCredit ||
                          isGeneratingWithdraw
                        }
                        className="w-full h-14 text-lg font-bold bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:transform-none disabled:hover:scale-100"
                      >
                        {isGeneratingWithdraw ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>กำลังดำเนินการถอนเงิน...</span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <Zap className="w-5 h-5" />
                            <span>ยืนยันการถอนเงิน</span>
                          </div>
                        )}
                      </Button>
                    </div>
                  ) : (
                    /* Withdraw Generated */
                    <div>
                      {renderWithdrawResult()}

                      {/* Amount Summary */}
                      <div className="mt-6 bg-red-50 p-4 rounded-lg border border-red-200">
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-700">
                              จำนวนเงินที่ถอน:
                            </span>
                            <span className="font-medium">
                              {Number.parseFloat(amount).toLocaleString(
                                "th-TH"
                              )}{" "}
                              บาท
                            </span>
                          </div>
                          {withdrawData.fee > 0 && (
                            <div className="flex justify-between">
                              <span className="text-gray-700">
                                ค่าธรรมเนียม:
                              </span>
                              <span className="text-red-600">
                                -{withdrawData.fee} บาท
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between font-medium text-lg">
                            <span className="text-gray-700">
                              จำนวนเงินที่ได้รับ:
                            </span>
                            <span className="text-green-600">
                              ฿
                              {(
                                Number.parseFloat(amount) -
                                (withdrawData.fee || 0)
                              ).toLocaleString("th-TH")}
                            </span>
                          </div>
                          <div className="flex justify-between items-center mt-2 text-sm">
                            <span className="text-gray-600">รหัสอ้างอิง:</span>
                            <span className="font-mono">
                              {withdrawData.reference}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">เวลาที่ใช้:</span>
                            <span className="text-blue-600">
                              {withdrawData.estimatedTime}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 flex space-x-3">
                        <Button
                          onClick={resetForm}
                          variant="outline"
                          className="flex-1 border-red-200 text-red-600 hover:bg-red-50 transform hover:scale-105 active:scale-95 transition-all duration-300"
                        >
                          ถอนเงินใหม่
                        </Button>
                        <Button
                          onClick={() => {
                            setWithdrawGenerated(false);
                            setAmount("");
                          }}
                          variant="outline"
                          className="flex-1 border-gray-200 text-gray-600 hover:bg-gray-50 transform hover:scale-105 active:scale-95 transition-all duration-300"
                        >
                          แก้ไขจำนวนเงิน
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Benefits & Info */}
            <div className="space-y-6">
              {/* Selected Method Info */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-gray-800 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                    ช่องทางที่เลือก
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const method = withdrawMethods.find(
                      (m) => m.id === selectedMethod
                    );
                    if (!method) return null;
                    const IconComponent = method.icon;
                    const colorClasses = getColorClasses(method.color);

                    return (
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`p-3 bg-gradient-to-r ${colorClasses.gradient} rounded-lg`}
                          >
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-800">
                              {method.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {method.description}
                            </p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">ค่าธรรมเนียม:</span>
                            <span className={`font-bold ${colorClasses.text}`}>
                              {method.fee}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">เวลาที่ใช้:</span>
                            <span className="font-medium">{method.time}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">ขั้นต่ำ:</span>
                            <span className="font-medium">
                              ฿{method.minAmount}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>

              {/* Benefits Card */}
              <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-50 to-red-50">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg text-gray-800 flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-red-500" />
                    ข้อดีของการถอนเงิน
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-400 rounded-full mt-2" />
                    <div>
                      <p className="font-medium text-gray-800">รวดเร็วทันใจ</p>
                      <p className="text-sm text-gray-600">
                        ระบบประมวลผลการถอนเงินอัตโนมัติ
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-400 rounded-full mt-2" />
                    <div>
                      <p className="font-medium text-gray-800">ปลอดภัย 100%</p>
                      <p className="text-sm text-gray-600">
                        ระบบรักษาความปลอดภัยระดับธนาคาร
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-400 rounded-full mt-2" />
                    <div>
                      <p className="font-medium text-gray-800">บริการ 24/7</p>
                      <p className="text-sm text-gray-600">
                        สามารถถอนเงินได้ตลอด 24 ชั่วโมง
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Dialog แสดงผลการถอนเงินสำเร็จ */}
        <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 mb-4">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
              <DialogTitle className="text-center text-xl font-semibold text-gray-800">
                ถอนเงินสำเร็จแล้ว
              </DialogTitle>
              <DialogDescription className="text-center">
                คำขอถอนเงินของคุณได้รับการดำเนินการเรียบร้อยแล้ว
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">จำนวนเงิน:</span>
                <span className="font-semibold text-red-600">
                  ฿
                  {parseFloat(withdrawSuccessData.amount).toLocaleString(
                    "th-TH"
                  )}
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">ค่าธรรมเนียม:</span>
                <span className="font-medium">
                  {withdrawSuccessData.fee > 0
                    ? `฿${withdrawSuccessData.fee.toLocaleString("th-TH")}`
                    : "ไม่มีค่าธรรมเนียม"}
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">ยอดที่ได้รับสุทธิ:</span>
                <span className="font-semibold text-green-600">
                  ฿{withdrawSuccessData.netAmount.toLocaleString("th-TH")}
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">วิธีถอน:</span>
                <span className="font-semibold">
                  {withdrawSuccessData.method}
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">รหัสอ้างอิง:</span>
                <span className="font-mono font-medium">
                  {withdrawSuccessData.reference}
                </span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">เวลาทำรายการ:</span>
                <span className="font-medium">{withdrawSuccessData.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">เวลาที่จะได้รับ:</span>
                <span className="font-medium">
                  {withdrawSuccessData.estimatedTime}
                </span>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg flex items-center text-sm mt-4">
              <div className="bg-blue-100 rounded-full p-2 mr-3">
                <Wallet className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium text-blue-800">
                  เครดิตคงเหลือ:{" "}
                  <span className="font-semibold">
                    ฿{remainCredit.toLocaleString("th-TH")}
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
                ถอนเงินอีกครั้ง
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
    </div>
  );
}
