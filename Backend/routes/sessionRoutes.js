const express = require('express');
const router = express.Router();

// Session health check endpoint
router.get('/health', (req, res) => {
    res.json({
        status: "OK",
        message: "Session health check successful",
        timestamp: new Date().toISOString(),
        cors: "Configured for credentials"
    });
});

module.exports = router;



