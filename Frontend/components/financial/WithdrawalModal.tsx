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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDownRight, X, Landmark, AlertCircle, Info, Shield, Lock, CheckCircle, CheckCircle2, Fingerprint, CreditCard, Building, Plus, Wallet, Phone } from "lucide-react";
import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface WithdrawalModalProps {
  children: React.ReactNode; // For the trigger button
  currentBalance: number;
  onWithdraw: (amount: number, bankAccountId: string, withdrawalMethod?: string, phoneNumber?: string) => void; // Callback when withdrawal is confirmed
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", minimumFractionDigits: 2 }).format(amount);
};

// Dummy bank accounts data - ควรมาจาก props หรือ context ในแอปจริง
const userBankAccounts = [
  { id: "acc_001", name: "ธ.กสิกรไทย (...1234)", icon: <Landmark className="w-5 h-5 text-green-600" />, ownerName: "คุณสมชาย ใจดี" },
  { id: "acc_002", name: "ธ.ไทยพาณิชย์ (...5678)", icon: <Building className="w-5 h-5 text-purple-600" />, ownerName: "คุณสมชาย ใจดี" },
  { id: "acc_003", name: "ธ.กรุงเทพ (...9012)", icon: <CreditCard className="w-5 h-5 text-blue-600" />, ownerName: "คุณสมชาย ใจดี" },
  // เพิ่มธนาคารอื่นๆ หรือ TrueMoney Wallet ที่นี่ได้ ถ้าต้องการให้ถอนเข้า Wallet
];

