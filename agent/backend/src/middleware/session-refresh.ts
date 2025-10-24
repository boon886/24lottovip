import type { RequestHandler } from "express";

const sessionRefreshMiddleware: RequestHandler = (req, res, next) => {
  // Refresh session if user is authenticated
  if (req.session && req.session.user) {
    // Touch the session to extend its lifetime
    req.session.touch();
    
    // Log session activity for debugging
    console.log(`🔄 Session refreshed for user: ${req.session.user.username || req.session.user.id}`);
  }
  
  next();
};

export default sessionRefreshMiddleware; 