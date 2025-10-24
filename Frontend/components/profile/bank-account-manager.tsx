"use client";

import { useState, useEffect } from "react";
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
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BankAccount, userService } from "@/services/user";
import { useToast } from "@/components/ui/use-toast";
import {
  CreditCard,
  Trash2,
  PlusCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// รายชื่อธนาคารในไทย
const THAI_BANKS = [
  { value: "kbank", label: "กสิกรไทย", logo: "/images/banks/kbank.svg" },
  { value: "scb", label: "ไทยพาณิชย์", logo: "/images/banks/scb.svg" },
  { value: "ktb", label: "กรุงไทย", logo: "/images/banks/ktb.png" },
  { value: "bbl", label: "กรุงเทพ", logo: "/images/banks/bbl.png" },
  { value: "bay", label: "กรุงศรีอยุธยา", logo: "/images/banks/krungsri.svg" },
  { value: "ttb", label: "ทหารไทยธนชาต", logo: "/images/banks/ttb.svg" },
  { value: "gsb", label: "ออมสิน", logo: "/images/banks/gsb.png" },
  { value: "baac", label: "ธ.ก.ส.", logo: "/images/banks/baac.png" },
];

export function BankAccountManager() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    bankName: "",
    accountNumber: "",
    accountName: "",
  });
  const { toast } = useToast();
  const MAX_ACCOUNTS = 5;

  useEffect(() => {
    loadBankAccounts();
  }, []);

  const loadBankAccounts = async () => {
    setIsLoading(true);
    try {
      const accounts = await userService.getBankAccounts();
      setBankAccounts(accounts);
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโหลดข้อมูลบัญชีธนาคารได้",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectBank = (value: string) => {
    const selectedBank = THAI_BANKS.find((bank) => bank.value === value);
    setFormData((prev) => ({
      ...prev,
      bankName: selectedBank?.label || "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bankAccounts.length >= MAX_ACCOUNTS) {
      toast({
        title: "เพิ่มบัญชีไม่ได้",
        description: `คุณสามารถเพิ่มบัญชีธนาคารได้สูงสุด ${MAX_ACCOUNTS} บัญชี`,
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await userService.addBankAccount({
        ...formData,
        isDefault: bankAccounts.length === 0,
      });

      toast({
        title: "เพิ่มบัญชีธนาคารสำเร็จ",
        description: "บัญชีธนาคารของคุณถูกเพิ่มเรียบร้อยแล้ว",
      });

      setFormData({
        bankName: "",
        accountNumber: "",
        accountName: "",
      });
      setShowAddForm(false);
      loadBankAccounts();
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถเพิ่มบัญชีธนาคารได้ โปรดลองอีกครั้ง",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await userService.deleteBankAccount(id);
      toast({
        title: "ลบบัญชีธนาคารสำเร็จ",
        description: "บัญชีธนาคารถูกลบเรียบร้อยแล้ว",
      });
      loadBankAccounts();
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถลบบัญชีธนาคารได้ โปรดลองอีกครั้ง",
        variant: "destructive",
      });
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await userService.setDefaultBankAccount(id);
      toast({
        title: "ตั้งเป็นบัญชีหลักสำเร็จ",
        description: "บัญชีนี้จะเป็นบัญชีหลักสำหรับการถอนเงิน",
      });
      loadBankAccounts();
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถตั้งเป็นบัญชีหลักได้ โปรดลองอีกครั้ง",
        variant: "destructive",
      });
    }
  };

  const getBankLogo = (bankName: string) => {
    const bank = THAI_BANKS.find((b) => b.label === bankName);
    return bank ? bank.logo : "/images/banks/bank-icon.svg";
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>บัญชีธนาคาร</CardTitle>
          <CardDescription>จัดการบัญชีธนาคารสำหรับการถอนเงิน</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">กำลังโหลดข้อมูลบัญชี...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>บัญชีธนาคาร</CardTitle>
            <CardDescription>
              จัดการบัญชีธนาคารสำหรับการถอนเงิน ({bankAccounts.length}/
              {MAX_ACCOUNTS})
            </CardDescription>
          </div>
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            disabled={bankAccounts.length >= MAX_ACCOUNTS && !showAddForm}
            variant="outline"
          >
            {showAddForm ? (
              <ChevronUp className="mr-2 h-4 w-4" />
            ) : (
              <PlusCircle className="mr-2 h-4 w-4" />
            )}
            {showAddForm ? "ยกเลิก" : "เพิ่มบัญชีใหม่"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {showAddForm && (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 mb-6 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800/20"
          >
            <h3 className="text-lg font-medium">เพิ่มบัญชีธนาคารใหม่</h3>
            <div className="grid gap-2">
              <Label htmlFor="bank">ธนาคาร</Label>
              <Select onValueChange={handleSelectBank} required>
                <SelectTrigger>
                  <SelectValue placeholder="เลือกธนาคาร" />
                </SelectTrigger>
                <SelectContent>
                  {THAI_BANKS.map((bank) => (
                    <SelectItem key={bank.value} value={bank.value}>
                      <div className="flex items-center">
                        <img
                          src={bank.logo}
                          alt={bank.label}
                          className="w-5 h-5 mr-2"
                        />
                        {bank.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="accountNumber">เลขที่บัญชี</Label>
              <Input
                id="accountNumber"
                name="accountNumber"
                value={formData.accountNumber}
                onChange={handleChange}
                placeholder="XXX-X-XXXXX-X"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="accountName">
                ชื่อบัญชี (ต้องตรงกับชื่อ-นามสกุลของคุณ)
              </Label>
              <Input
                id="accountName"
                name="accountName"
                value={formData.accountName}
                onChange={handleChange}
                placeholder="สมชาย ใจดี"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowAddForm(false)}
              >
                ยกเลิก
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "กำลังบันทึก..." : "บันทึกบัญชี"}
              </Button>
            </div>
          </form>
        )}

        {bankAccounts.length === 0 && !showAddForm ? (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <CreditCard className="h-12 w-12 mx-auto mb-3 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-600">
              คุณยังไม่มีบัญชีธนาคาร
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              กรุณาเพิ่มบัญชีธนาคารเพื่อใช้ในการถอนเงิน
            </p>
            <Button
              onClick={() => setShowAddForm(true)}
              disabled={bankAccounts.length >= MAX_ACCOUNTS}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              เพิ่มบัญชีแรกของคุณ
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {bankAccounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={getBankLogo(account.bankName)}
                    alt={account.bankName}
                    className="w-10 h-10"
                  />
                  <div>
                    <div className="font-semibold flex items-center">
                      <span>{account.bankName}</span>
                      {account.isDefault && (
                        <Badge
                          variant="secondary"
                          className="ml-2 bg-green-100 text-green-800"
                        >
                          บัญชีหลัก
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {account.accountName}
                    </p>
                    <p className="text-sm font-mono tracking-wider">
                      {account.accountNumber}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!account.isDefault && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetDefault(account.id)}
                    >
                      ตั้งเป็นหลัก
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-gray-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>ยืนยันการลบบัญชี</AlertDialogTitle>
                        <AlertDialogDescription>
                          คุณแน่ใจหรือไม่ว่าต้องการลบบัญชี {account.bankName} (
                          {account.accountNumber})?
                          การกระทำนี้ไม่สามารถยกเลิกได้
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(account.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          ยืนยันการลบ
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
