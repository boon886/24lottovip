// Check API health status
async function checkAPIStatus() {
    const statusDiv = document.getElementById('api-status');
    
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        
        if (response.ok && data.success) {
            statusDiv.className = 'status-success';
            statusDiv.innerHTML = `
                <p>✅ API ทำงานปกติ</p>
                <p>Timestamp: ${new Date(data.timestamp).toLocaleString('th-TH')}</p>
                <p>Port: ${data.port}</p>
            `;
        } else {
            throw new Error('API response error');
        }
    } catch (error) {
        statusDiv.className = 'status-error';
        statusDiv.innerHTML = `
            <p>❌ ไม่สามารถเชื่อมต่อ API ได้</p>
            <p>Error: ${error.message}</p>
        `;
    }
}

// Check API status when page loads
document.addEventListener('DOMContentLoaded', () => {
    checkAPIStatus();
    
    // Auto refresh status every 30 seconds
    setInterval(checkAPIStatus, 30000);
});

// Add some interactive effects
document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.card');
    
    cards.forEach((card, index) => {
        // Add stagger animation
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});

