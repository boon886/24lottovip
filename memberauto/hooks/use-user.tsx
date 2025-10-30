"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/use-toast";
import { getStoredJWTToken, decodeJWTToken } from "@/utils/jwt";
import { buildApiUrl } from "@/utils/apiConfig";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useLocalStorage } from "./use-local-storage";

interface UserData {
  userId: string;
  username: string;
  name: string;
  balance: number;
  remainCredit: number;
  usedCredit: number;
  totalCredit: number;
}

interface UserContextType {
  userId: string | null;
  username: string;
  name: string;
  balance: number;
  remainCredit: number;
  usedCredit: number;
  totalCredit: number;
  setBalance: (balance: number) => void;
  setRemainCredit: (remainCredit: number) => void;
  refreshBalance: () => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  showLogoutSuccess: boolean;
  closeLogoutSuccess: () => void;
  isLoading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  // ใช้ localStorage เพื่อเก็บ userId
  const [storedUserId, setStoredUserId] = useLocalStorage<string | null>(
    "lottery_user_id",
    null
  );

  // State สำหรับข้อมูลผู้ใช้
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [balance, setBalance] = useState(0);
  const [remainCredit, setRemainCredit] = useState(0);
  const [usedCredit, setUsedCredit] = useState(0);
  const [totalCredit, setTotalCredit] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLogoutSuccess, setShowLogoutSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  // ฟังก์ชันสร้าง URL ผ่าน proxy
  const api = (path: string) => buildApiUrl(path);