export function WithdrawalModal({ children, currentBalance, onWithdraw }: WithdrawalModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [selectedAccountId, setSelectedAccountId] = useState<string | undefined>(
    userBankAccounts.length > 0 ? userBankAccounts[0].id : undefined
  );
  const [withdrawalMethod, setWithdrawalMethod] = useState<"bank" | "truewallet">("bank");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showAddBankForm, setShowAddBankForm] = useState(false);
  const [error, setError] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAccount = userBankAccounts.find(account => account.id === selectedAccountId);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(value)) { // Allow up to 2 decimal places
      setAmount(value);
      const numericValue = parseFloat(value);
      
      if (value === "") {
        setError("");
      } else if (numericValue <= 0) {
        setError("จำนวนเงินต้องมากกว่า 0");
      } else if (withdrawalMethod === "bank" && numericValue < 100) {
        setError("การถอนเงินผ่านธนาคารต้องมีขั้นต่ำ 100 บาท");
      } else if (numericValue > currentBalance) {
        setError(`ถอนได้ไม่เกิน ${formatCurrency(currentBalance)}`);
      } else {
        setError("");
      }
    } else if (value === "") {
      setAmount("");
      setError("");
    }
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 10) {
      setPhoneNumber(value);
      if (value.length > 0 && value.length < 10) {
        setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
      } else {
        setError("");
      }
    }
  };

  const handleWithdrawalMethodChange = (value: "bank" | "truewallet") => {
    setWithdrawalMethod(value);
    setError("");

    // ตรวจสอบจำนวนเงินขั้นต่ำหากเปลี่ยนวิธีการถอน
    if (amount) {
      const numericAmount = parseFloat(amount);
      if (value === "bank" && numericAmount < 100) {
        setError("การถอนเงินผ่านธนาคารต้องมีขั้นต่ำ 100 บาท");
      }
    }
  };

  const handlePreSubmit = () => {
    const numericAmount = parseFloat(amount);
    // Validate amount
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError("กรุณาใส่จำนวนเงินที่ถูกต้องและมากกว่า 0");
      return;
    }
    if (numericAmount > currentBalance) {
      setError(`ยอดเงินไม่เพียงพอ ถอนได้ไม่เกิน ${formatCurrency(currentBalance)}`);
      return;
    }
    
    // ตรวจสอบเงื่อนไขตามวิธีการถอน
    if (withdrawalMethod === "bank") {
      if (numericAmount < 100) {
        setError("การถอนเงินผ่านธนาคารต้องมีขั้นต่ำ 100 บาท");
        return;
      }
      if (!selectedAccountId) {
        setError("กรุณาเลือกบัญชีธนาคารสำหรับรับเงิน");
        return;
      }
    } else if (withdrawalMethod === "truewallet") {
      if (phoneNumber.length !== 10) {
        setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
        return;
      }
    }
    
    setError("");
    setShowConfirmation(true);
  };

  const handleSubmit = () => {
    const numericAmount = parseFloat(amount);
    setIsSubmitting(true);
    
    // Simulate API call delay
    setTimeout(() => {
      if (withdrawalMethod === "bank") {
        onWithdraw(numericAmount, selectedAccountId!, "bank");
      } else {
        onWithdraw(numericAmount, "truewallet", "truewallet", phoneNumber);
      }
      
      setAmount("");
      setPhoneNumber("");
      setShowConfirmation(false);
      setIsSubmitting(false);
      setIsOpen(false);
      console.log(`Withdrawing: ${numericAmount} via ${withdrawalMethod} ${withdrawalMethod === "bank" ? `to account ${selectedAccountId}` : `to phone number ${phoneNumber}`}`);
    }, 800);
  };

  const resetForm = () => {
    setAmount("");
    setError("");
    setWithdrawalMethod("bank");
    setPhoneNumber("");
    setSelectedAccountId(userBankAccounts.length > 0 ? userBankAccounts[0].id : undefined);
    setShowConfirmation(false);
    setIsSubmitting(false);
    setShowAddBankForm(false);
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
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="p-4 border rounded-xl bg-slate-50 border-slate-200">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-base font-medium text-slate-900">ยอดเงินที่ถอนได้</p>
                  <p className="text-sm text-slate-500">สามารถถอนได้สูงสุดตามยอดคงเหลือ</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-semibold text-slate-900">฿ {currentBalance.toLocaleString('th-TH')}</p>
                  <p className="text-sm text-slate-500">ยอดเงินคงเหลือในบัญชี</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium text-slate-700 block mb-2">ช่องทางการถอนเงิน</Label>
              <RadioGroup 
                value={withdrawalMethod} 
                onValueChange={(value) => handleWithdrawalMethodChange(value as "bank" | "truewallet")}
                className="space-y-3"
              >
                <div className={`p-4 border rounded-xl transition-all duration-200 ease-in-out hover:shadow-md ${withdrawalMethod === "bank" ? "bg-slate-50 border-slate-400 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="bank" id="bank" className="w-5 h-5" />
                    <Label htmlFor="bank" className="flex items-center cursor-pointer flex-1">
                      <Landmark className="w-5 h-5 mr-3 text-blue-600" />
                      <div>
                        <span className="font-medium text-base">บัญชีธนาคาร</span>
                        <p className="text-sm text-slate-500 mt-0.5">ถอนขั้นต่ำ 100 บาท</p>
                      </div>
                    </Label>
                  </div>
                </div>

                <div className={`p-4 border rounded-xl transition-all duration-200 ease-in-out hover:shadow-md ${withdrawalMethod === "truewallet" ? "bg-slate-50 border-slate-400 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="truewallet" id="truewallet" className="w-5 h-5" />
                    <Label htmlFor="truewallet" className="flex items-center cursor-pointer flex-1">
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
              <Label htmlFor="amount-withdraw" className="text-sm font-medium text-slate-700 block">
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

            {withdrawalMethod === "bank" ? (
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700 block">เลือกบัญชีธนาคาร</Label>
                <div className="space-y-3">
                  {userBankAccounts.map((account) => (
                    <div
                      key={account.id}
                      className={`p-4 border rounded-xl transition-all duration-200 ease-in-out cursor-pointer ${
                        selectedAccountId === account.id
                          ? "bg-slate-50 border-slate-400 shadow-sm"
                          : "bg-white border-slate-200 hover:shadow-md"
                      }`}
                      onClick={() => setSelectedAccountId(account.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {account.icon}
                          <div>
                            <p className="font-medium text-slate-900">{account.name}</p>
                            <p className="text-sm text-slate-500">{account.ownerName}</p>
                          </div>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedAccountId === account.id ? "border-blue-600 bg-blue-600" : "border-slate-300"}`}>
                          {selectedAccountId === account.id && (
                            <CheckCircle className="w-4 h-4 text-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="phone-number" className="text-sm font-medium text-slate-700 block">
                  เบอร์ทรูมันนี่ วอลเล็ท
                </Label>
                <div className="relative">
                  <Input
                    id="phone-number"
                    type="tel"
                    inputMode="numeric"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="0812345678"
                    className="text-lg h-12 pl-10 pr-4 border rounded-xl"
                  />
                  <Phone className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
                <p className="text-sm text-slate-500">
                  กรอกเบอร์มือถือที่ลงทะเบียนกับทรูมันนี่ วอลเล็ท
                </p>
              </div>
            )}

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
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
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
                  {withdrawalMethod === "bank" ? (
                    <>
                      <Landmark className="w-4 h-4 mr-2 text-blue-600" />
                      <span>บัญชีธนาคาร</span>
                    </>
                  ) : (
                    <>
                      <Wallet className="w-4 h-4 mr-2 text-red-500" />
                      <span>ทรูมันนี่ วอลเล็ท</span>
                    </>
                  )}
                </span>
              </div>
              {withdrawalMethod === "bank" && selectedAccount && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">บัญชีปลายทาง:</span>
                  <span className="text-base font-medium text-slate-800 flex items-center">
                    {selectedAccount.icon}
                    <span className="ml-2">{selectedAccount.name}</span>
                  </span>
                </div>
              )}
              {withdrawalMethod === "truewallet" && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">เบอร์วอลเล็ท:</span>
                  <span className="text-base font-medium text-slate-800">{phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">ยอดเงินคงเหลือ:</span>
                <span className="text-sm font-medium text-slate-800">
                  {(currentBalance - parseFloat(amount)).toLocaleString('th-TH')} บาท
                </span>
              </div>
            </div>

            <div className="flex items-center text-sm text-slate-500 justify-center">
              <Lock className="w-4 h-4 mr-2" />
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
                  parseFloat(amount) > currentBalance ||
                  (withdrawalMethod === "bank" && parseFloat(amount) < 100) ||
                  (withdrawalMethod === "bank" && !selectedAccountId) ||
                  (withdrawalMethod === "truewallet" && phoneNumber.length !== 10) ||
                  !!error
                }
              >
                ดำเนินการต่อ
              </Button>
              <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="w-full text-slate-700 hover:bg-slate-200 transition-colors py-3 text-base rounded-xl"
              >
                ยกเลิก
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleSubmit}
                className="w-full bg-red-600 hover:bg-red-700 text-white transition-colors py-3 text-base shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed rounded-xl"
                disabled={isSubmitting}
              >
                {isSubmitting ? "กำลังทำรายการ..." : "ยืนยันการถอนเงิน"}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowConfirmation(false)}
                className="w-full text-slate-700 hover:bg-slate-200 transition-colors py-3 text-base rounded-xl"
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