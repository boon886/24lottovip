import axios from 'axios'
import type { LotteryTicket } from '@/types/lottery'

// ตรวจสอบ environment และใช้ URL ที่เหมาะสม
const getApiBaseUrl = () => {
  // ถ้าเป็น production หรือมี environment variable
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  
  // ใช้ relative URL สำหรับ Docker environment
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

console.log('🔧 API Base URL:', API_BASE_URL);
console.log('🔧 Environment:', process.env.NODE_ENV);
console.log('🔧 NEXT_PUBLIC_API_URL:', process.env.NEXT_PUBLIC_API_URL);

export const lotteryService = {
  // ดึงข้อมูลตั๋วทั้งหมดของผู้ใช้
  async getUserTickets(): Promise<LotteryTicket[]> {
    const response = await axios.get(`${API_BASE_URL}/lottery/tickets`)
    return response.data
  },

  

  // ดึงข้อมูลเวลาออกรางวัลถัดไป
  async getNextDrawTime(): Promise<Date> {
    const response = await axios.get(`${API_BASE_URL}/lottery/next-draw`)
    return new Date(response.data.drawTime)
  },

  // ดึงข้อมูลหวยตาม ID
  async getLotteryById(id: string) {
    const url = `${API_BASE_URL}/lottery/${id}`;
    console.log("🌐 API Request URL:", url);
    
    try {
      const response = await axios.get(url)
      console.log("📡 API Response status:", response.status);
      console.log("📦 API Response data:", response.data);
      return response.data
    } catch (error) {
      console.error("❌ API Request failed:", error);
      throw error;
    }
  },

  // ดึงข้อมูลหวยทั้งหมดแบบแยกหมวดหมู่ 
  async getLotteriesByCategory() {
    const response = await axios.get(`${API_BASE_URL}/lottery/periods/categorized`)
    return response.data
  },

  // ดึงข้อมูลผลหวยทั้งหมด
  async getAllLotteryResults() {
    try {
      const response = await axios.get(`${API_BASE_URL}/lottery/periods`)
      return response.data
    } catch (error) {
      console.error("❌ Error fetching lottery results:", error);
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยตาม periodId
  async getLotteryResultByPeriod(periodId: string) {
    try {
      console.log("🌐 Fetching lottery result for periodId:", periodId);
      const url = `${API_BASE_URL}/lottery/periods/${periodId}`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 API Response data:", response.data);
      
      // ส่งกลับเป็น array เพื่อให้เข้ากับ interface เดิม
      return [response.data];
    } catch (error) {
      console.error("❌ Error fetching lottery result by periodId:", error);
      if (axios.isAxiosError(error)) {
        console.error("📡 HTTP Status:", error.response?.status);
        console.error("📡 Response Data:", error.response?.data);
      }
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยวันนี้
  async getTodayLotteryResults() {
    try {
      const response = await axios.get(`${API_BASE_URL}/lottery/today`)
      return response.data
    } catch (error) {
      console.error("❌ Error fetching today's lottery results:", error);
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยที่ปิดแล้วจาก API ใหม่
  async getClosedLotteryResults() {
    try {
      console.log("🌐 Fetching closed lottery results from new API...");
      const url = `${API_BASE_URL}/lottery/periods/closed`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 API Response data:", response.data);
      console.log("📊 Number of closed results:", response.data.length);
      
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching closed lottery results:", error);
      if (axios.isAxiosError(error)) {
        console.error("📡 HTTP Status:", error.response?.status);
        console.error("📡 Response Data:", error.response?.data);
      }
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยที่ปิดแล้วตามวันที่จาก API ใหม่
  async getClosedLotteryResultsByDate(date: string) {
    try {
      console.log("🌐 Fetching closed lottery results for date:", date);
      const url = `${API_BASE_URL}/lottery/periods/closed/date/${date}`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 API Response data:", response.data);
      console.log("📊 Number of closed results for date:", response.data.length);
      
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching closed lottery results by date:", error);
      if (axios.isAxiosError(error)) {
        console.error("📡 HTTP Status:", error.response?.status);
        console.error("📡 Response Data:", error.response?.data);
      }
      throw error;
    }
  },

  // ดึงข้อมูล periods ของวันนี้
  async getTodayPeriods() {
    try {
      console.log("🌐 Fetching today's periods...");
      const url = `${API_BASE_URL}/lottery/periods`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 Raw periods data:", response.data);
      console.log("📊 Total periods received:", response.data.length);
      
      return response.data;
    } catch (error: any) {
      console.error("❌ Error fetching today's periods:", error);
      throw error;
    }
  },

  // ดึงข้อมูล periods ตามวันที่
  async getPeriodsByDate(date: string) {
    try {
      console.log("🌐 Fetching periods for date:", date);
      const url = `${API_BASE_URL}/lottery/periods/date/${date}`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 Raw periods data:", response.data);
      console.log("📊 Total periods received:", response.data.length);
      
      return response.data;
    } catch (error: any) {
      console.error("❌ Error fetching periods by date:", error);
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยจาก lotto_periods ที่มีผลรางวัลครบถ้วน (เฉพาะวันนี้)
  async getLotteryResultsFromPeriods() {
    try {
      console.log("🌐 Fetching lottery results from periods for today...");
      const url = `${API_BASE_URL}/lottery/periods`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 Raw periods data:", response.data);
      console.log("📊 Total periods received:", response.data.length);
      
      // กรองเฉพาะรอบที่ปิดแล้วและมีผลรางวัล
      const resultsWithData = response.data.filter((period: any) => {
        console.log(`🔍 Checking period: ${period._id}, status: ${period.status}, has result: ${!!period.result}`);
        
        if (period.status !== 'closed') {
          console.log(`❌ Period ${period._id} is not closed (status: ${period.status})`);
          return false;
        }
        
        if (!period.result) {
          console.log(`❌ Period ${period._id} has no result`);
          return false;
        }
        
        const hasResult = period.result && (
          period.result.topThreeDigits || 
          period.result.lastTwoDigits ||
          period.result.aw_3up ||
          period.result.aw_2up ||
          period.result.aw_2down ||
          period.result.t3 ||
          period.result.run1up ||
          period.result.run1down ||
          period.result["3บน"] ||  // รองรับรูปแบบใหม่
          period.result["2ล่าง"]   // รองรับรูปแบบใหม่
        );
        
        if (hasResult) {
          console.log(`✅ Period ${period._id} has valid result:`, period.result);
        } else {
          console.log(`❌ Period ${period._id} has no valid result data`);
        }
        
        return hasResult;
      });
      
      console.log("🔍 Filtered results with data:", resultsWithData.length);
      
      // แปลงข้อมูลให้เป็นรูปแบบที่ต้องการ
      const formattedResults = resultsWithData.map((period: any) => {
        const result = period.result || {};
        
        // แปลงผลรางวัลให้เป็นรูปแบบมาตรฐาน
        const formattedResult = {
          topThreeDigits: result.topThreeDigits || result.aw_3up || result["3บน"] || "000",
          lastTwoDigits: result.lastTwoDigits || result.aw_2up || result["2ล่าง"] || "00",
          aw_3up: result.aw_3up,
          aw_2up: result.aw_2up,
          aw_2down: result.aw_2down,
          t3: result.t3 || [],
          run1up: result.run1up || [],
          run1down: result.run1down || [],
          // รองรับรูปแบบใหม่
          "3บน": result["3บน"],
          "3โต้ด": result["3โต้ด"],
          "2ล่าง": result["2ล่าง"],
          "วิ่งบน": result["วิ่งบน"],
          "วิ่งล่าง": result["วิ่งล่าง"]
        };
        
        return {
          ...period,
          result: formattedResult
        };
      });
      
      console.log("✅ Formatted results:", formattedResults.length);
      return formattedResults;
    } catch (error) {
      console.error("❌ Error fetching lottery results from periods:", error);
      if (axios.isAxiosError(error)) {
        console.error("📡 HTTP Status:", error.response?.status);
        console.error("📡 Response Data:", error.response?.data);
      }
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยจาก lotto_periods ตามวันที่
  async getLotteryResultsByDate(date: string) {
    try {
      console.log("🌐 Fetching lottery results for date:", date);
      const url = `${API_BASE_URL}/lottery/periods/date/${date}`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 Raw periods data:", response.data);
      
      // กรองเฉพาะรอบที่ปิดแล้วและมีผลรางวัล
      const resultsWithData = response.data.filter((period: any) => {
        const hasResult = period.result && (
          period.result.topThreeDigits || 
          period.result.lastTwoDigits ||
          period.result.aw_3up ||
          period.result.aw_2up ||
          period.result.aw_2down ||
          period.result.t3 ||
          period.result.run1up ||
          period.result.run1down ||
          period.result["3บน"] ||  // รองรับรูปแบบใหม่
          period.result["2ล่าง"]   // รองรับรูปแบบใหม่
        );
        
        return hasResult;
      });
      
      console.log("🔍 Filtered results with data:", resultsWithData.length);
      
      // แปลงข้อมูลให้เป็นรูปแบบที่ต้องการ
      const formattedResults = resultsWithData.map((period: any) => {
        const result = period.result || {};
        
        // แปลงผลรางวัลให้เป็นรูปแบบมาตรฐาน
        const formattedResult = {
          topThreeDigits: result.topThreeDigits || result.aw_3up || result["3บน"] || "000",
          lastTwoDigits: result.lastTwoDigits || result.aw_2up || result["2ล่าง"] || "00",
          aw_3up: result.aw_3up,
          aw_2up: result.aw_2up,
          aw_2down: result.aw_2down,
          t3: result.t3 || [],
          run1up: result.run1up || [],
          run1down: result.run1down || [],
          // รองรับรูปแบบใหม่
          "3บน": result["3บน"],
          "3โต้ด": result["3โต้ด"],
          "2ล่าง": result["2ล่าง"],
          "วิ่งบน": result["วิ่งบน"],
          "วิ่งล่าง": result["วิ่งล่าง"]
        };
        
        return {
          ...period,
          result: formattedResult
        };
      });
      
      console.log("✅ Formatted results:", formattedResults.length);
      return formattedResults;
    } catch (error) {
      console.error("❌ Error fetching lottery results by date:", error);
      if (axios.isAxiosError(error)) {
        console.error("📡 HTTP Status:", error.response?.status);
        console.error("📡 Response Data:", error.response?.data);
      }
      throw error;
    }
  },

  // ดึงข้อมูลผลหวยตาม lottoId
  async getLotteryResultsByLottoId(lottoId: string) {
    try {
      console.log("🌐 Fetching lottery results for lottoId:", lottoId);
      const url = `${API_BASE_URL}/lottery/periods`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      const filteredResults = response.data.filter((period: any) => 
        period.lottoId === lottoId && 
        period.status === 'closed' && 
        period.result
      );
      
      console.log("🔍 Filtered results for lottoId:", filteredResults.length);
      return filteredResults;
    } catch (error) {
      console.error("❌ Error fetching lottery results by lottoId:", error);
      throw error;
    }
  },

  // ดึงข้อมูล lotto_categories
  async getLotteryCategories() {
    try {
      console.log("🌐 Fetching lottery categories...");
      const url = `${API_BASE_URL}/lottery/categories`;
      console.log("🔗 API URL:", url);
      
      const response = await axios.get(url);
      console.log("📡 API Response status:", response.status);
      console.log("📦 API Response data:", response.data);
      console.log("📊 Number of categories:", response.data.length);
      
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching lottery categories:", error);
      if (axios.isAxiosError(error)) {
        console.error("📡 HTTP Status:", error.response?.status);
        console.error("📡 Response Data:", error.response?.data);
      }
      throw error;
    }
  }
} 