/**
 * Enhanced Token Manager for better JWT handling
 * จัดการ JWT token ให้มีประสิทธิภาพและ resilient มากขึ้น
 */

import { getStoredJWTToken, storeJWTToken, clearJWTToken, decodeJWTToken } from './jwt';

interface TokenInfo {
  token: string;
  payload: any;
  expiresAt: Date;
  isExpired: boolean;
  isNearExpiry: boolean;
}

export class TokenManager {
  private static instance: TokenManager;
  private refreshPromise: Promise<boolean> | null = null;
  private lastRefreshAttempt: number = 0;
  private readonly MIN_REFRESH_INTERVAL = 30 * 1000; // 30 seconds minimum between refresh attempts

  private constructor() {}

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  /**
   * ตรวจสอบข้อมูล token ปัจจุบัน
   */
  getTokenInfo(): TokenInfo | null {
    const token = getStoredJWTToken();
    if (!token) return null;

    const payload = decodeJWTToken(token);
    if (!payload) return null;

    const now = Date.now();
    const expiresAt = new Date(payload.exp * 1000);
    const isExpired = now >= payload.exp * 1000;
    const isNearExpiry = now >= (payload.exp * 1000) - (5 * 60 * 1000); // 5 minutes before expiry

    return {
      token,
      payload,
      expiresAt,
      isExpired,
      isNearExpiry
    };
  }

  /**
   * ตรวจสอบว่า token ยังใช้งานได้หรือไม่
   */
  isTokenValid(): boolean {
    const tokenInfo = this.getTokenInfo();
    if (!tokenInfo) return false;

    // Allow grace period for expired tokens
    const now = Date.now();
    const gracePeriod = 5 * 60 * 1000; // 5 minutes
    return now < (tokenInfo.payload.exp * 1000) + gracePeriod;
  }

  /**
   * ควรทำการ refresh token หรือไม่
   */
  shouldRefreshToken(): boolean {
    const tokenInfo = this.getTokenInfo();
    if (!tokenInfo) return false;

    // Refresh if near expiry or expired (but within grace period)
    return tokenInfo.isNearExpiry && this.isTokenValid();
  }

  /**
   * ทำการ refresh token (ในระบบปัจจุบันคือการยืนยันความถูกต้องของ token)
   */
  async refreshToken(): Promise<boolean> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      console.log('🔄 Token refresh already in progress, waiting...');
      return await this.refreshPromise;
    }

    // Rate limiting
    const now = Date.now();
    if (now - this.lastRefreshAttempt < this.MIN_REFRESH_INTERVAL) {
      console.log('🚫 Token refresh rate limited');
      return false;
    }

    this.lastRefreshAttempt = now;

    this.refreshPromise = this.performTokenRefresh();
    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<boolean> {
    try {
      console.log('🔄 Performing token refresh validation...');
      
      const tokenInfo = this.getTokenInfo();
      if (!tokenInfo) {
        console.log('❌ No token found for refresh');
        return false;
      }

      if (!this.isTokenValid()) {
        console.log('❌ Token is not valid for refresh');
        clearJWTToken();
        return false;
      }

      // ในระบบปัจจุบัน เราไม่มี token refresh endpoint
      // ดังนั้นเราจะทำการ "refresh" โดยการยืนยันว่า token ยังใช้งานได้
      
      // Try to make a simple API call to validate token
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api';
      
      try {
        const response = await fetch(`${apiUrl}/bets/balance?userId=${tokenInfo.payload.userId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${tokenInfo.token}`,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(10000) // 10 second timeout
        });

        if (response.ok) {
          console.log('✅ Token validation successful');
          return true;
        } else {
          console.log('❌ Token validation failed:', response.status);
          if (response.status === 401) {
            clearJWTToken();
          }
          return false;
        }
      } catch (fetchError) {
        console.error('❌ Network error during token validation:', fetchError);
        // Network errors shouldn't invalidate the token
        return true; // Assume token is still valid on network errors
      }

    } catch (error) {
      console.error('❌ Error during token refresh:', error);
      return false;
    }
  }

  /**
   * ล้าง token และ state ทั้งหมด
   */
  clearToken(): void {
    clearJWTToken();
    this.refreshPromise = null;
    this.lastRefreshAttempt = 0;
    console.log('🧹 Token cleared');
  }

  /**
   * ตรวจสอบและ refresh token หากจำเป็น
   */
  async checkAndRefreshToken(): Promise<boolean> {
    if (!this.isTokenValid()) {
      console.log('🚫 Token is not valid');
      return false;
    }

    if (this.shouldRefreshToken()) {
      console.log('🔄 Token needs refresh');
      return await this.refreshToken();
    }

    console.log('✅ Token is valid and fresh');
    return true;
  }

  /**
   * ข้อมูลสถานะของ token สำหรับ debugging
   */
  getTokenStatus(): any {
    const tokenInfo = this.getTokenInfo();
    if (!tokenInfo) {
      return { status: 'no_token' };
    }

    return {
      status: 'has_token',
      isValid: this.isTokenValid(),
      isExpired: tokenInfo.isExpired,
      isNearExpiry: tokenInfo.isNearExpiry,
      shouldRefresh: this.shouldRefreshToken(),
      expiresAt: tokenInfo.expiresAt,
      expiresIn: tokenInfo.expiresAt.getTime() - Date.now(),
      userId: tokenInfo.payload.userId,
      username: tokenInfo.payload.username
    };
  }
}

// Export singleton instance
export const tokenManager = TokenManager.getInstance();







