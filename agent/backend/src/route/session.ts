import type { Express } from "express";
import authMiddleware from "../middleware/auth";

export default function (app: Express) {
  // Session health check endpoint
  app.get("/api/session/health", authMiddleware, (req, res) => {
    try {
      const sessionData = {
        userId: req.session?.user?.id,
        username: req.session?.user?.username,
        sessionId: req.sessionID,
        expires: req.session?.cookie?.expires,
        maxAge: req.session?.cookie?.maxAge,
      };

      console.log("🔍 Session health check:", sessionData);

      res.json({
        success: true,
        message: "Session is valid",
        data: {
          user: {
            id: sessionData.userId,
            username: sessionData.username,
          },
          session: {
            id: sessionData.sessionId,
            expires: sessionData.expires,
            maxAge: sessionData.maxAge,
          },
        },
      });
    } catch (error) {
      console.error("❌ Session health check error:", error);
      res.status(500).json({
        success: false,
        message: "Session health check failed",
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Session refresh endpoint
  app.post("/api/session/refresh", authMiddleware, (req, res) => {
    try {
      // Touch the session to extend its lifetime
      req.session.touch();
      
      console.log("🔄 Session refreshed for user:", req.session.user?.username || req.session.user?.id);

      res.json({
        success: true,
        message: "Session refreshed successfully",
        data: {
          user: {
            id: req.session.user?.id,
            username: req.session.user?.username,
          },
          sessionId: req.sessionID,
          expires: req.session.cookie?.expires,
        },
      });
    } catch (error) {
      console.error("❌ Session refresh error:", error);
      res.status(500).json({
        success: false,
        message: "Session refresh failed",
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  // Session logout endpoint
  app.post("/api/session/logout", authMiddleware, (req, res) => {
    try {
      const userId = req.session.user?.id;
      const username = req.session.user?.username;

      // Destroy the session
      req.session.destroy((err) => {
        if (err) {
          console.error("❌ Error destroying session:", err);
          return res.status(500).json({
            success: false,
            message: "Logout failed",
            error: err.message,
          });
        }

        console.log("👋 User logged out:", username || userId);

        res.json({
          success: true,
          message: "Logged out successfully",
        });
      });
    } catch (error) {
      console.error("❌ Logout error:", error);
      res.status(500).json({
        success: false,
        message: "Logout failed",
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });
} 