  // ฟังก์ชันดึงข้อมูลยอดเงิน
  const fetchBalance = async (userIdToFetch: string) => {
    try {
      const token = getStoredJWTToken();
      const response = await fetch(
        api(`/bets/balance?userId=${encodeURIComponent(userIdToFetch)}`),
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setBalance(data.data.balance);
          setRemainCredit(data.data.remainCredit);
          setUsedCredit(data.data.usedCredit);
          setTotalCredit(data.data.totalCredit);
          setUsername(data.data.username || "ผู้ใช้");
          setName(data.data.name || data.data.username || "ผู้ใช้");
          return data.data.balance;
        }
      }
      // fallback: ใช้ ext_user จาก localStorage ถ้ามี
      if (typeof window !== 'undefined') {
        const raw = localStorage.getItem('ext_user');
        if (raw) {
          try {
            const ext = JSON.parse(raw);
            if (ext?.remainCredit != null) {
              setRemainCredit(ext.remainCredit);
              setName(ext.name || ext.username || "ผู้ใช้");
              setUsername(ext.username || "ผู้ใช้");
              return Number(ext.remainCredit) || 0;
            }
          } catch {}
        }
      }
      return 0;
    } catch (error) {
      console.error("Error fetching balance:", error);
      // fallback: ใช้ ext_user จาก localStorage ถ้ามี
      if (typeof window !== 'undefined') {
        const raw = localStorage.getItem('ext_user');
        if (raw) {
          try {
            const ext = JSON.parse(raw);
            if (ext?.remainCredit != null) {
              setRemainCredit(ext.remainCredit);
              setName(ext.name || ext.username || "ผู้ใช้");
              setUsername(ext.username || "ผู้ใช้");
              return Number(ext.remainCredit) || 0;
            }
          } catch {}
        }
      }
      return 0;
    }
  };

  // ฟังก์ชันรีเฟรชยอดเงิน
  const refreshBalance = async () => {
    if (userId) {
      setIsLoading(true);
      await fetchBalance(userId);
      setIsLoading(false);
    }
  };

  // useEffect สำหรับตรวจสอบว่า component mount แล้ว (client-side)
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // ใช้ useEffect เพื่อโหลดข้อมูลหลังจาก client-side render
  useEffect(() => {
    if (!isMounted) return;

    const initializeUser = async () => {
      try {
        if (typeof window !== "undefined") {
          // พยายามอ่าน userId จาก JWT ก่อน
          const token = getStoredJWTToken();
          const payload = token ? decodeJWTToken(token) : null;

          let effectiveUserId: string | null = null;

          if (payload?.userId) {
            effectiveUserId = payload.userId;
            // sync ลง localStorage เพื่อใช้ซ้ำ
            setStoredUserId(payload.userId);
          } else if (storedUserId) {
            effectiveUserId = storedUserId;
          } else {
            // ไม่มี JWT: ลองกู้คืนจาก ext_user เพื่อให้ UI ใช้เครดิตชั่วคราวได้
            const raw = localStorage.getItem('ext_user');
            if (raw) {
              try {
                const ext = JSON.parse(raw);
                if (ext?.id) {
                  effectiveUserId = ext.id;
                  setUserId(ext.id);
                  setIsAuthenticated(false);
                  setUsername(ext.username || "ผู้ใช้");
                  setName(ext.name || ext.username || "ผู้ใช้");
                  if (ext.remainCredit != null) {
                    setRemainCredit(ext.remainCredit);
                  }
                }
              } catch {}
            }
          }

          if (effectiveUserId) {
            setUserId(effectiveUserId);
            setIsAuthenticated(true);

            const fetchedBalance = await fetchBalance(effectiveUserId);
            console.log(
              `✅ โหลดข้อมูลผู้ใช้: ${effectiveUserId} | ยอดเงิน: ${fetchedBalance} บาท`
            );
          } else {
            setIsAuthenticated(false);
          }
        }
      } catch (error) {
        console.error("❌ Error loading user data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    // รอ 100ms เพื่อให้ localStorage โหลดเสร็จก่อน (hydration)
    const timer = setTimeout(initializeUser, 100);

    return () => clearTimeout(timer);
  }, [isMounted, storedUserId]);

  const closeLogoutSuccess = () => {
    setShowLogoutSuccess(false);
    router.push("/");
  };

  const logout = async () => {
    try {
      // จำลองการส่งคำขอไปยัง API เพื่อล็อกเอาท์
      await new Promise((resolve) => setTimeout(resolve, 500));

      // รีเซ็ตสถานะการล็อกอิน
      setIsAuthenticated(false);
      setUserId(null);
      setStoredUserId(null);
      setUsername("");
      setName("");
      setBalance(0);
      setRemainCredit(0);
      setUsedCredit(0);
      setTotalCredit(0);

      // แสดงป๊อปอัพแจ้งเตือนออกจากระบบสำเร็จ
      setShowLogoutSuccess(true);

      // ยังคงแสดง toast ด้วย
      toast({
        title: "ออกจากระบบสำเร็จ",
        description: "คุณได้ออกจากระบบเรียบร้อยแล้ว",
      });
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถออกจากระบบได้ โปรดลองใหม่อีกครั้ง",
        variant: "destructive",
      });
    }
  };

  return (
    <UserContext.Provider
      value={{
        userId,
        username,
        name,
        balance,
        remainCredit,
        usedCredit,
        totalCredit,
        setBalance,
        setRemainCredit,
        refreshBalance,
        logout,
        isAuthenticated,
        showLogoutSuccess,
        closeLogoutSuccess,
        isLoading,
      }}
    >
      {children}

      {/* Popup แสดงการออกจากระบบสำเร็จ */}
      <Dialog open={showLogoutSuccess} onOpenChange={setShowLogoutSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4"
              suppressHydrationWarning={true}
            >
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <DialogTitle className="text-center text-xl">
              ออกจากระบบสำเร็จ
            </DialogTitle>
            <DialogDescription className="text-center">
              คุณได้ออกจากระบบเรียบร้อยแล้ว ขอบคุณที่ใช้บริการ
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-center">
            <Button
              onClick={closeLogoutSuccess}
              className="bg-blue-600 hover:bg-blue-700"
            >
              ตกลง
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
