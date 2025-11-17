// Service สำหรับจัดการ API calls ที่เกี่ยวข้องกับการแทงหวย
// ใช้ format เดียวกับ memberauto/app/lottery-betting/page.tsx

// Types
export interface BetItem {
  type: string;
  number: string;
  amount: number;
  category: string;
  label: string;
  potentialWinning: number;
  rate: number;
}

export interface CreateBetPayload {
  userId: string;
  lotteryId: string;
  lotteryName: string;
  drawDate: string;
  items: BetItem[];
  totalAmount: number;
  potentialWinnings: number;
}

export interface CreateBetResponse {
  success: boolean;
  message: string;
  data?: {
    betId: string;
    totalAmount: number;
    potentialWinnings: number;
    itemsCount: number;
    status: string;
    createdAt: string;
    newBalance: number;
  };
  currentBalance?: number;
  requiredAmount?: number;
}

const API_BASE_URL = "https://api.ultra7.uk";

// API Functions
export const betService = {
  // สร้างการแทงใหม่
  async createBet(payload: CreateBetPayload): Promise<CreateBetResponse> {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const response = await fetch(`${API_BASE_URL}/api/bets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "เกิดข้อผิดพลาดในการส่งข้อมูล");
      }

      return data;
    } catch (error) {
      console.error("Error creating bet:", error);
      throw error;
    }
  },

  // ดึงยอดเงินคงเหลือ
  async getBalance(userId: string) {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const url = `${API_BASE_URL}/api/bets/balance?userId=${encodeURIComponent(
        userId
      )}`;
      console.log("🔗 Calling Balance API:", url);
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "เกิดข้อผิดพลาดในการดึงข้อมูลยอดเงิน");
      }

      return data;
    } catch (error) {
      console.error("Error fetching balance:", error);
      throw error;
    }
  },

  // ดึงรายการแทงของผู้ใช้ (สำหรับแสดงในตาราง recentBets)
  async getUserBets(
    userId: string,
    page: number = 1,
    limit: number = 10,
    status?: string,
    date?: string
  ) {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (status) {
        params.append("status", status);
      }

      if (date) {
        params.append("date", date);
      }

      const url = `${API_BASE_URL}/api/bets/user/${encodeURIComponent(
        userId
      )}?${params}`;
      
      console.log("=".repeat(80));
      console.log("🌐 [betService.getUserBets] กำลังเรียก API");
      console.log("🔗 URL:", url);
      console.log("📋 Parameters:", { userId, page, limit, status });
      console.log("🔑 Has Token:", !!token);
      console.log("=".repeat(80));
      
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      
      console.log("📥 [betService.getUserBets] รับ Response แล้ว:", {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
      });
      
      const data = await response.json();
      
      console.log("📊 [betService.getUserBets] Response Data:", {
        success: data?.success,
        hasData: !!data?.data,
        hasBets: !!data?.data?.bets,
        betsCount: data?.data?.bets?.length || 0,
        message: data?.message,
      });

      if (!response.ok) {
        throw new Error(data.message || "เกิดข้อผิดพลาดในการดึงรายการแทง");
      }

      return data;
    } catch (error) {
      console.error("Error fetching user bets:", error);
      throw error;
    }
  },
};

export default betService;

