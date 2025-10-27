"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  decodeJWTToken,
  extractTokenFromURL,
  storeJWTToken,
  getStoredJWTToken,
  clearJWTToken,
  fetchUserData,
  checkSessionHealth,
  refreshSession as refreshSessionFromBackend,
  logoutSession,
  type JWTPayload,
  type User,
  type SessionData,
} from "@/utils/jwt";
import { sessionKeepAlive } from "@/utils/sessionKeepAlive";
import { sessionRecovery } from "@/utils/sessionRecovery";
import { useRouter } from "next/navigation";

interface AuthContextType {
  // User states
  currentUser: User | null;
  jwtToken: string | null;
  jwtPayload: JWTPayload | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  sessionData: SessionData | null;

  // Methods
  logout: () => void;
  refreshUser: () => Promise<void>;
  refreshSession: () => Promise<void>;
  checkSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [jwtPayload, setJwtPayload] = useState<JWTPayload | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isMounted, setIsMounted] = useState(false);
  const [sessionData, setSessionData] = useState<SessionData | null>(null);

  // Session keep alive will be managed by the utility

  // Check session health
  const checkSession = async (): Promise<boolean> => {
    try {
      console.log("🔍 Checking session health...");
      const sessionHealth = await checkSessionHealth();

      if (sessionHealth) {
        console.log("✅ Session is healthy:", sessionHealth);
        setSessionData(sessionHealth);
        return true;
      } else {
        console.warn("⚠️ Session health check failed");
        setSessionData(null);
        return false;
      }
    } catch (error) {
      console.error("❌ Error checking session health:", error);
      setSessionData(null);
      return false;
    }
  };

  // Authentication logic
  const handleAuthentication = async () => {
    console.log("🔐 Starting authentication process...");
    setAuthLoading(true);

    try {
      // First, check if we have a valid session
      const sessionHealthy = await checkSession();

      if (sessionHealthy) {
        console.log("✅ Valid session found, user is authenticated");
        setIsAuthenticated(true);
        setAuthLoading(false);
        return;
      }

      // If no valid session, try JWT token authentication
      console.log("🔄 No valid session, trying JWT authentication...");

      // 1. Check for token in URL first
      let token = extractTokenFromURL();

      if (token) {
        console.log("🎫 Token found in URL, processing...");

        // Store the token
        storeJWTToken(token);
        setJwtToken(token);

        // Decode the token
        const payload = decodeJWTToken(token);
        if (payload) {
          setJwtPayload(payload);
          setIsAuthenticated(true);

          // Try to fetch full user data
          const userData = await fetchUserData(token);
          if (userData) {
            setCurrentUser(userData);
          } else {
            // If API call fails, create user object from JWT payload
            const fallbackUser: User = {
              id: payload.userId,
              username: payload.username,
            };
            setCurrentUser(fallbackUser);
          }

          // Clean URL by removing token parameter
          const url = new URL(window.location.href);
          url.searchParams.delete("token");
          window.history.replaceState({}, "", url.toString());
        } else {
          console.error("❌ Failed to decode JWT token");
          clearJWTToken();
          setIsAuthenticated(false);
        }
      } else {
        // 2. Check for stored token if no token in URL
        const storedToken = getStoredJWTToken();
        if (storedToken) {
          console.log("📱 Using stored JWT token...");

          const payload = decodeJWTToken(storedToken);
          if (payload) {
            setJwtToken(storedToken);
            setJwtPayload(payload);
            setIsAuthenticated(true);

            // Try to fetch fresh user data
            const userData = await fetchUserData(storedToken);
            if (userData) {
              setCurrentUser(userData);
            } else {
              // Token might be expired or invalid
              console.warn("⚠️ Stored token seems invalid, clearing...");
              clearJWTToken();
              setIsAuthenticated(false);
            }
          } else {
            console.warn("⚠️ Stored token is invalid, clearing...");
            clearJWTToken();
            setIsAuthenticated(false);
          }
        } else {
          console.log("ℹ️ No JWT token found - user not authenticated");
          setIsAuthenticated(false);
        }
      }
    } catch (error) {
      console.error("❌ Error during authentication process:", error);
      clearJWTToken();
      setIsAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  };

  // Session refresh function - ปรับปรุงให้ไม่ logout ทันทีเมื่อ refresh ล้มเหลว
  const refreshSession = async () => {
    try {
      console.log("🔄 Refreshing session...");

      // Try to refresh session from backend first
      const sessionRefresh = await refreshSessionFromBackend();
      if (sessionRefresh) {
        console.log("✅ Session refreshed from backend:", sessionRefresh);
        setSessionData(sessionRefresh);
        return;
      }

      // Fallback to JWT token refresh
      if (jwtToken) {
        // Check if token is still valid - ให้ข้อผิดพลาดแต่ไม่ logout ทันที
        const payload = decodeJWTToken(jwtToken);
        if (!payload) {
          console.warn(
            "⚠️ Token expired during session refresh - attempting to maintain session"
          );
          // ไม่ logout ทันที แต่ให้โอกาส token ใหม่มาจาก URL
          return;
        }

        // Fetch fresh user data
        const userData = await fetchUserData(jwtToken);
        if (userData) {
          setCurrentUser(userData);
          console.log("✅ JWT session refreshed successfully");
        } else {
          console.warn("⚠️ Failed to refresh JWT session - will retry later");
          // ไม่ logout ทันที ให้โอกาสในการ retry
        }
      }
    } catch (error) {
      console.error("❌ Error refreshing session:", error);
      // ไม่ logout ทันที - ให้โอกาสในการ retry
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Try to logout from backend first
      await logoutSession();
    } catch (error) {
      console.error("❌ Error logging out from backend:", error);
    }

    clearJWTToken();
    setJwtToken(null);
    setJwtPayload(null);
    setCurrentUser(null);
    setIsAuthenticated(false);
    setSessionData(null);
    console.log("👋 User logged out successfully");

    // Get lobby URL from environment variable
    const lobbyUrl = "http://mglotto.com";

    if (lobbyUrl) {
      console.log("🏠 Redirecting to lobby:", lobbyUrl);
      window.location.href = lobbyUrl;
    } else {
      // Fallback: redirect to login page if no lobby URL configured
      console.log("🔐 No lobby URL configured, redirecting to login");
      window.location.href = "/login";
    }
  };

  // Refresh user data
  const refreshUser = async () => {
    if (jwtToken) {
      const userData = await fetchUserData(jwtToken);
      if (userData) {
        setCurrentUser(userData);
      }
    }
  };

  // Mount effect
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Authentication effect
  useEffect(() => {
    if (isMounted) {
      handleAuthentication();
    }
  }, [isMounted]);

  // Session refresh effect - ใช้ SessionKeepAlive utility แทน
  useEffect(() => {
    if (isAuthenticated) {
      console.log("🚀 User authenticated, starting session keep alive...");
      sessionKeepAlive.start();

      return () => {
        console.log("🛑 Stopping session keep alive...");
        sessionKeepAlive.stop();
      };
    }
  }, [isAuthenticated]);

  // Redirect effect for pages that require authentication - DISABLED เพื่อให้ LINE users สามารถใช้งานได้
  // useEffect(() => {
  //   if (!authLoading) {
  //     if (!isAuthenticated || (!currentUser && !sessionData)) {
  //       console.log(
  //         "🚪 No authentication or user data found, waiting before redirect..."
  //       );

  //       // รอ 15 วินาทีก่อน redirect และลองพยายาม refresh session ก่อน
  //       const redirectTimer = setTimeout(async () => {
  //         console.log(
  //           "🔄 Attempting final session recovery before redirect..."
  //         );

  //         // พยายาม emergency recovery ครั้งสุดท้าย
  //         try {
  //           const emergencyRecovery = await sessionRecovery.emergencyRecovery();
  //           if (emergencyRecovery) {
  //             console.log(
  //               "✅ Emergency session recovery successful! Cancelling redirect."
  //             );
  //             // ลอง refresh user data ใหม่
  //             await handleAuthentication();
  //             return;
  //           }
  //         } catch (error) {
  //           console.log("❌ Emergency session recovery failed:", error);
  //         }

  //         console.log("🚪 Redirecting to lobby after timeout...");
  //         const lobbyUrl = "http://mglotto.com";
  //         window.location.href = lobbyUrl;
  //       }, 15000); // เพิ่มเป็น 15 วินาที

  //       return () => clearTimeout(redirectTimer);
  //     }
  //   }
  // }, [authLoading, isAuthenticated, currentUser, sessionData]);

  const value: AuthContextType = {
    currentUser,
    jwtToken,
    jwtPayload,
    isAuthenticated,
    authLoading,
    sessionData,
    logout,
    refreshUser,
    refreshSession,
    checkSession,
  };

  // Don't render children until we know authentication status
  if (authLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Hook for protected pages - automatically redirects if not authenticated
// DISABLED redirect เพื่อให้ LINE users สามารถใช้งานได้
export function useAuthRequired() {
  const auth = useAuth();

  // Disabled automatic redirect for LINE users
  // useEffect(() => {
  //   if (
  //     !auth.authLoading &&
  //     (!auth.isAuthenticated || (!auth.currentUser && !auth.sessionData))
  //   ) {
  //     console.log("🚪 Protected page - redirecting to lobby...");
  //     const lobbyUrl = "http://mglotto.com";
  //     window.location.href = lobbyUrl;
  //   }
  // }, [
  //   auth.authLoading,
  //   auth.isAuthenticated,
  //   auth.currentUser,
  //   auth.sessionData,
  // ]);

  return auth;
}
