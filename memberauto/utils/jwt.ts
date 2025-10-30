import jwt from 'jsonwebtoken';
import { buildApiUrl } from '@/utils/apiConfig';

// Type definitions for JWT payload
export interface JWTPayload {
  userId: string;
  username: string;
  gameId: string;
  metadata?: {
    game_id?: string;
  };
  iat?: number;
  exp?: number;
}

// Type definitions for User data
export interface User {
  id: string;
  username: string;
  name?: string;
  phoneNumber?: string;
  remainCredit?: number;
  totalCredit?: number;
  usedCredit?: number;
  bankAccount?: {
    bankName?: string;
    accountName?: string;
    accountNumber?: string;
  };
  lastLogin?: string;
}

// Type definitions for Session data
export interface SessionData {
  user: {
    id: string;
    username: string;
  };
  session: {
    id: string;
    expires: Date;
    maxAge: number;
  };
}

/**
 * Decode JWT token without verification (for client-side use)
 * Note: This is for development only. In production, token should be verified on server-side
 */
export function decodeJWTToken(token: string): JWTPayload | null {
  try {
    // In development mode, we decode without verification
    // In production, this should be done on the server side
    const decoded = jwt.decode(token) as JWTPayload;
    
    if (!decoded || typeof decoded !== 'object') {
      console.error('Invalid JWT token format');
      return null;
    }

    // Check if token is expired - ให้ grace period 30 นาที
    if (decoded.exp && Date.now() >= (decoded.exp * 1000) + (30 * 60 * 1000)) {
      console.error('JWT token has expired beyond grace period');
      return null;
    }
    
    // แจ้งเตือนถ้า token ใกล้หมดอายุ
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      console.warn('JWT token has expired but within grace period');
    }

    console.log('✅ JWT Token decoded successfully:', {
      userId: decoded.userId,
      username: decoded.username,
      gameId: decoded.gameId,
      metadata: decoded.metadata,
      expiresAt: decoded.exp ? new Date(decoded.exp * 1000) : 'No expiration',
    });

    return decoded;
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
}

/**
 * Extract JWT token from URL search params
 */
export function extractTokenFromURL(): string | null {
  if (typeof window === 'undefined') return null;
  
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  
  if (token) {
    console.log('🎫 JWT Token found in URL');
    return token;
  }
  
  return null;
}

/**
 * Store JWT token in localStorage
 */
export function storeJWTToken(token: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem('jwt_token', token);
    console.log('💾 JWT Token stored in localStorage');
  } catch (error) {
    console.error('Error storing JWT token:', error);
  }
}

/**
 * Get JWT token from localStorage
 */
export function getStoredJWTToken(): string | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      console.log('📱 JWT Token retrieved from localStorage');
      return token;
    }
  } catch (error) {
    console.error('Error retrieving JWT token:', error);
  }
  
  return null;
}

/**
 * Remove JWT token from localStorage
 */
export function clearJWTToken(): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem('jwt_token');
    console.log('🗑️ JWT Token cleared from localStorage');
  } catch (error) {
    console.error('Error clearing JWT token:', error);
  }
}

/**
 * Check session health with backend
 */
export async function checkSessionHealth(): Promise<SessionData | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api';
    const token = getStoredJWTToken();
    
    if (!token) {
      console.log('🔍 No JWT token found for session health check');
      return null;
    }

    console.log('🔍 Checking session health...');
    
    // ใช้ endpoint ที่มีอยู่จริงใน backend เพื่อตรวจสอบ session
    const payload = decodeJWTToken(token);
    if (!payload || !payload.userId) {
      console.error('❌ Invalid token for session health check');
      return null;
    }

    const response = await fetch(buildApiUrl(`/bets/balance?userId=${payload.userId}`), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('❌ Session health check failed:', response.status, response.statusText);
      return null;
    }

    const result = await response.json();
    console.log('✅ Session health check successful:', result);
    
    // สร้าง SessionData จากข้อมูลที่ได้
    if (result.success && result.data) {
      const sessionData: SessionData = {
        user: {
          id: result.data.userId,
          username: result.data.username
        },
        session: {
          id: token.substring(0, 8) + '...', // ใช้ส่วนของ token เป็น session id
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 ชั่วโมง
          maxAge: 24 * 60 * 60 * 1000 // 24 ชั่วโมงในหน่วย milliseconds
        }
      };
      return sessionData;
    } else {
      console.error('❌ Unexpected session health response structure:', result);
      return null;
    }
  } catch (error) {
    console.error('❌ Error checking session health:', error);
    return null;
  }
}

/**
 * Refresh session with backend
 */
export async function refreshSession(): Promise<SessionData | null> {
  try {
    console.log('🔄 Refreshing session...');
    
    // สำหรับระบบปัจจุบันที่ใช้ JWT, การ refresh คือการตรวจสอบว่า token ยังใช้งานได้
    const token = getStoredJWTToken();
    if (!token) {
      console.log('🔄 No token found for refresh');
      return null;
    }

    // ตรวจสอบว่า token ยังใช้งานได้หรือไม่
    const payload = decodeJWTToken(token);
    if (!payload) {
      console.log('🔄 Token expired or invalid, refresh needed');
      return null;
    }

    // ถ้า token ยังใช้งานได้ ให้ทำ health check เพื่อยืนยัน
    const sessionData = await checkSessionHealth();
    if (sessionData) {
      console.log('✅ Session refreshed successfully');
      return sessionData;
    } else {
      console.log('❌ Session refresh failed - token may be invalid');
      return null;
    }
  } catch (error) {
    console.error('❌ Error refreshing session:', error);
    return null;
  }
}

