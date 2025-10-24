"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BankAccount, userService } from "@/services/user";
import { useToast } from "@/components/ui/use-toast";
import {
  ArrowDownRight,
  ArrowUpRight,
  Loader2,
  Shield,
  AlertCircle,
  CreditCard,
  Landmark,
  Phone,
  Building,
  Wallet,
} from "lucide-react";

interface TransactionDialogProps {
  type: "deposit" | "withdraw";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (newBalance: number) => void;
  currentBalance: number;
}

export function TransactionDialog({
  type,
  open,
  onOpenChange,
  onSuccess,
  currentBalance,
}: TransactionDialogProps) {
  const [amount, setAmount] = useState<number>(0);
  const [selectedBankId, setSelectedBankId] = useState<string>("");
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingBanks, setIsLoadingBanks] = useState(false);
  const [error, setError] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "truewallet">(
    "bank"
  );
  const [phoneNumber, setPhoneNumber] = useState("");
  const { toast } = useToast();

  const title = type === "deposit" ? "เติมเงิน" : "ถอนเงิน";
  const description =
    type === "deposit"
      ? "เติมเงินเข้าบัญชีของคุณ"
      : "ถอนเงินจากบัญชีของคุณ ขั้นต่ำ 100 บาท";

  useEffect(() => {
    if (open && type === "withdraw") {
      loadBankAccounts();
    }
  }, [open, type]);

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  const loadBankAccounts = async () => {
    setIsLoadingBanks(true);
    try {
      const accounts = await userService.getBankAccounts();
      setBankAccounts(accounts);

      // ถ้ามีบัญชีหลัก ให้เลือกบัญชีหลักไว้ล่วงหน้า
      const defaultAccount = accounts.find((acc) => acc.isDefault);
      if (defaultAccount) {
        setSelectedBankId(defaultAccount.id);
      } else if (accounts.length > 0) {
        setSelectedBankId(accounts[0].id);
      }
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดข้อมูลบัญชีธนาคารได้",
        variant: "destructive",
      });
    } finally {
      setIsLoadingBanks(false);
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    setAmount(value);

    if (value <= 0) {
      setError("จำนวนเงินต้องมากกว่า 0");
    } else if (type === "withdraw" && value < 100) {
      setError("จำนวนเงินถอนต้องไม่น้อยกว่า 100 บาท");
    } else if (type === "withdraw" && value > currentBalance) {
      setError(
        `ยอดเงินไม่เพียงพอ ถอนได้ไม่เกิน ${currentBalance.toLocaleString(
          "th-TH"
        )} บาท`
      );
    } else {
      setError("");
    }
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  const handlePreSubmit = () => {
    if (amount <= 0) {
      setError("โปรดระบุจำนวนเงินให้ถูกต้อง");
      return;
    }

    if (type === "withdraw") {
      if (amount < 100) {
        setError("จำนวนเงินถอนต้องไม่น้อยกว่า 100 บาท");
        return;
      }

      if (amount > currentBalance) {
        setError("ยอดเงินไม่เพียงพอ");
        return;
      }

      if (paymentMethod === "bank" && !selectedBankId) {
        setError("กรุณาเลือกบัญชีธนาคาร");
        return;
      }

      if (paymentMethod === "truewallet" && phoneNumber.length !== 10) {
        setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลัก");
        return;
      }
    }

    setError("");
    setShowConfirmation(true);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setIsSubmitting(true);

    try {
      let result;
      if (type === "deposit") {
        result = await userService.deposit(
          amount,
          `เติมเงินจำนวน ${amount.toLocaleString("th-TH")} บาท`
        );
      } else {
        // สำหรับการถอนเงิน ส่งข้อมูลปลายทางตามที่เลือก
        if (paymentMethod === "bank") {
          result = await userService.withdraw(
            amount,
            selectedBankId,
            undefined,
            `ถอนเงินจำนวน ${amount.toLocaleString("th-TH")} บาท`
          );
        } else {
          result = await userService.withdraw(
            amount,
            undefined,
            phoneNumber,
            `ถอนเงินจำนวน ${amount.toLocaleString("th-TH")} บาท`
          );
        }
      }

      if (result.success) {
        toast({
          title: `${title}สำเร็จ`,
          description:
            (result as any).message ||
            `${title}จำนวน ${amount.toLocaleString("th-TH")} บาท เรียบร้อยแล้ว`,
        });
        onSuccess(result.balance);
        onOpenChange(false);
      }
    } catch (error: any) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description:
          error.message || `ไม่สามารถ${title.toLowerCase()}ได้ โปรดลองอีกครั้ง`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setShowConfirmation(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onOpenChange(false);
    }
  };

  // ฟังก์ชั่นช่วยเพิ่มเงินแบบรวดเร็ว
  const quickAddAmount = (value: number) => {
    setAmount((prev) => prev + value);
    setError("");
  };

  const resetForm = () => {
    setAmount(0);
    setError("");
    setSelectedBankId("");
    setShowConfirmation(false);
    setPaymentMethod("bank");
    setPhoneNumber("");
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("th-TH");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden rounded-xl w-[95%] max-h-[95vh] overflow-y-auto">
        <DialogHeader
          className={`${
            type === "deposit"
              ? "bg-gradient-to-r from-green-600 to-green-700"
              : "bg-gradient-to-r from-red-600 to-red-700"
          } p-4 sm:p-6 border-b ${
            type === "deposit" ? "border-green-800" : "border-red-800"
          } text-white sticky top-0 z-10`}
        >
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg sm:text-xl font-semibold flex items-center gap-3">
              <div className="bg-white/15 p-2 rounded-full">
                {type === "deposit" ? (
                  <ArrowDownRight className="h-5 w-5" />
                ) : (
                  <ArrowUpRight className="h-5 w-5" />
                )}
              </div>
              <div className="flex flex-col">
                <span>{title}</span>
                <span className="text-sm font-normal opacity-80">
                  {description}
                </span>
              </div>
            </DialogTitle>
          </div>
        </DialogHeader>

        {!showConfirmation ? (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="p-4 border rounded-xl bg-slate-50 border-slate-200">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-base font-medium text-slate-900">
                    ยอดเงินปัจจุบัน
                  </p>
                  <p className="text-sm text-slate-500">
                    {type === "withdraw"
                      ? "สามารถถอนได้ตามยอดคงเหลือ"
                      : "เติมเงินเพื่อเพิ่มยอดในบัญชี"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-semibold text-slate-900">
                    ฿ {formatCurrency(currentBalance)}
                  </p>
                  <p className="text-sm text-slate-500">
                    ยอดเงินคงเหลือในบัญชี
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="text-base font-medium">
                จำนวนเงิน (บาท)
              </Label>
              <div className="relative">
                <Input
                  id="amount"
                  type="number"
                  min={type === "withdraw" ? 100 : 1}
                  max={type === "withdraw" ? currentBalance : 1000000}
                  value={amount || ""}
                  onChange={handleAmountChange}
                  className="text-lg font-medium pl-8 h-12"
                  required
                />
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  ฿
                </span>
              </div>
            </div>

            {error && (
              <div className="flex items-start space-x-2 p-3 bg-red-50 text-red-700 rounded-md text-sm">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Quick amount buttons */}
            <div>
              <p className="text-sm text-gray-500 mb-2">
                เลือกจำนวนเงินอย่างรวดเร็ว
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[100, 500, 1000, 5000].map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => quickAddAmount(value)}
                    className="h-10"
                  >
                    +{value}
                  </Button>
                ))}
              </div>
            </div>

            {type === "withdraw" && (
              <div className="space-y-3 pt-2">
                <Label className="text-base font-medium">วิธีการถอนเงิน</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`p-3 border rounded-md flex flex-col items-center space-y-2 cursor-pointer ${
                      paymentMethod === "bank"
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200"
                    }`}
                    onClick={() => setPaymentMethod("bank")}
                  >
                    <div
                      className={`p-2 rounded-full ${
                        paymentMethod === "bank" ? "bg-blue-100" : "bg-gray-100"
                      }`}
                    >
                      <Building
                        className={`h-5 w-5 ${
                          paymentMethod === "bank"
                            ? "text-blue-600"
                            : "text-gray-500"
                        }`}
                      />
                    </div>
                    <span className="text-sm font-medium">บัญชีธนาคาร</span>
                  </div>
                  <div
                    className={`p-3 border rounded-md flex flex-col items-center space-y-2 cursor-pointer ${
                      paymentMethod === "truewallet"
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200"
                    }`}
                    onClick={() => setPaymentMethod("truewallet")}
                  >
                    <div
                      className={`p-2 rounded-full ${
                        paymentMethod === "truewallet"
                          ? "bg-blue-100"
                          : "bg-gray-100"
                      }`}
                    >
                      <Wallet
                        className={`h-5 w-5 ${
                          paymentMethod === "truewallet"
                            ? "text-blue-600"
                            : "text-gray-500"
                        }`}
                      />
                    </div>
                    <span className="text-sm font-medium">TrueWallet</span>
                  </div>
                </div>

                {paymentMethod === "bank" ? (
                  <div className="space-y-2 pt-2">
                    <Label htmlFor="bank" className="text-sm font-medium">
                      บัญชีธนาคาร
                    </Label>
                    {isLoadingBanks ? (
                      <div className="flex items-center justify-center py-2 text-sm text-gray-500">
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        กำลังโหลดข้อมูลบัญชี...
                      </div>
                    ) : bankAccounts.length === 0 ? (
                      <Card>
                        <CardContent className="p-4 text-center">
                          <p className="text-sm text-gray-500 mb-2">
                            คุณยังไม่มีบัญชีธนาคาร
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              onOpenChange(false);
                              toast({
                                title: "โปรดเพิ่มบัญชีธนาคาร",
                                description:
                                  "กรุณาเพิ่มบัญชีธนาคารในหน้าความปลอดภัยก่อนถอนเงิน",
                              });
                            }}
                          >
                            เพิ่มบัญชีธนาคาร
                          </Button>
                        </CardContent>
                      </Card>
                    ) : (
                      <Select
                        value={selectedBankId}
                        onValueChange={setSelectedBankId}
                      >
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="เลือกบัญชีธนาคาร" />
                        </SelectTrigger>
                        <SelectContent>
                          {bankAccounts.map((account) => (
                            <SelectItem key={account.id} value={account.id}>
                              {account.bankName} - {account.accountNumber}
                              {account.isDefault ? " (บัญชีหลัก)" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2 pt-2">
                    <Label htmlFor="phone" className="text-sm font-medium">
                      เบอร์โทรศัพท์ TrueWallet
                    </Label>
                    <div className="relative">
                      <Phone className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                      <Input
                        id="phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={handlePhoneNumberChange}
                        className="pl-10 h-12"
                        placeholder="0812345678"
                        maxLength={10}
                      />
                    </div>
                    <p className="text-xs text-gray-500">
                      กรุณากรอกเบอร์โทรศัพท์ที่ผูกกับบัญชี TrueWallet ของคุณ
                    </p>
                  </div>
                )}
              </div>
            )}

            {type === "deposit" && (
              <div className="space-y-3 pt-2">
                <Label className="text-base font-medium">วิธีการเติมเงิน</Label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    className={`p-3 border rounded-md flex flex-col items-center space-y-2 cursor-pointer border-blue-500 bg-blue-50`}
                  >
                    <div className="p-2 rounded-full bg-blue-100">
                      <Building className="h-5 w-5 text-blue-600" />
                    </div>
                    <span className="text-sm font-medium">
                      โอนเงินผ่านธนาคาร
                    </span>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-700 mt-4">
                  <p className="font-medium mb-2">ขั้นตอนการเติมเงิน</p>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>โอนเงินไปยังบัญชีธนาคารของเรา</li>
                    <li>แนบสลิปการโอนเงินในระบบ</li>
                    <li>รอการยืนยันการเติมเงินจากทีมงาน (ภายใน 15 นาที)</li>
                  </ol>
                </div>

                <div className="p-4 border rounded-lg">
                  <p className="font-medium mb-2">บัญชีธนาคารสำหรับเติมเงิน</p>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gray-100 rounded-full">
                        <Landmark className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">ธนาคารกสิกรไทย</p>
                        <p className="text-sm text-gray-500">123-4-56789-0</p>
                        <p className="text-sm text-gray-500">
                          บริษัท เอ็มจี เกมมิ่ง จำกัด
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="p-5 border rounded-xl bg-slate-50 border-slate-200">
              <div className="text-center mb-4">
                <div
                  className={`mx-auto p-3 rounded-full ${
                    type === "deposit" ? "bg-green-100" : "bg-red-100"
                  } inline-block`}
                >
                  {type === "deposit" ? (
                    <ArrowDownRight className={`h-8 w-8 text-green-600`} />
                  ) : (
                    <ArrowUpRight className={`h-8 w-8 text-red-600`} />
                  )}
                </div>
                <h3 className="text-lg font-semibold mt-2">ยืนยันการ{title}</h3>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                  <span className="text-gray-600">จำนวนเงิน</span>
                  <span className="font-semibold text-lg">
                    ฿ {formatCurrency(amount)}
                  </span>
                </div>

                {type === "withdraw" && paymentMethod === "bank" && (
                  <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                    <span className="text-gray-600">บัญชีปลายทาง</span>
                    <span className="font-medium">
                      {
                        bankAccounts.find((acc) => acc.id === selectedBankId)
                          ?.bankName
                      }{" "}
                      -
                      {
                        bankAccounts.find((acc) => acc.id === selectedBankId)
                          ?.accountNumber
                      }
                    </span>
                  </div>
                )}

                {type === "withdraw" && paymentMethod === "truewallet" && (
                  <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                    <span className="text-gray-600">TrueWallet</span>
                    <span className="font-medium">{phoneNumber}</span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2">
                  <span className="text-gray-600">
                    ยอดเงินหลัง{type === "deposit" ? "เติม" : "ถอน"}
                  </span>
                  <span className="font-semibold text-lg">
                    ฿{" "}
                    {formatCurrency(
                      type === "deposit"
                        ? currentBalance + amount
                        : currentBalance - amount
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 flex items-center">
                <Shield className="h-5 w-5 text-blue-500 mr-2" />
                <p className="text-sm text-gray-600">
                  การทำรายการนี้ปลอดภัยและเข้ารหัสข้อมูล
                </p>
              </div>
            </div>
          </div>
        )}

        <div
          className={`${
            type === "deposit" ? "bg-green-50" : "bg-red-50"
          } p-4 sm:p-6 flex flex-col space-y-3 border-t border-slate-200 sticky bottom-0`}
        >
          {!showConfirmation ? (
            <>
              <Button
                onClick={handlePreSubmit}
                className={`w-full py-3 text-base shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed rounded-xl ${
                  type === "deposit"
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-red-600 hover:bg-red-700 text-white"
                }`}
                disabled={
                  amount <= 0 ||
                  (type === "withdraw" && amount > currentBalance) ||
                  (type === "withdraw" &&
                    paymentMethod === "bank" &&
                    !selectedBankId) ||
                  (type === "withdraw" &&
                    paymentMethod === "truewallet" &&
                    phoneNumber.length !== 10) ||
                  !!error
                }
              >
                ดำเนินการต่อ
              </Button>
              <Button
                variant="ghost"
                onClick={handleClose}
                className="w-full text-slate-700 hover:bg-slate-200 transition-colors py-3 text-base"
              >
                ยกเลิก
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={handleSubmit}
                className={`w-full py-3 text-base shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed rounded-xl ${
                  type === "deposit"
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-red-600 hover:bg-red-700 text-white"
                }`}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    กำลังดำเนินการ...
                  </>
                ) : (
                  `ยืนยันการ${title}`
                )}
              </Button>
              <Button
                variant="ghost"
                onClick={() => setShowConfirmation(false)}
                className="w-full text-slate-700 hover:bg-slate-200 transition-colors py-3 text-base"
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
