import { useEffect, useCallback } from 'react';
import { refreshSession, checkSessionHealth } from '@/utils/jwt';

/**
 * Hook สำหรับการรักษา session ในหน้าพิเศษ เช่น หน้าแทงหวย
 * จะทำการ refresh session บ่อยขึ้นเมื่อมีการใช้งานจริง
 */
export function usePageSessionKeepAlive(options: {
  // ความถี่ในการ refresh (milliseconds)
  refreshInterval?: number;
  // เปิดใช้งาน keep alive หรือไม่
  enabled?: boolean;
  // ชื่อหน้าสำหรับ logging
  pageName?: string;
} = {}) {
  const {
    refreshInterval = 3 * 60 * 1000, // 3 minutes (เร็วกว่า global)
    enabled = true,
    pageName = 'unknown'
  } = options;

  // ฟังก์ชัน refresh session
  const performRefresh = useCallback(async () => {
    try {
      console.log(`🔄 [${pageName}] Performing page-specific session refresh...`);
      const result = await refreshSession();
      
      if (result) {
        console.log(`✅ [${pageName}] Page session refreshed successfully`);
        return true;
      } else {
        // ไม่แสดง warning เพราะอาจไม่มี JWT token (ปกติเมื่อใช้ lud parameter)
        console.log(`ℹ️ [${pageName}] No JWT session to refresh (this is normal when using lud parameter)`);
        return false;
      }
    } catch (error) {
      console.error(`❌ [${pageName}] Error during page session refresh:`, error);
      return false;
    }
  }, [pageName]);

  // ฟังก์ชัน health check
  const performHealthCheck = useCallback(async () => {
    try {
      console.log(`🏥 [${pageName}] Performing page-specific health check...`);
      const result = await checkSessionHealth();
      
      if (result) {
        console.log(`✅ [${pageName}] Page session is healthy`);
        return true;
      } else {
        // ไม่แสดง warning เพราะอาจไม่มี JWT token (ปกติเมื่อใช้ lud parameter)
        console.log(`ℹ️ [${pageName}] No JWT session found (this is normal when using lud parameter)`);
        return false;
      }
    } catch (error) {
      console.error(`❌ [${pageName}] Error during page health check:`, error);
      return false;
    }
  }, [pageName]);

  // Setup page-specific session keep alive
  useEffect(() => {
    if (!enabled) {
      console.log(`ℹ️ [${pageName}] Page session keep alive disabled`);
      return;
    }

    console.log(`🚀 [${pageName}] Starting page-specific session keep alive (${refreshInterval/1000}s interval)...`);

    // Immediate health check
    performHealthCheck();

    // Setup refresh interval
    const interval = setInterval(performRefresh, refreshInterval);

    // Setup visibility change listener
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log(`👁️ [${pageName}] Tab became visible, refreshing session...`);
        performRefresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      console.log(`🛑 [${pageName}] Stopping page-specific session keep alive...`);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled, refreshInterval, pageName, performRefresh, performHealthCheck]);

  return {
    performRefresh,
    performHealthCheck,
  };
}

/**
 * Hook สำหรับ betting page โดยเฉพาะ
 * มี refresh interval ที่สั้นกว่าเพื่อป้องกันการหมดอายุ session ขระหว่างแทง
 */
export function useBettingSessionKeepAlive() {
  return usePageSessionKeepAlive({
    refreshInterval: 2 * 60 * 1000, // 2 minutes
    enabled: true,
    pageName: 'betting'
  });
}

/**
 * Hook สำหรับ yeekee page โดยเฉพาะ
 */
export function useYeekeeSessionKeepAlive() {
  return usePageSessionKeepAlive({
    refreshInterval: 1 * 60 * 1000, // 1 minute (เร็วสุดเพราะต้องแทงเร็ว)
    enabled: true,
    pageName: 'yeekee'
  });
}
