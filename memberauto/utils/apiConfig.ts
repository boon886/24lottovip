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







