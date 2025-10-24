const path = require('path');

module.exports = {
    // Google Drive Configuration
    googleDrive: {
        keyFilePath: path.join(__dirname, '../scripts/all-backup-db-mylot-502c68b88370.json'),
        folderId: null, // จะสร้างโฟลเดอร์ใหม่อัตโนมัติ
        folderName: 'MGLotto_Backups',
        scopes: ['https://www.googleapis.com/auth/drive.file']
    },
    
    // MongoDB Configuration  
    mongodb: {
        host: '82.112.238.186',
        port: '27017',
        username: 'root',
        password: 'PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd',
        database: 'mglotto'
    },
    
    // Backup Configuration
    backup: {
        localTempDir: './temp_backups',
        retention: {
            local: 2,      // เก็บไฟล์ local 2 ไฟล์
            gdrive: 30     // เก็บไฟล์ใน Google Drive 30 ไฟล์
        },
        compress: true,    // บีบอัดไฟล์ก่อนอัปโหลด
        deleteLocalAfterUpload: true, // ลบไฟล์ local หลังอัปโหลดเสร็จ
        collections: {
            // Collections ที่สำคัญ สำหรับ selective backup
            important: ['users', 'lottery_tickets', 'transactions'],
            all: [] // ถ้าเป็น array ว่าง จะ backup ทั้ง database
        }
    },

    // Notification Configuration (สำหรับอนาคต)
    notification: {
        enabled: false,
        email: null,
        webhook: null
    }
};