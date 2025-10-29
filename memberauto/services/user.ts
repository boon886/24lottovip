import axios from 'axios'
import { getStoredJWTToken } from '../utils/jwt'

interface User {
  id: string
  name: string
  email: string
  phone: string
  dateJoined: Date
  memberLevel: string
  verifiedEmail: boolean
  verifiedPhone: boolean
  balance: number
  totalBets: number
  totalWinnings: number
  lastActive: Date
  profileImage: string
}

interface UserUpdateData {
  name?: string
  email?: string
  phone?: string
  profileImage?: string
}

interface TransactionHistory {
  id: string
  type: 'deposit' | 'withdraw' | 'betting' | 'win' | 'adjustment' | 'admin_deposit' | 'admin_withdraw'
  amount: number
  oldCredit: number
  newCredit: number
  date: Date
  status?: string
  note?: string
  actor?: string
  lottoBillId?: string
  lottoname?: any
}

interface BankAccount {
  id: string
  bankName: string
  accountNumber: string
  accountName: string
  isDefault: boolean
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api'

// Helper function to handle CORS issues
const handleCorsRequest = async (url: string, options: any) => {
  try {
    // Try direct request first
    const response = await fetch(url, options);
    return response;
  } catch (error: any) {
    // If CORS error, try with proxy
    if (error.message?.includes('CORS') || error.message?.includes('Access-Control-Allow-Origin')) {
      console.log('🔄 CORS error detected, trying with proxy...');
      try {
        // Use Next.js API route as proxy
        const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;
        const proxyResponse = await fetch(proxyUrl, {
          method: options.method || 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...options.headers
          },
          body: options.body
        });
        return proxyResponse;
      } catch (proxyError) {
        console.error('❌ Proxy request failed:', proxyError);
        throw error; // Throw original error
      }
    }
    throw error;
  }
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getStoredJWTToken()
  return token ? {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  } : {
    'Content-Type': 'application/json'
  }
}

// Helper function to get current user ID from JWT token
const getCurrentUserId = () => {
  const token = getStoredJWTToken()
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.userId
    } catch (error) {
      console.error('Error decoding token:', error)
      return null
    }
  }
  return null
}

// กรณีไม่มี API จริง ใช้ข้อมูลจำลอง
const mockUserData: User = {
  id: "user-123",
  name: "สมชาย ใจดี",
  email: "user@example.com",
  phone: "081-234-5678",
  dateJoined: new Date("2023-01-15"),
  memberLevel: "ทอง",
  verifiedEmail: true,
  verifiedPhone: true,
  balance: 10500.75,
  totalBets: 257,
  totalWinnings: 15750.50,
  lastActive: new Date(Date.now() - 45 * 60 * 1000), // 45 นาทีที่แล้ว
  profileImage: "/placeholder.svg"
}

// ประวัติการทำรายการจำลอง
const mockTransactionHistory: TransactionHistory[] = [
  {
    id: "txn-001",
    type: "deposit",
    amount: 5000,
    oldCredit: 5500.75,
    newCredit: 10500.75,
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    status: "สำเร็จ"
  },
 
]

// บัญชีธนาคารจำลอง
const mockBankAccounts: BankAccount[] = [
  {
    id: "bank-001",
    bankName: "กสิกรไทย",
    accountNumber: "xxx-x-x1234-x",
    accountName: "สมชาย ใจดี",
    isDefault: true
  },
  {
    id: "bank-002",
    bankName: "ไทยพาณิชย์",
    accountNumber: "xxx-x-x5678-x",
    accountName: "สมชาย ใจดี",
    isDefault: false
  }
]

interface WithdrawalRecord {
  method?: 'bank' | 'truewallet' | 'crypto' | 'peer2pay' | 'credit'
  amount?: number
  bankName?: string
  accountNumber?: string
  accountName?: string
  bankAccountId?: string
  phoneNumber?: string
  walletAddress?: string
  network?: string
  currency?: string
  reference?: string
  fee?: number
  netAmount?: number
  status?: 'pending' | 'processing' | 'success' | 'cancelled' | 'failed'
}

