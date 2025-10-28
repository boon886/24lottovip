/**
 * Session Recovery Utility
 * ช่วยในการกู้คืน session เมื่อมีปัญหา
 */

import { tokenManager } from './tokenManager';
import { getStoredJWTToken, extractTokenFromURL, storeJWTToken } from './jwt';

export interface SessionRecoveryOptions {
  maxRetries?: number;
  retryDelay?: number;
  enableUrlTokenRecovery?: boolean;
  enableStorageRecovery?: boolean;
  enableNetworkRecovery?: boolean;
}

export class SessionRecovery {
  private static instance: SessionRecovery;
  private isRecovering = false;
  private lastRecoveryAttempt = 0;
  private readonly MIN_RECOVERY_INTERVAL = 10 * 1000; // 10 seconds

  private constructor() {}

  static getInstance(): SessionRecovery {
    if (!SessionRecovery.instance) {
      SessionRecovery.instance = new SessionRecovery();
    }
    return SessionRecovery.instance;
  }

  /**
   * ลองกู้คืน session หลายวิธี
   */
  async attemptRecovery(options: SessionRecoveryOptions = {}): Promise<boolean> {
    if (this.isRecovering) {
      console.log('🔄 Session recovery already in progress');
      return false;
    }

    // Rate limiting
    const now = Date.now();
    if (now - this.lastRecoveryAttempt < this.MIN_RECOVERY_INTERVAL) {
      console.log('🚫 Session recovery rate limited');
      return false;
    }

    this.lastRecoveryAttempt = now;
    this.isRecovering = true;

    try {
      const {
        maxRetries = 3,
        retryDelay = 2000,
        enableUrlTokenRecovery = true,
        enableStorageRecovery = true,
        enableNetworkRecovery = true
      } = options;

      console.log('🔄 Starting session recovery process...');

      // Method 1: ลอง URL token recovery
      if (enableUrlTokenRecovery) {
        console.log('🔍 Attempting URL token recovery...');
        const urlToken = extractTokenFromURL();
        if (urlToken) {
          console.log('✅ Found token in URL, storing...');
          storeJWTToken(urlToken);
          
          // Clean URL
          const url = new URL(window.location.href);
          url.searchParams.delete('token');
          window.history.replaceState({}, '', url.toString());
          
          const isValid = await tokenManager.checkAndRefreshToken();
          if (isValid) {
            console.log('✅ URL token recovery successful');
            return true;
          }
        }
      }

      // Method 2: ลอง storage recovery
      if (enableStorageRecovery) {
        console.log('🔍 Attempting storage token recovery...');
        const storedToken = getStoredJWTToken();
        if (storedToken) {
          const isValid = await tokenManager.checkAndRefreshToken();
          if (isValid) {
            console.log('✅ Storage token recovery successful');
            return true;
          }
        }
      }

      // Method 3: ลอง network recovery with retry
      if (enableNetworkRecovery) {
        console.log('🔍 Attempting network recovery...');
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            const refreshResult = await tokenManager.refreshToken();
            if (refreshResult) {
              console.log(`✅ Network recovery successful on attempt ${attempt}`);
              return true;
            }
          } catch (error) {
            console.warn(`❌ Network recovery attempt ${attempt} failed:`, error);
          }

          if (attempt < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, retryDelay));
          }
        }
      }

      console.log('❌ All session recovery methods failed');
      return false;

    } catch (error) {
      console.error('❌ Error during session recovery:', error);
      return false;
    } finally {
      this.isRecovering = false;
    }
  }

  /**
   * ตรวจสอบว่าควรทำการ recovery หรือไม่
   */
  shouldAttemptRecovery(): boolean {
    const tokenStatus = tokenManager.getTokenStatus();
    
    // ไม่ควร recovery ถ้าไม่มี token เลย
    if (tokenStatus.status === 'no_token') {
      return false;
    }

    // ควร recovery ถ้า token หมดอายุหรือใกล้หมดอายุ
    return !tokenStatus.isValid || tokenStatus.isNearExpiry;
  }

  /**
   * Auto recovery - ใช้สำหรับเรียกอัตโนมัติ
   */
  async autoRecovery(): Promise<boolean> {
    if (!this.shouldAttemptRecovery()) {
      return true; // ไม่จำเป็นต้อง recovery
    }

    console.log('🔄 Starting auto session recovery...');
    return await this.attemptRecovery({
      maxRetries: 2,
      retryDelay: 1000,
      enableUrlTokenRecovery: true,
      enableStorageRecovery: true,
      enableNetworkRecovery: true
    });
  }

  /**
   * Emergency recovery - สำหรับกรณีที่จะ redirect แล้ว
   */
  async emergencyRecovery(): Promise<boolean> {
    console.log('🚨 Starting emergency session recovery...');
    return await this.attemptRecovery({
      maxRetries: 5,
      retryDelay: 500,
      enableUrlTokenRecovery: true,
      enableStorageRecovery: true,
      enableNetworkRecovery: true
    });
  }

  /**
   * รีเซ็ต state
   */
  reset(): void {
    this.isRecovering = false;
    this.lastRecoveryAttempt = 0;
    console.log('🔄 Session recovery state reset');
  }

  /**
   * ข้อมูลสถานะ recovery
   */
  getRecoveryStatus(): any {
    return {
      isRecovering: this.isRecovering,
      lastAttempt: new Date(this.lastRecoveryAttempt),
      canAttempt: (Date.now() - this.lastRecoveryAttempt) >= this.MIN_RECOVERY_INTERVAL,
      shouldAttempt: this.shouldAttemptRecovery(),
      tokenStatus: tokenManager.getTokenStatus()
    };
  }
}

// Export singleton instance
export const sessionRecovery = SessionRecovery.getInstance();







