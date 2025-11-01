import type { RequestHandler } from "express";

const authMiddleware: RequestHandler = (req, res, next) => {
  // Check if session exists and has user data
  if (!req.session || !req.session.user) {
    console.log("🚪 Session timeout or no user data found");
    
    return res.status(403).json({ 
      error: {
        message: 'session_timeout',
        action: 'logout',
        details: 'User session has expired or is invalid'
      }
    }).end();
  }

  // Check if session is still valid (optional additional check)
  if (req.session.cookie && req.session.cookie.expires) {
    const now = new Date();
    const expires = new Date(req.session.cookie.expires);
    
    if (now > expires) {
      console.log("🚪 Session has expired");
      
      // Destroy the expired session
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying expired session:", err);
        }
      });
      
      return res.status(403).json({ 
        error: {
          message: 'session_expired',
          action: 'logout',
          details: 'Session has expired'
        }
      }).end();
    }
  }

  // Log successful authentication
  console.log(`✅ User authenticated: ${req.session.user.username || req.session.user.id}`);
  
  next();
};

export default authMiddleware;