import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from "next/image";
import {
  ArrowDownRight,
  X,
  University,
  Wallet,
  CheckCircle,
  AlertCircle,
  Shield,
  Lock,
  CheckCircle2,
  Phone,
  Copy,
  Info
} from "lucide-react";
import { useState } from "react";

interface WithdrawModalProps {
  children: React.ReactNode;
  onWithdraw: (amount: number, withdrawMethod: string, accountInfo: string) => void;
  availableBalance: number;
}

export function WithdrawModal({ children, onWithdraw, availableBalance }: WithdrawModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState<"bank" | "truewallet">("bank");
  const [accountInfo, setAccountInfo] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountError, setAccountError] = useState("");

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
      
      if (value === "") {
        setError("");
      } else {
        const numericAmount = parseFloat(value);
        if (numericAmount <= 0) {
          setError("จำนวนเงินต้องมากกว่า 0");
        } else if (numericAmount > availableBalance) {
          setError("จำนวนเงินเกินยอดคงเหลือในบัญชี");
        } else if (withdrawMethod === "bank" && numericAmount < 100) {
          setError("การถอนเงินผ่านธนาคารต้องมียอดขั้นต่ำ 100 บาท");
        } else {
          setError("");
        }
      }
    } else if (value === "") {
      setAmount("");
      setError("");
    }
  };

  const handleAccountInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAccountInfo(value);

    if (withdrawMethod === "bank") {
      // ตรวจสอบรูปแบบเลขบัญชีธนาคาร (10-12 หลัก)
      if (!/^\d{10,12}$/.test(value)) {
        setAccountError("กรุณากรอกเลขบัญชีธนาคาร 10-12 หลัก");
      } else {
        setAccountError("");
      }
    } else {
      // ตรวจสอบรูปแบบเบอร์โทรศัพท์ (10 หลัก)
      if (!/^\d{10}$/.test(value)) {
        setAccountError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
      } else {
        setAccountError("");
      }
    }
  };

  const handleWithdrawMethodChange = (value: "bank" | "truewallet") => {
    setWithdrawMethod(value);
    setError("");
    setAccountError("");
    setAccountInfo("");

    // ตรวจสอบจำนวนเงินขั้นต่ำหากเปลี่ยนวิธีการถอน
    if (amount) {
      const numericAmount = parseFloat(amount);
      if (value === "bank" && numericAmount < 100) {
        setError("การถอนเงินผ่านธนาคารต้องมียอดขั้นต่ำ 100 บาท");
      }
    }
  };

  const handlePreSubmit = () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError("กรุณาใส่จำนวนเงินที่ถูกต้องและมากกว่า 0");
      return;
    }

    if (numericAmount > availableBalance) {
      setError("จำนวนเงินเกินยอดคงเหลือในบัญชี");
      return;
    }
    
    // ตรวจสอบเงื่อนไขตามวิธีการถอน
    if (withdrawMethod === "bank") {
      if (numericAmount < 100) {
        setError("การถอนเงินผ่านธนาคารต้องมียอดขั้นต่ำ 100 บาท");
        return;
      }
      if (!/^\d{10,12}$/.test(accountInfo)) {
        setAccountError("กรุณากรอกเลขบัญชีธนาคาร 10-12 หลัก");
        return;
      }
    } else {
      if (!/^\d{10}$/.test(accountInfo)) {
        setAccountError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
        return;
      }
    }

    setError("");
    setAccountError("");
    setShowConfirmation(true);
  };

  const handleSubmit = () => {
    const numericAmount = parseFloat(amount);
    setIsSubmitting(true);
    
    setTimeout(() => {
      onWithdraw(numericAmount, withdrawMethod, accountInfo);
      setAmount("");
      setAccountInfo("");
      setShowConfirmation(false);
      setIsSubmitting(false);
      setIsOpen(false);
      console.log(`Withdrawing: ${numericAmount} via ${withdrawMethod} to ${accountInfo}`);
    }, 800);
  };

  const resetForm = () => {
    setAmount("");
    setError("");
    setWithdrawMethod("bank");
    setAccountInfo("");
    setAccountError("");
    setShowConfirmation(false);
    setIsSubmitting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        resetForm();
      }
    }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden p-0 w-[95%] max-h-[95vh] overflow-y-auto">
        <DialogHeader className="bg-gradient-to-r from-red-600 to-red-700 p-4 sm:p-6 border-b border-red-800 text-white sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg sm:text-xl font-semibold flex items-center gap-3">
              <div className="bg-white/15 p-2 rounded-full">
                <ArrowDownRight className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span>ถอนเงินจากบัญชี</span>
                <span className="text-sm font-normal opacity-80">ถอนเงินเข้าบัญชีของคุณ</span>
              </div>
            </DialogTitle>
          </div>
        </DialogHeader>
        
        {!showConfirmation ? (
          <div className="p-4 sm:p-6 space-y-5">
            <div className="p-4 border rounded-xl bg-slate-50 border-slate-200">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-base font-medium text-slate-900">ยอดเงินที่ถอนได้</p>
                  <p className="text-sm text-slate-500">สามารถถอนได้สูงสุดตามยอดคงเหลือ</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-semibold text-slate-900">฿ {availableBalance.toLocaleString('th-TH')}</p>
                  <p className="text-sm text-slate-500">ยอดเงินคงเหลือในบัญชี</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-base font-medium text-slate-700">เลือกช่องทางการถอนเงิน</Label>
              <RadioGroup 
                value={withdrawMethod} 
                onValueChange={(value) => handleWithdrawMethodChange(value as "bank" | "truewallet")}
                className="space-y-3"
              >
                <div className={`p-4 border rounded-xl transition-all duration-200 ease-in-out hover:shadow-md ${withdrawMethod === "bank" ? "bg-slate-50 border-slate-400 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="bank" id="bank-withdraw" />
                    <Label htmlFor="bank-withdraw" className="flex items-center cursor-pointer">
                      <University className="w-5 h-5 mr-3 text-blue-600" />
                      <div>
                        <span className="font-medium text-base">บัญชีธนาคาร</span>
                        <p className="text-sm text-slate-500 mt-0.5">ถอนขั้นต่ำ 100 บาท</p>
                      </div>
                    </Label>
                  </div>
                </div>

                <div className={`p-4 border rounded-xl transition-all duration-200 ease-in-out hover:shadow-md ${withdrawMethod === "truewallet" ? "bg-slate-50 border-slate-400 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="truewallet" id="truewallet-withdraw" />
                    <Label htmlFor="truewallet-withdraw" className="flex items-center cursor-pointer">
                      <Wallet className="w-5 h-5 mr-3 text-red-500" />
                      <div>
                        <span className="font-medium text-base">ทรูมันนี่ วอลเล็ท</span>
                        <p className="text-sm text-slate-500 mt-0.5">ไม่มียอดถอนขั้นต่ำ</p>
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount-withdraw" className="text-base font-medium text-slate-700">
                ระบุจำนวนเงิน (บาท)
              </Label>
              <div className="relative">
                <Input
                  id="amount-withdraw"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="เช่น 500.00"
                  className={`text-lg h-12 pl-10 pr-4 border rounded-xl transition-colors focus:ring-2 ${error && amount ? 'border-red-500 focus:ring-red-300 focus:border-red-500' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-300'}`}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">฿</span>
              </div>
              {error && amount && (
                <p className="text-sm text-red-600 flex items-center mt-2">
                  <AlertCircle className="w-4 h-4 mr-2" /> {error}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="account-info" className="text-base font-medium text-slate-700 flex items-center">
                {withdrawMethod === "bank" ? "เลขบัญชีธนาคาร" : "เบอร์ทรูมันนี่ วอลเล็ท"}
                <Info className="w-4 h-4 text-slate-400 ml-2 cursor-help" />
              </Label>
              <div className="relative">
                <Input
                  id="account-info"
                  type={withdrawMethod === "bank" ? "text" : "tel"}
                  inputMode="numeric"
                  value={accountInfo}
                  onChange={handleAccountInfoChange}
                  placeholder={withdrawMethod === "bank" ? "เช่น 1234567890" : "0812345678"}
                  maxLength={withdrawMethod === "bank" ? 12 : 10}
                  className={`text-lg h-12 pl-4 pr-10 border rounded-xl transition-colors focus:ring-2 ${accountError ? 'border-red-500 focus:ring-red-300 focus:border-red-500' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-300'}`}
                />
                {accountInfo && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(accountInfo);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 transition-colors"
                    title="คัดลอก"
                  >
                    <Copy className="w-5 h-5" />
                  </button>
                )}
              </div>
              {accountError && (
                <p className="text-sm text-red-600 flex items-center mt-2">
                  <AlertCircle className="w-4 h-4 mr-2" /> {accountError}
                </p>
              )}
              <p className="text-sm text-slate-500">
                {withdrawMethod === "bank" 
                  ? "กรุณากรอกเลขบัญชีธนาคารที่ต้องการรับเงิน (10-12 หลัก)" 
                  : "กรอกเบอร์มือถือที่ลงทะเบียนกับทรูมันนี่ วอลเล็ท"}
              </p>
            </div>

            <div className="p-4 border rounded-xl bg-yellow-50 border-yellow-200">
              <div className="flex">
                <Info className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                <div className="space-y-2 text-sm text-slate-600">
                  <p className="font-medium text-slate-700">ข้อควรระวัง:</p>
                  <ul className="list-disc pl-4 space-y-1.5">
                    <li>ตรวจสอบข้อมูลบัญชีให้ถูกต้องก่อนทำรายการ</li>
                    <li>การถอนเงินจะใช้เวลาประมาณ 1-30 นาที</li>
                    <li>หากมีปัญหา กรุณาติดต่อเจ้าหน้าที่</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-center text-sm text-slate-500">
              <Shield className="w-4 h-4 mr-2 text-green-500" />
              การทำธุรกรรมของคุณได้รับการปกป้องด้วยการเข้ารหัสแบบ end-to-end
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-5">
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-800 mb-2">ยืนยันการถอนเงิน</h3>
              <p className="text-sm text-slate-600">กรุณาตรวจสอบข้อมูลก่อนยืนยันการถอนเงิน</p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">จำนวนเงิน:</span>
                <span className="text-base font-medium text-slate-800">{parseFloat(amount).toLocaleString('th-TH')} บาท</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">ช่องทางการถอนเงิน:</span>
                <span className="text-base font-medium text-slate-800 flex items-center">
                  {withdrawMethod === "bank" ? (
                    <>
                      <University className="w-4 h-4 mr-2 text-blue-600" />
                      <span>บัญชีธนาคาร</span>
                    </>
                  ) : (
                    <>
                      <Wallet className="w-4 h-4 mr-2 text-red-600" />
                      <span>ทรูมันนี่ วอลเล็ท</span>
                    </>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">
                  {withdrawMethod === "bank" ? "เลขบัญชีปลายทาง:" : "เบอร์วอลเล็ท:"}
                </span>
                <span className="text-sm font-medium text-slate-800 font-mono">
                  {withdrawMethod === "bank" 
                    ? accountInfo.replace(/(\d{3})(\d{6})(\d{1,3})/, '$1-$2-$3')
                    : accountInfo.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">ยอดเงินคงเหลือ:</span>
                <span className="text-sm font-medium text-slate-800">
                  {(availableBalance - parseFloat(amount)).toLocaleString('th-TH')} บาท
                </span>
              </div>
            </div>

            <div className="flex items-center text-sm text-slate-500 justify-center">
              <Lock className="w-4 h-4 mr-2 text-green-500" />
              การทำรายการนี้ปลอดภัยด้วยเทคโนโลยีการเข้ารหัส SSL
            </div>
          </div>
        )}
        
        <div className="bg-slate-50 p-4 sm:p-6 flex flex-col space-y-3 border-t border-slate-200 sticky bottom-0">
          {!showConfirmation ? (
            <>
              <Button
                onClick={handlePreSubmit}
                className="w-full bg-red-600 hover:bg-red-700 text-white transition-colors py-3 text-base shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed rounded-xl"
                disabled={
                  !amount || 
                  parseFloat(amount) <= 0 || 
                  parseFloat(amount) > availableBalance ||
                  (withdrawMethod === "bank" && parseFloat(amount) < 100) ||
                  !accountInfo ||
                  !!error ||
                  !!accountError
                }
              >
                ดำเนินการต่อ
              </Button>
              <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="w-full text-slate-700 hover:bg-slate-200 transition-colors py-3 text-base"
              >
                ยกเลิก
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleSubmit}
                className={`w-full bg-red-600 hover:bg-red-700 text-white transition-colors py-3 text-base shadow-sm hover:shadow-md flex items-center justify-center rounded-xl ${isSubmitting ? 'opacity-80' : ''}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    กำลังดำเนินการ...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 mr-2" />
                    ยืนยันการถอนเงิน
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowConfirmation(false)}
                className="w-full border-slate-300 text-slate-700 hover:bg-slate-200 transition-colors py-3 text-base rounded-xl"
                disabled={isSubmitting}
              >
                ย้อนกลับ
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
} 