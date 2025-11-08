// Service สำหรับจัดการ API calls ที่เกี่ยวข้องกับการแทงหวย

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

export interface BalanceResponse {
  success: boolean;
  data?: {
    balance: number;
    remainCredit: number;
    usedCredit: number;
    totalCredit: number;
    userId: string;
    username: string;
    name: string;
  };
  message?: string;
}

export interface UserBetsResponse {
  success: boolean;
  data?: {
    bets: any[];
    pagination: {
      current: number;
      pages: number;
      total: number;
    };
  };
  message?: string;
}

export interface LotteryTicketsResponse {
  success: boolean;
  data?: {
    tickets: any[];
    pagination: {
      current: number;
      pages: number;
      total: number;
      limit: number;
    };
  };
  message?: string;
}

export interface TicketDetail {
  typeofbet: string;
  betnumber: string;
  price: number;
  payRate: number;
  discount: number;
  result: number;
  refund: number;
  remark: string;
  keep?: any[];
}

export interface TicketDetailsResponse {
  success: boolean;
  data?: {
    billId: string;
    details: TicketDetail[];
    betTotal: number;
    betResult: number;
    betDiscount: number;
    betRefund: number;
    status: string;
    note: string;
    createdAt?: string;
  };
  count?: number;
  message?: string;
}

// API Configuration
import { buildApiUrl } from '@/utils/apiConfig';
import { getStoredJWTToken } from '@/utils/jwt';

// API Functions
export const betService = {
  // สร้างการแทงใหม่
  async createBet(payload: CreateBetPayload): Promise<CreateBetResponse> {
    try {
      const response = await fetch(buildApiUrl('/bets'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการส่งข้อมูล');
      }

      return data;
    } catch (error) {
      console.error('Error creating bet:', error);
      throw error;
    }
  },

  // ดึงยอดเงินคงเหลือ
  async getBalance(userId: string): Promise<BalanceResponse> {
    try {
      const token = typeof window !== 'undefined' ? getStoredJWTToken() : null;
      const url = buildApiUrl(`/bets/balance?userId=${encodeURIComponent(userId)}`);
      console.log('🔗 Calling Balance API:', url);
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลยอดเงิน');
      }

      return data;
    } catch (error) {
      console.error('Error fetching balance:', error);
      throw error;
    }
  },

  // ดึงรายการแทงของผู้ใช้
  async getUserBets(
    userId: string, 
    page: number = 1, 
    limit: number = 10, 
    status?: string
  ): Promise<UserBetsResponse> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      
      if (status) {
        params.append('status', status);
      }

      const bUrl = buildApiUrl(`/bets/user/${encodeURIComponent(userId)}?${params}`);
      console.log('🔗 Calling User Bets API:', bUrl);
      const response = await fetch(bUrl);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงรายการแทง');
      }

      return data;
    } catch (error) {
      console.error('Error fetching user bets:', error);
      throw error;
    }
  },

  // ดึงข้อมูลการแทงตาม betId
  async getBetById(betId: string) {
    try {
      const response = await fetch(buildApiUrl(`/bets/${encodeURIComponent(betId)}`));
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลการแทง');
      }

      return data;
    } catch (error) {
      console.error('Error fetching bet by ID:', error);
      throw error;
    }
  },

  // ดึงใบเสร็จ
  async getBills(userId?: string, billId?: string) {
    try {
      const params = new URLSearchParams();
      if (userId) params.append('userId', userId);
      if (billId) params.append('billId', billId);

      const response = await fetch(buildApiUrl(`/bets/bills?${params}`));
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงใบเสร็จ');
      }

      return data;
    } catch (error) {
      console.error('Error fetching bills:', error);
      throw error;
    }
  },

  // ดึงรายการโพยหวย (lottery tickets)
  async getLotteryTickets(
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<LotteryTicketsResponse> {
    try {
      const params = new URLSearchParams({
        userId,
        page: page.toString(),
        limit: limit.toString(),
      });

      console.log('🔗 Calling Lottery Tickets API:', buildApiUrl(`/bets/tickets?${params}`));
      const response = await fetch(buildApiUrl(`/bets/tickets?${params}`));
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลโพยหวย');
      }

      return data;
    } catch (error) {
      console.error('Error fetching lottery tickets:', error);
      throw error;
    }
  },

  // ดึงรายละเอียดรายการแทง
  async getTicketDetails(billId: string): Promise<TicketDetailsResponse> {
    try {
      console.log('🔗 Calling Ticket Details API:', buildApiUrl(`/bets/tickets/${billId}/details`));
      const response = await fetch(buildApiUrl(`/bets/tickets/${billId}/details`));
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลรายละเอียดรายการแทง');
      }

      return data;
    } catch (error) {
      console.error('Error fetching ticket details:', error);
      throw error;
    }
  },

  // ดึงกลุ่มหวย (categories)
  async getCategories() {
    try {
      const response = await fetch(buildApiUrl('/bets/categories'));
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'เกิดข้อผิดพลาดในการดึงข้อมูลกลุ่มหวย');
      }

      return data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  }
};

export default betService; 