export const userService = {
  // ตรวจสอบ/สร้างผู้ใช้ด้วย username (ใช้กับ LINE OA)
  async ensureUserByUsername(username: string, name?: string): Promise<{ id: string; username: string; name?: string; remainCredit: number } | null> {
    try {
      const url = `${API_BASE_URL}/users/ensure`;
      const options = {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ username, name })
      };
      
      const response = await handleCorsRequest(url, options);
      
      if (response.ok) {
        const data = await response.json();
        if (data?.success && data?.user) {
          const u = data.user;
          return { id: u.id, username: u.username, name: u.name, remainCredit: u.remainCredit || 0 };
        }
      }
      return null;
    } catch (error) {
      console.error('❌ ensureUserByUsername error:', error);
      return null;
    }
  },
  // ดึงข้อมูลผู้ใช้
  async getUserProfile(): Promise<User> {
    try {
      const response = await axios.get(`${API_BASE_URL}/user/profile`)
      return response.data
    } catch (error) {
      console.log("Using mock data for getUserProfile")
      return mockUserData
    }
  },

  // อัปเดตข้อมูลผู้ใช้
  async updateUserProfile(userData: UserUpdateData): Promise<User> {
    try {
      const response = await axios.put(`${API_BASE_URL}/user/profile`, userData)
      return response.data
    } catch (error) {
      console.log("Using mock data for updateUserProfile")
      // จำลองการอัปเดตข้อมูล
      const updatedUser = { ...mockUserData, ...userData }
      return updatedUser
    }
  },

  // ดึงประวัติการทำรายการ
  async getTransactionHistory(): Promise<TransactionHistory[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/user/transactions`)
      return response.data
    } catch (error) {
      console.log("Using mock data for getTransactionHistory")
      return mockTransactionHistory
    }
  },

  // ดึงข้อมูลบัญชีธนาคาร
  async getBankAccounts(userId?: string): Promise<BankAccount[]> {
    try {
      const currentUserId = userId || getCurrentUserId()
      if (!currentUserId) {
        console.log("No user ID found, using mock data for getBankAccounts")
        return mockBankAccounts
      }

      console.log(`🔗 Calling Bank Accounts API: ${API_BASE_URL}/users/${currentUserId}/bank-accounts`)
      
      const response = await axios.get(
        `${API_BASE_URL}/users/${currentUserId}/bank-accounts`,
        { headers: getAuthHeaders() }
      )
      
      console.log("✅ Bank accounts fetched successfully:", response.data)
      return response.data
    } catch (error: any) {
      console.log("Using mock data for getBankAccounts due to error:", error.message)
      return mockBankAccounts
    }
  },

  // เพิ่มบัญชีธนาคาร
  async addBankAccount(bankAccount: Omit<BankAccount, 'id'>, userId?: string): Promise<BankAccount> {
    try {
      const currentUserId = userId || getCurrentUserId()
      if (!currentUserId) {
        console.log("No user ID found, cannot add bank account")
        throw new Error("ไม่พบข้อมูลผู้ใช้")
      }

      console.log(`🔗 Adding Bank Account: ${API_BASE_URL}/users/${currentUserId}/bank-accounts`)
      console.log("📝 Bank Account Data:", bankAccount)
      
      const response = await axios.post(
        `${API_BASE_URL}/users/${currentUserId}/bank-accounts`,
        bankAccount,
        { headers: getAuthHeaders() }
      )
      
      console.log("✅ Bank account added successfully:", response.data)
      return response.data
    } catch (error: any) {
      console.error("❌ Error adding bank account:", error.message)
      throw new Error("ไม่สามารถเพิ่มบัญชีธนาคารได้")
    }
  },

  // อัปเดตบัญชีธนาคาร
  async updateBankAccount(bankAccountId: string, updates: Partial<BankAccount>, userId?: string): Promise<BankAccount> {
    try {
      if (userId) {
        // ใช้ user-specific endpoint
        const response = await axios.put(`${API_BASE_URL}/users/${userId}/bank-accounts/${bankAccountId}`, updates)
        return response.data
      } else {
        // ใช้ endpoint เดิมสำหรับ current user
        const response = await axios.put(`${API_BASE_URL}/user/bank-accounts/${bankAccountId}`, updates)
        return response.data
      }
    } catch (error) {
      console.log("Using mock data for updateBankAccount")
      throw error
    }
  },

  // ลบบัญชีธนาคาร
  async deleteBankAccount(bankAccountId: string, userId?: string): Promise<boolean> {
    try {
      const currentUserId = userId || getCurrentUserId()
      if (!currentUserId) {
        console.log("No user ID found, cannot delete bank account")
        throw new Error("ไม่พบข้อมูลผู้ใช้")
      }

      console.log(`🔗 Deleting Bank Account: ${API_BASE_URL}/users/${currentUserId}/bank-accounts/${bankAccountId}`)
      
      await axios.delete(
        `${API_BASE_URL}/users/${currentUserId}/bank-accounts/${bankAccountId}`,
        { headers: getAuthHeaders() }
      )
      
      console.log("✅ Bank account deleted successfully")
      return true
    } catch (error: any) {
      console.error("❌ Error deleting bank account:", error.message)
      throw new Error("ไม่สามารถลบบัญชีธนาคารได้")
    }
  },

  // ตั้งบัญชีหลัก
  async setDefaultBankAccount(bankAccountId: string, userId?: string): Promise<void> {
    try {
      const currentUserId = userId || getCurrentUserId()
      if (!currentUserId) {
        console.log("No user ID found, cannot set default bank account")
        throw new Error("ไม่พบข้อมูลผู้ใช้")
      }

      console.log(`🔗 Setting Default Bank Account: ${API_BASE_URL}/users/${currentUserId}/bank-accounts/${bankAccountId}/set-default`)
      
      await axios.put(
        `${API_BASE_URL}/users/${currentUserId}/bank-accounts/${bankAccountId}/set-default`,
        {},
        { headers: getAuthHeaders() }
      )
      
      console.log("✅ Default bank account set successfully")
    } catch (error: any) {
      console.error("❌ Error setting default bank account:", error.message)
      throw new Error("ไม่สามารถตั้งเป็นบัญชีหลักได้")
    }
  },

  // เปิด/ปิดการยืนยันตัวตนสองชั้น
  async toggleTwoFactorAuth(enable: boolean): Promise<boolean> {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/2fa`, { enable })
      return response.data.enabled
    } catch (error) {
      console.log("Using mock data for toggleTwoFactorAuth")
      return enable
    }
  },

  // เติมเงิน
  async deposit(amount: number, note?: string): Promise<{ success: boolean, balance: number, message?: string }> {
    try {
      const response = await axios.post(`${API_BASE_URL}/user/deposit`, { amount, note })
      return response.data
    } catch (error) {
      console.log("Using mock data for deposit")
      return {
        success: true,
        balance: mockUserData.balance + amount,
        message: `เติมเงินจำนวน ${amount.toLocaleString('th-TH')} บาท สำเร็จ`
      }
    }
  },

  // ถอนเงิน
  async withdraw(
    amount: number,
    bankAccountId?: string,
    phoneNumber?: string,
    note?: string
  ): Promise<{ success: boolean; balance: number; message?: string; withdrawal?: WithdrawalRecord }> {
    try {
      const currentUserId = getCurrentUserId();
      const payload: any = { amount, note };
      if (bankAccountId) payload.bankAccountId = bankAccountId;
      if (phoneNumber) payload.phoneNumber = phoneNumber;

      if (!currentUserId) {
        throw new Error("ไม่พบข้อมูลผู้ใช้ (token)");
      }

      const response = await axios.post(
        `${API_BASE_URL}/users/${currentUserId}/withdraw`,
        payload,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error: any) {
      // ถ้า API ล้มเหลว ให้เด้ง error แทนที่จะจำลองความสำเร็จ
      const message = error?.response?.data?.message || error?.message || "ถอนเงินไม่สำเร็จ";
      throw new Error(message);
    }
  },

  // ดึงบันทึกกิจกรรม (ใช้ข้อมูลจาก user_credit_histories)
  async getActivityLogs(userId?: string, page = 1, limit = 50): Promise<{data: TransactionHistory[], pagination: any}> {
    try {
      const currentUserId = userId || getCurrentUserId()
      if (!currentUserId) {
        console.log("No user ID found, using mock data")
        return {
          data: mockTransactionHistory,
          pagination: {
            page: 1,
            limit: 50,
            total: mockTransactionHistory.length,
            totalPages: 1
          }
        }
      }

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString()
      })

      console.log(`🔗 Calling Activity API: ${API_BASE_URL}/users/${currentUserId}/credit-history`)

      const response = await axios.get(
        `${API_BASE_URL}/users/${currentUserId}/credit-history?${params.toString()}`,
        { headers: getAuthHeaders() }
      )
      
      if (response.data && response.data.data) {
        console.log("✅ Activity logs fetched successfully:", response.data)
        return response.data
      } else {
        console.log("⚠️ Invalid API response structure, using mock data")
        return {
          data: mockTransactionHistory,
          pagination: {
            page: 1,
            limit: 50,
            total: mockTransactionHistory.length,
            totalPages: 1
          }
        }
      }
    } catch (error: any) {
      console.log("Using mock data for getActivityLogs due to error:", error.message)
      return {
        data: mockTransactionHistory,
        pagination: {
          page: 1,
          limit: 50,
          total: mockTransactionHistory.length,
          totalPages: 1
        }
      }
    }
  }
}

export type { User, TransactionHistory, BankAccount, UserUpdateData } 