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
  ArrowUpRight,
  X,
  University,
  Wallet,
  CheckCircle,
  AlertCircle,
  Shield,
  Lock,
  CheckCircle2,
  Phone,
  Upload,
  XCircle
} from "lucide-react";
import { useState } from "react";

interface DepositModalProps {
  children: React.ReactNode;
  onDeposit: (amount: number, paymentMethod: string, phoneNumber?: string, slipFile?: File) => void;
}

export function DepositModal({ children, onDeposit }: DepositModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "truewallet">("bank");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipError, setSlipError] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setAmount(value);
      
      if (value === "") {
        setError("");
      } else if (parseFloat(value) <= 0) {
        setError("จำนวนเงินต้องมากกว่า 0");
      } else if (paymentMethod === "bank" && parseFloat(value) < 100) {
        setError("การฝากเงินผ่านธนาคารต้องมียอดขั้นต่ำ 100 บาท");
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

  const handleSlipFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setSlipError("ขนาดไฟล์ต้องไม่เกิน 5MB");
        setSlipFile(null);
        setPreviewUrl(null);
        e.target.value = '';
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        setSlipError("รองรับเฉพาะไฟล์รูปภาพ (JPG, JPEG, PNG)");
        setSlipFile(null);
        setPreviewUrl(null);
        e.target.value = '';
        return;
      }
      setSlipFile(file);
      setSlipError("");
      // สร้าง URL สำหรับพรีวิวรูปภาพ
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const handlePaymentMethodChange = (value: "bank" | "truewallet") => {
    setPaymentMethod(value);
    setError("");
    setSlipFile(null);
    setSlipError("");

    // ตรวจสอบจำนวนเงินขั้นต่ำหากเปลี่ยนวิธีการฝาก
    if (amount) {
      const numericAmount = parseFloat(amount);
      if (value === "bank" && numericAmount < 100) {
        setError("การฝากเงินผ่านธนาคารต้องมียอดขั้นต่ำ 100 บาท");
      }
    }
  };

  const handlePreSubmit = () => {
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError("กรุณาใส่จำนวนเงินที่ถูกต้องและมากกว่า 0");
      return;
    }
    
    // ตรวจสอบเงื่อนไขตามวิธีการฝาก
    if (paymentMethod === "bank") {
      if (numericAmount < 100) {
        setError("การฝากเงินผ่านธนาคารต้องมียอดขั้นต่ำ 100 บาท");
        return;
      }
      if (!slipFile) {
        setSlipError("กรุณาแนบสลิปการโอนเงิน");
        return;
      }
    } else if (paymentMethod === "truewallet") {
      if (phoneNumber.length !== 10) {
        setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
        return;
      }
    }
    setError("");
    setSlipError("");
    setShowConfirmation(true);
  };

  const handleSubmit = () => {
    const numericAmount = parseFloat(amount);
    setIsSubmitting(true);
    
    setTimeout(() => {
      if (paymentMethod === "bank") {
        onDeposit(numericAmount, paymentMethod, undefined, slipFile || undefined);
      } else {
        onDeposit(numericAmount, paymentMethod, phoneNumber);
      }
      setAmount("");
      setPhoneNumber("");
      setSlipFile(null);
      setShowConfirmation(false);
      setIsSubmitting(false);
      setIsOpen(false);
      console.log(`Depositing: ${numericAmount} via ${paymentMethod} ${paymentMethod === "truewallet" ? `with phone ${phoneNumber}` : ''}`);
    }, 800);
  };

  const clearSlip = () => {
    setSlipFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const resetForm = () => {
    setAmount("");
    setError("");
    setPaymentMethod("bank");
    setPhoneNumber("");
    clearSlip();
    setSlipError("");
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
      <DialogContent className="sm:max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden p-0 w-[95%] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 sm:p-6 border-b border-blue-800 text-white sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg sm:text-xl font-semibold flex items-center">
              <div className="bg-white/15 p-2 rounded-full mr-3">
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              เติมเงินเข้าบัญชี
            </DialogTitle>
            <div className="flex items-center text-xs sm:text-sm bg-white/10 rounded-full py-1 px-2 sm:px-3">
              <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 sm:mr-1.5" />
              <span>การทำรายการปลอดภัย</span>
            </div>
          </div>
        </DialogHeader>
        
        {!showConfirmation ? (
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-medium text-slate-700">เลือกช่องทางการชำระเงิน</Label>
              <RadioGroup 
                value={paymentMethod} 
                onValueChange={(value) => handlePaymentMethodChange(value as "bank" | "truewallet")}
                className="space-y-2 sm:space-y-3"
              >
                <div className={`p-3 sm:p-4 border rounded-lg transition-all duration-200 ease-in-out hover:shadow-md ${paymentMethod === "bank" ? "bg-slate-50 border-slate-400 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="bank" id="bank" />
                    <Label htmlFor="bank" className="flex items-center cursor-pointer">
                      <University className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-600" />
                      <div>
                        <span className="font-medium text-sm sm:text-base">โอนผ่านบัญชีธนาคาร</span>
                        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">ฝากเงินขั้นต่ำ 100 บาท</p>
                      </div>
                    </Label>
                  </div>
                </div>

                <div className={`p-3 sm:p-4 border rounded-lg transition-all duration-200 ease-in-out hover:shadow-md ${paymentMethod === "truewallet" ? "bg-slate-50 border-slate-400 shadow-sm" : "bg-white border-slate-200"}`}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="truewallet" id="truewallet" />
                    <Label htmlFor="truewallet" className="flex items-center cursor-pointer">
                      <Wallet className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-red-500" />
                      <div>
                        <span className="font-medium text-sm sm:text-base">ทรูมันนี่ วอลเล็ท</span>
                        <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">ไม่มียอดฝากขั้นต่ำ</p>
                      </div>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount-deposit" className="text-sm font-medium text-slate-700">
                ระบุจำนวนเงิน (บาท)
              </Label>
              <div className="relative">
                <Input
                  id="amount-deposit"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="เช่น 500.00"
                  className={`text-base sm:text-lg h-10 sm:h-12 pl-8 sm:pl-10 pr-4 border rounded-lg transition-colors focus:ring-2 ${error && amount ? 'border-red-500 focus:ring-red-300 focus:border-red-500' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-300'}`}
                />
                <span className="absolute left-3 sm:left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base sm:text-lg">฿</span>
              </div>
              {error && amount && (
                <p className="text-xs text-red-600 flex items-center mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 mr-1" /> {error}
                </p>
              )}
            </div>

            {paymentMethod === "bank" && (
              <div className="space-y-3 sm:space-y-4">
                <div className="p-3 sm:p-4 border rounded-lg bg-blue-50 border-blue-200">
                  <div className="space-y-2 text-[11px] sm:text-xs text-slate-600">
                    <p className="font-semibold text-slate-700">ข้อมูลบัญชีสำหรับโอนเงิน:</p>
                    <p><strong>ธนาคาร:</strong> กสิกรไทย (KBank)</p>
                    <p><strong>ชื่อบัญชี:</strong> บริษัท เอ็มจี-ยูไอ จำกัด</p>
                    <p><strong>เลขที่บัญชี:</strong> <span className="font-mono font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">123-4-56789-0</span></p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slip-upload" className="text-sm font-medium text-slate-700 flex items-center">
                    แนบสลิปการโอนเงิน <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="slip-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/jpg"
                      onChange={handleSlipFileChange}
                      className={`text-xs sm:text-sm cursor-pointer file:cursor-pointer file:mr-3 sm:file:mr-4 file:py-1.5 sm:file:py-2 file:px-3 sm:file:px-4 file:rounded-md file:border-0 file:text-xs sm:file:text-sm file:font-medium file:bg-blue-600 file:text-white hover:file:bg-blue-700 ${slipError ? 'border-red-500 focus:ring-red-300' : ''}`}
                    />
                    <Upload className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400 pointer-events-none" />
                  </div>
                  {slipFile && (
                    <div className="mt-3">
                      <div className="relative w-full max-w-[140px] sm:max-w-[200px] aspect-[3/4] rounded-lg overflow-hidden border border-slate-200">
                        {previewUrl && (
                          <>
                            <Image
                              src={previewUrl}
                              alt="ตัวอย่างสลิป"
                              fill
                              className="object-cover"
                            />
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                clearSlip();
                              }}
                              className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 p-1 bg-white/80 rounded-full hover:bg-white/100 transition-colors"
                            >
                              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />
                            </button>
                          </>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-xs text-green-600 flex items-center mt-2">
                        <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" /> {slipFile.name}
                      </p>
                    </div>
                  )}
                  {slipError && (
                    <p className="text-[11px] sm:text-xs text-red-600 flex items-center mt-1.5">
                      <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" /> {slipError}
                    </p>
                  )}
                  <p className="text-[11px] sm:text-xs text-slate-500">รองรับไฟล์ JPG, JPEG, PNG ขนาดไม่เกิน 5MB</p>
                </div>
              </div>
            )}

            {paymentMethod === "truewallet" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone-number" className="text-sm font-medium text-slate-700">
                    เบอร์ทรูมันนี่ วอลเล็ทของคุณ
                  </Label>
                  <div className="relative">
                    <Input
                      id="phone-number"
                      type="tel"
                      inputMode="numeric"
                      value={phoneNumber}
                      onChange={handlePhoneNumberChange}
                      placeholder="0812345678"
                      className={`text-base sm:text-lg h-10 sm:h-12 pl-9 sm:pl-10 pr-4 border rounded-lg transition-colors focus:ring-2 ${error && phoneNumber.length > 0 && phoneNumber.length < 10 ? 'border-red-500 focus:ring-red-300 focus:border-red-500' : 'border-slate-300 focus:border-blue-500 focus:ring-blue-300'}`}
                    />
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-500">กรอกเบอร์มือถือที่ลงทะเบียนกับทรูมันนี่ วอลเล็ท</p>
                  {error && phoneNumber.length > 0 && phoneNumber.length < 10 && (
                    <p className="text-[11px] sm:text-xs text-red-600 flex items-center mt-1.5">
                      <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1" /> {error}
                    </p>
                  )}
                </div>

                <div className="p-3 sm:p-4 border rounded-lg bg-red-50 border-red-200 space-y-2 text-[11px] sm:text-xs text-slate-600">
                  <p className="font-semibold text-slate-700">วิธีการฝากเงินผ่านทรูมันนี่ วอลเล็ท:</p>
                  <p>1. เปิดแอป TrueMoney Wallet ในมือถือ</p>
                  <p>2. เลือกเมนู "จ่ายเงิน" หรือ "สแกนจ่าย"</p>
                  <p>3. ใส่เบอร์โทร <span className="font-mono font-semibold text-red-700 bg-red-50 px-1.5 py-0.5 rounded">08X-XXX-XXXX</span> หรือสแกน QR Code</p>
                  <p>4. ใส่จำนวนเงินที่ต้องการฝากและ <span className="font-semibold text-red-600">ระบุ Username ของคุณในหมายเหตุ</span></p>
                  <p>5. ยืนยันการโอนและรอระบบตรวจสอบ (5-15 นาที)</p>
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-center text-[11px] sm:text-xs text-slate-500">
              <Shield className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1.5 text-green-500" />
              การทำธุรกรรมของคุณได้รับการปกป้องด้วยการเข้ารหัสแบบ end-to-end
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
            <div className="text-center py-3 sm:py-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              </div>
              <h3 className="text-base sm:text-lg font-medium text-slate-800 mb-1">ยืนยันการเติมเงิน</h3>
              <p className="text-xs sm:text-sm text-slate-600">กรุณาตรวจสอบข้อมูลก่อนยืนยันการเติมเงิน</p>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm text-slate-600">จำนวนเงิน:</span>
                <span className="text-sm sm:text-base font-medium text-slate-800">{parseFloat(amount).toLocaleString('th-TH')} บาท</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm text-slate-600">ช่องทางการชำระเงิน:</span>
                <span className="text-sm sm:text-base font-medium text-slate-800 flex items-center">
                  {paymentMethod === "bank" ? (
                    <>
                      <University className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 text-blue-600" />
                      <span>โอนผ่านบัญชีธนาคาร</span>
                    </>
                  ) : (
                    <>
                      <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 text-red-600" />
                      <span>ทรูมันนี่ วอลเล็ท</span>
                    </>
                  )}
                </span>
              </div>

              {paymentMethod === "bank" && (
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm text-slate-600">บัญชีรับโอน:</span>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">กสิกรไทย (123-4-56789-0)</span>
                </div>
              )}

              {paymentMethod === "truewallet" && (
                <div className="flex justify-between items-center">
                  <span className="text-xs sm:text-sm text-slate-600">เบอร์วอลเล็ท:</span>
                  <span className="text-xs sm:text-sm font-medium text-slate-800">{phoneNumber.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}</span>
                </div>
              )}

              {paymentMethod === "bank" && slipFile && previewUrl && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-xs sm:text-sm text-slate-600">สลิปการโอนเงิน:</span>
                    <span className="text-xs sm:text-sm font-medium text-green-600 flex items-center">
                      <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5" />
                      {slipFile.name}
                    </span>
                  </div>
                  <div className="relative w-full max-w-[120px] sm:max-w-[160px] aspect-[3/4] mx-auto mt-2 sm:mt-3 rounded-lg overflow-hidden border border-slate-200">
                    <Image
                      src={previewUrl}
                      alt="สลิปการโอนเงิน"
                      fill
                      className="object-cover"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center text-[11px] sm:text-xs text-slate-500 justify-center">
              <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1.5 text-green-500" />
              การทำรายการนี้ปลอดภัยด้วยเทคโนโลยีการเข้ารหัส SSL
            </div>
          </div>
        )}
        
        <DialogFooter className="bg-slate-50 p-4 sm:p-6 flex flex-col-reverse sm:flex-row sm:justify-end space-y-2 sm:space-y-0 space-y-reverse sm:space-x-3 border-t border-slate-200 sticky bottom-0">
          {!showConfirmation ? (
            <>
              <Button
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="w-full sm:w-auto text-slate-700 hover:bg-slate-200 transition-colors py-2 sm:py-2.5 text-sm"
              >
                <X className="w-4 h-4 mr-1.5" />
                ยกเลิก
              </Button>
              <Button
                onClick={handlePreSubmit}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white transition-colors py-2 sm:py-2.5 text-sm shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={
                  !amount || 
                  parseFloat(amount) <= 0 || 
                  (paymentMethod === "bank" && parseFloat(amount) < 100) ||
                  (paymentMethod === "truewallet" && phoneNumber.length !== 10 && phoneNumber.length > 0) ||
                  !!error
                }
              >
                ดำเนินการต่อ
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setShowConfirmation(false)}
                className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-200 transition-colors py-2 sm:py-2.5 text-sm"
                disabled={isSubmitting}
              >
                ย้อนกลับ
              </Button>
              <Button
                onClick={handleSubmit}
                className={`w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white transition-colors py-2 sm:py-2.5 text-sm shadow-sm hover:shadow-md flex items-center justify-center ${isSubmitting ? 'opacity-80' : ''}`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    กำลังดำเนินการ...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-1.5" />
                    ยืนยันการเติมเงิน
                  </>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 