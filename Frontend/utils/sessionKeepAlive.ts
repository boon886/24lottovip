/**
 * Session Keep Alive Utility
 * เพื่อรักษา session ให้ทำงานต่อได้ในทุกหน้า
 */

import { refreshSession, checkSessionHealth } from './jwt';
import { tokenManager } from './tokenManager';
import { sessionRecovery } from './sessionRecovery';

export class SessionKeepAlive {
  private refreshInterval: NodeJS.Timeout | null = null;
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private visibilityChangeHandler: (() => void) | null = null;
  private activityHandler: (() => void) | null = null;
  private lastActivityTime: number = Date.now();
  private isInitialized: boolean = false;
  
  // Configuration
  private readonly REFRESH_INTERVAL = 60 * 60 * 1000; // 60 minutes - JWT 24 ชั่วโมง
  private readonly HEALTH_CHECK_INTERVAL = 2 * 60 * 60 * 1000; // 2 hours
  private readonly ACTIVITY_TIMEOUT = 60 * 60 * 1000; // 60 minutes
  private readonly ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];

  constructor() {
    // ไม่เรียก setup ที่ใช้ document ใน constructor
    // จะเรียกใน start() แทน
  }

  /**
   * เริ่มต้น session keep alive
   */
  start(): void {
    console.log('🚀 Starting Session Keep Alive...');
    
    // ตรวจสอบว่าอยู่ใน browser environment หรือไม่
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      console.log('⚠️ Not in browser environment, skipping Session Keep Alive');
      return;
    }
    
    // Initialize เมื่อแน่ใจว่าอยู่ใน browser
    if (!this.isInitialized) {
      this.setupActivityTracking();
      this.setupVisibilityChange();
      this.isInitialized = true;
    }
    
    this.stop(); // หยุดที่ทำงานอยู่ก่อน
    
    // ตั้ง timer สำหรับ refresh session
    this.refreshInterval = setInterval(async () => {
      const timeSinceLastActivity = Date.now() - this.lastActivityTime;
      
      // ถ้าไม่มี activity มานาน ให้ทำ health check ก่อน
      if (timeSinceLastActivity > this.ACTIVITY_TIMEOUT) {
        console.log('⚠️ No activity detected, doing health check first...');
        const isHealthy = await this.performHealthCheck();
        if (!isHealthy) {
          console.log('❌ Session is not healthy, stopping keep alive');
          this.stop();
          return;
        }
      }
      
      await this.performRefresh();
    }, this.REFRESH_INTERVAL);

    // ตั้ง timer สำหรับ health check
    this.healthCheckInterval = setInterval(async () => {
      await this.performHealthCheck();
    }, this.HEALTH_CHECK_INTERVAL);

    console.log(`✅ Session Keep Alive started - Refresh every ${this.REFRESH_INTERVAL/1000}s, Health check every ${this.HEALTH_CHECK_INTERVAL/1000}s`);
  }

  /**
   * หยุด session keep alive
   */
  stop(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }

    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
    }

    console.log('🛑 Session Keep Alive stopped');
  }

  /**
   * ตั้งค่าการติดตาม activity ของผู้ใช้
   */
  private setupActivityTracking(): void {
    // ตรวจสอบว่าอยู่ใน browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    this.activityHandler = () => {
      this.lastActivityTime = Date.now();
    };

    // เพิ่ม event listeners สำหรับ activity tracking
    this.ACTIVITY_EVENTS.forEach(event => {
      document.addEventListener(event, this.activityHandler!, { passive: true });
    });
  }

  /**
   * ตั้งค่าการ refresh เมื่อกลับมาที่ tab
   */
  private setupVisibilityChange(): void {
    // ตรวจสอบว่าอยู่ใน browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    this.visibilityChangeHandler = async () => {
      if (!document.hidden) {
        console.log('👁️ Tab became visible, refreshing session...');
        await this.performRefresh();
      }
    };

    document.addEventListener('visibilitychange', this.visibilityChangeHandler);
  }

  /**
   * ทำการ refresh session - ปรับปรุงให้มี retry mechanism
   */
  private async performRefresh(): Promise<boolean> {
    try {
      console.log('🔄 Performing session refresh...');
      
      // ใช้ tokenManager สำหรับการ refresh ที่ดีขึ้น
      const tokenStatus = tokenManager.getTokenStatus();
      console.log('📊 Current token status:', tokenStatus);

      if (tokenStatus.status === 'no_token') {
        console.log('❌ No token available for refresh');
        return false;
      }

      // ตรวจสอบและ refresh token ผ่าน tokenManager
      const refreshResult = await tokenManager.checkAndRefreshToken();
      if (refreshResult) {
        console.log('✅ Token refresh/validation successful');
        
        // ลอง refresh session แบบเดิมด้วย
        try {
          const sessionResult = await refreshSession();
          if (sessionResult) {
            console.log('✅ Session refresh also successful');
          }
        } catch (sessionError) {
          console.warn('⚠️ Session refresh failed but token is valid:', sessionError);
        }
        
        return true;
      } else {
        console.warn('⚠️ Token refresh/validation failed, attempting recovery...');
        
        // ลอง auto recovery เมื่อ refresh ล้มเหลว
        const recoveryResult = await sessionRecovery.autoRecovery();
        if (recoveryResult) {
          console.log('✅ Session recovery successful during keep alive');
          return true;
        } else {
          console.error('❌ Session recovery also failed');
          return false;
        }
      }
      
      console.error('❌ All session refresh attempts failed');
      return false;
    } catch (error) {
      console.error('❌ Error during session refresh:', error);
      return false;
    }
  }

  /**
   * ตรวจสอบสุขภาพของ session
   */
  private async performHealthCheck(): Promise<boolean> {
    try {
      console.log('🏥 Performing session health check...');
      const result = await checkSessionHealth();
      
      if (result) {
        console.log('✅ Session is healthy');
        return true;
      } else {
        console.warn('⚠️ Session health check failed');
        return false;
      }
    } catch (error) {
      console.error('❌ Error during session health check:', error);
      return false;
    }
  }

  /**
   * ทำความสะอาดเมื่อไม่ใช้งานแล้ว
   */
  cleanup(): void {
    this.stop();

    // ตรวจสอบ browser environment ก่อนลบ event listeners
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      // ลบ activity tracking
      if (this.activityHandler) {
        this.ACTIVITY_EVENTS.forEach(event => {
          document.removeEventListener(event, this.activityHandler!);
        });
        this.activityHandler = null;
      }

      // ลบ visibility change handler
      if (this.visibilityChangeHandler) {
        document.removeEventListener('visibilitychange', this.visibilityChangeHandler);
        this.visibilityChangeHandler = null;
      }
    }

    this.isInitialized = false;

    console.log('🧹 Session Keep Alive cleaned up');
  }

  /**
   * ดึงสถานะปัจจุบัน
   */
  getStatus(): {
    isRunning: boolean;
    lastActivityTime: number;
    timeSinceLastActivity: number;
  } {
    return {
      isRunning: this.refreshInterval !== null,
      lastActivityTime: this.lastActivityTime,
      timeSinceLastActivity: Date.now() - this.lastActivityTime,
    };
  }
}

// สร้าง singleton instance แบบ lazy (เมื่อต้องการใช้งานเท่านั้น)
let sessionKeepAliveInstance: SessionKeepAlive | null = null;

const getSessionKeepAliveInstance = (): SessionKeepAlive => {
  if (!sessionKeepAliveInstance) {
    sessionKeepAliveInstance = new SessionKeepAlive();
  }
  return sessionKeepAliveInstance;
};

// Export singleton object
export const sessionKeepAlive = {
  start: () => getSessionKeepAliveInstance().start(),
  stop: () => getSessionKeepAliveInstance().stop(),
  cleanup: () => getSessionKeepAliveInstance().cleanup(),
  getStatus: () => getSessionKeepAliveInstance().getStatus(),
};

// Export utility functions
export const startSessionKeepAlive = () => sessionKeepAlive.start();
export const stopSessionKeepAlive = () => sessionKeepAlive.stop();
export const getSessionKeepAliveStatus = () => sessionKeepAlive.getStatus();
