/**
 * API Configuration
 * Central configuration for API endpoints
 */

export const getApiBaseUrl = (): string => {
  // Always use api.ultra7.uk for production
  if (typeof window !== 'undefined') {
    // Client side - use production URL
    return 'https://api.ultra7.uk';
  }
  
  // Server side - check environment
  return process.env.NODE_ENV === 'production' 
    ? 'https://api.ultra7.uk'
    : process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api';
};

export const API_ENDPOINTS = {
  PAYMENT: {
    PAYIN: '/api/payment/payin',
    PAYOUT: '/api/payment/payout',
    STATUS: '/api/payment/status',
    CALLBACK: '/api/payment/callback'
  },
  BETS: {
    CREATE: '/api/bets',
    BALANCE: '/api/bets/balance',
    HISTORY: '/api/bets/history'
  },
  USERS: {
    PROFILE: '/api/users/profile',
    UPDATE: '/api/users/update'
  }
};

export default {
  getApiBaseUrl,
  API_ENDPOINTS
};

// Helper สำหรับสร้าง URL เรียก API โดยฝั่ง client จะเรียกผ่าน proxy เสมอ
// กำหนดค่า default เป็น origin หลักที่มี prefix /api (สอดคล้อง backend ปัจจุบัน)
export const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api';

export function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined') {
    // ใช้ proxy ฝั่ง Next.js เพื่อหลีกเลี่ยง CORS และรวม header ได้
    return `/api/proxy?url=${encodeURIComponent(`${API_ORIGIN}${normalizedPath}`)}`;
  }
  // ฝั่ง server เรียกตรงได้
  return `${API_ORIGIN}${normalizedPath}`;
}