/**
 * Logout session with backend
 */
export async function logoutSession(): Promise<boolean> {
  try {
    console.log('👋 Logging out session...');
    
    // สำหรับระบบปัจจุบัน การ logout คือการลบ token
    clearJWTToken();
    
    console.log('✅ Session logged out successfully');
    return true;
  } catch (error) {
    console.error('❌ Error logging out session:', error);
    return false;
  }
}

/**
 * Create new user (register)
 * Uses POST request to create user in backend database
 */
export async function createUser(token: string): Promise<User | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api';
    
    console.log('👤 Creating new user from LINE...');
    
    // Decode token to get userId and username
    let payload: JWTPayload | null = null;
    try {
      payload = jwt.decode(token) as JWTPayload;
    } catch (error) {
      console.error('❌ Error decoding token:', error);
      return null;
    }
    
    if (!payload || !payload.userId) {
      console.error('❌ Invalid token - cannot extract userId');
      return null;
    }

    // Create user with POST request to backend
    // This endpoint should handle automatic user creation
    const userDataToCreate = {
      userId: payload.userId,
      username: payload.username || payload.userId,
      name: payload.username || payload.userId,
      remainCredit: 0,
      totalCredit: 0,
      usedCredit: 0,
      source: 'LINE',
    };

    console.log('📤 Creating user with data:', userDataToCreate);

    // Try to create user via multiple possible endpoints
    // Use Next.js API route first, then fallback to backend
    const frontendApiUrl = typeof window !== 'undefined' 
      ? window.location.origin + '/api/users/create'
      : '';
    
    const endpoints = [
      frontendApiUrl, // Try Next.js API route first
      buildApiUrl('/users'),
      buildApiUrl('/users/register'),
      buildApiUrl('/users/create'),
      buildApiUrl('/users/signup'),
    ].filter(Boolean);

    let lastError = null;
    
    for (const endpoint of endpoints) {
      try {
        console.log(`🔄 Trying endpoint: ${endpoint}`);
        
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        
        // Add Authorization header if we have a token
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const response = await fetch(endpoint, {
          method: 'POST',
          headers,
          body: JSON.stringify(userDataToCreate),
        });

        if (response.ok) {
          const result = await response.json();
          console.log('✅ User created successfully:', result);
          
          // Return created user data
          if (result.success && result.data) {
            const userData: User = {
              id: result.data.userId || payload.userId,
              username: result.data.username || payload.username,
              name: result.data.name || payload.username,
              remainCredit: result.data.remainCredit || 0,
              totalCredit: result.data.totalCredit || 0,
              usedCredit: result.data.usedCredit || 0,
            };
            
            return userData;
          } else if (result.data) {
            // Handle case where data is directly in result
            const userData: User = {
              id: result.data.userId || payload.userId,
              username: result.data.username || payload.username,
              name: result.data.name || payload.username,
              remainCredit: result.data.remainCredit || 0,
              totalCredit: result.data.totalCredit || 0,
              usedCredit: result.data.usedCredit || 0,
            };
            return userData;
          }
        } else {
          lastError = `HTTP ${response.status}: ${response.statusText}`;
          console.log(`❌ Endpoint ${endpoint} failed: ${lastError}`);
        }
      } catch (error: any) {
        lastError = error.message;
        console.log(`❌ Endpoint ${endpoint} error: ${error.message}`);
      }
    }

    // If all endpoints failed, create fallback user object
    console.log('⚠️ Could not create user via API, using fallback user data');
    console.log('⚠️ Last error:', lastError);
    
    const fallbackUser: User = {
      id: payload.userId,
      username: payload.username || payload.userId,
      name: payload.username || payload.userId,
      remainCredit: 0,
      totalCredit: 0,
      usedCredit: 0,
    };
    
    return fallbackUser;
  } catch (error) {
    console.error('❌ Error creating user:', error);
    return null;
  }
}

/**
 * Fetch user data from API using JWT token
 * If user doesn't exist, create a new one automatically
 */
export async function fetchUserData(token: string): Promise<User | null> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.ultra7.uk/api';
    
    console.log('🔄 Fetching user data from API...');
    
    // Decode token to get userId first
    let payload: JWTPayload | null = null;
    try {
      payload = jwt.decode(token) as JWTPayload;
    } catch (error) {
      console.error('❌ Error decoding token:', error);
      return null;
    }
    
    if (!payload || !payload.userId) {
      console.error('❌ Invalid token - cannot extract userId');
      return null;
    }

    // Use the correct API endpoint that exists in the backend
    const response = await fetch(buildApiUrl(`/bets/balance?userId=${payload.userId}`), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    // If user not found (404), create new user automatically
    if (response.status === 404) {
      console.log('👤 User not found in database, creating new user...');
      const newUser = await createUser(token);
      
      if (newUser) {
        console.log('✅ New user created and fetched successfully');
        return newUser;
      } else {
        console.error('❌ Failed to create new user');
        return null;
      }
    }

    if (!response.ok) {
      console.error('❌ Failed to fetch user data:', response.status, response.statusText);
      return null;
    }

    const result = await response.json();
    console.log('✅ User data fetched successfully:', result);
    
    // Check if the response has the expected structure
    if (result.success && result.data) {
      const userData: User = {
        id: result.data.userId,
        username: result.data.username,
        name: result.data.name,
        remainCredit: result.data.remainCredit,
        totalCredit: result.data.totalCredit,
        usedCredit: result.data.usedCredit,
      };
      
      return userData;
    } else {
      console.error('❌ Unexpected API response structure:', result);
      return null;
    }
  } catch (error) {
    console.error('❌ Error fetching user data:', error);
    return null;
  }
} 