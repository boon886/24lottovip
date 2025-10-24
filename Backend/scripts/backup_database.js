const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

// ข้อมูลการเชื่อมต่อฐานข้อมูล
const DB_CONFIG = {
    host: '82.112.238.186',
    port: '27017',
    username: 'root',
    password: 'PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd',
    database: 'mglotto'
};

// ฟังก์ชันสร้างชื่อไฟล์ backup
const generateBackupFileName = () => {
    const now = new Date();
    const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
    return `mglotto_backup_${timestamp}.gz`;
};

// ฟังก์ชันตรวจสอบและสร้าง folder backup
const ensureBackupFolder = () => {
    const backupPath = path.join(__dirname, 'backup');
    if (!fs.existsSync(backupPath)) {
        fs.mkdirSync(backupPath, { recursive: true });
        console.log('📁 สร้าง folder backup เรียบร้อย');
    }
    return backupPath;
};

// ฟังก์ชัน backup ฐานข้อมูล
const backupDatabase = async (backupPath, fileName) => {
    try {
        console.log('🔍 กำลังตรวจสอบ mongodump...');

        // ตรวจสอบว่า mongodump มีอยู่หรือไม่
        try {
            await execAsync('mongodump --version');
        } catch (error) {
            console.error('❌ ไม่พบ mongodump กรุณาติดตั้ง MongoDB Tools');
            console.log('💡 ดาวน์โหลดได้จาก: https://www.mongodb.com/try/download/database-tools');
            return false;
        }

        const outputPath = path.join(backupPath, fileName);

        // สร้างคำสั่ง mongodump
        const dumpCommand = `mongodump --host ${DB_CONFIG.host} --port ${DB_CONFIG.port} --username ${DB_CONFIG.username} --password ${DB_CONFIG.password} --db ${DB_CONFIG.database} --archive="${outputPath}" --gzip`;

        console.log('🚀 เริ่มต้นการ backup ฐานข้อมูล...');
        console.log(`📊 ฐานข้อมูล: ${DB_CONFIG.database}`);
        console.log(`📍 เซิร์ฟเวอร์: ${DB_CONFIG.host}:${DB_CONFIG.port}`);
        console.log(`💾 ไฟล์: ${fileName}`);

        const startTime = Date.now();

        // รันคำสั่ง backup
        const { stdout, stderr } = await execAsync(dumpCommand);

        const endTime = Date.now();
        const duration = endTime - startTime;

        if (stderr) {
            console.log('⚠️  ข้อความจาก mongodump:', stderr);
        }

        if (stdout) {
            console.log('📝 ข้อความจาก mongodump:', stdout);
        }

        // ตรวจสอบว่าไฟล์ถูกสร้างขึ้นหรือไม่
        if (fs.existsSync(outputPath)) {
            const stats = fs.statSync(outputPath);
            const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

            console.log('✅ Backup สำเร็จ!');
            console.log(`📁 ไฟล์: ${outputPath}`);
            console.log(`📏 ขนาด: ${fileSizeInMB} MB`);
            console.log(`⏱️  เวลาที่ใช้: ${duration}ms`);

            return {
                success: true,
                filePath: outputPath,
                fileSize: fileSizeInMB,
                duration: duration
            };
        } else {
            console.error('❌ ไม่พบไฟล์ backup ที่สร้างขึ้น');
            return { success: false };
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการ backup:', error.message);
        return { success: false, error: error.message };
    }
};

// ฟังก์ชันลบไฟล์ backup เก่า
const cleanupOldBackups = (backupPath, keepDays = 7) => {
    try {
        console.log(`🧹 กำลังลบไฟล์ backup เก่า (เก่ากว่า ${keepDays} วัน)...`);

        const files = fs.readdirSync(backupPath);
        const now = Date.now();
        const keepTime = keepDays * 24 * 60 * 60 * 1000; // แปลงเป็นมิลลิวินาที

        let deletedCount = 0;

        files.forEach(file => {
            if (file.startsWith('mglotto_backup_') && file.endsWith('.gz')) {
                const filePath = path.join(backupPath, file);
                const stats = fs.statSync(filePath);
                const fileAge = now - stats.mtime.getTime();

                if (fileAge > keepTime) {
                    fs.unlinkSync(filePath);
                    console.log(`🗑️  ลบไฟล์เก่า: ${file}`);
                    deletedCount++;
                }
            }
        });

        if (deletedCount > 0) {
            console.log(`✅ ลบไฟล์เก่า ${deletedCount} ไฟล์`);
        } else {
            console.log('📝 ไม่มีไฟล์เก่าที่ต้องลบ');
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการลบไฟล์เก่า:', error.message);
    }
};

// ฟังก์ชันแสดงรายการไฟล์ backup
const listBackups = (backupPath) => {
    try {
        console.log('📋 รายการไฟล์ backup:');

        const files = fs.readdirSync(backupPath);
        const backupFiles = files
            .filter(file => file.startsWith('mglotto_backup_') && file.endsWith('.gz'))
            .map(file => {
                const filePath = path.join(backupPath, file);
                const stats = fs.statSync(filePath);
                const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
                return {
                    name: file,
                    size: fileSizeInMB,
                    date: stats.mtime
                };
            })
            .sort((a, b) => b.date - a.date);

        if (backupFiles.length === 0) {
            console.log('📝 ไม่มีไฟล์ backup');
            return;
        }

        backupFiles.forEach((file, index) => {
            const dateStr = file.date.toLocaleString('th-TH');
            console.log(`  ${index + 1}. ${file.name} (${file.size} MB) - ${dateStr}`);
        });

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการแสดงรายการไฟล์:', error.message);
    }
};

// ฟังก์ชันหลัก
const main = async () => {
    try {
        console.log('🚀 เริ่มต้นการทำงาน...');

        // ตรวจสอบ arguments
        const args = process.argv.slice(2);
        const showHelp = args.includes('--help') || args.includes('-h');
        const listMode = args.includes('--list') || args.includes('-l');
        const cleanupMode = args.includes('--cleanup') || args.includes('-c');
        const keepDays = parseInt(args.find(arg => arg.startsWith('--keep='))?.split('=')[1]) || 7;

        if (showHelp) {
            console.log(`
📋 วิธีใช้งาน:
  node scripts/backup_database.js [options]

🔧 ตัวเลือก:
  --backup, -b     สร้าง backup ใหม่ (ค่าเริ่มต้น)
  --list, -l       แสดงรายการไฟล์ backup
  --cleanup, -c    ลบไฟล์ backup เก่า
  --keep=N         เก็บไฟล์ backup ไว้ N วัน (ค่าเริ่มต้น: 7)
  --help, -h       แสดงข้อความช่วยเหลือ

📝 ตัวอย่าง:
  node scripts/backup_database.js
  node scripts/backup_database.js --list
  node scripts/backup_database.js --cleanup --keep=30
            `);
            return;
        }

        // สร้าง folder backup
        const backupPath = ensureBackupFolder();

        if (listMode) {
            // แสดงรายการไฟล์ backup
            listBackups(backupPath);
            return;
        }

        if (cleanupMode) {
            // ลบไฟล์ backup เก่า
            cleanupOldBackups(backupPath, keepDays);
            return;
        }

        // สร้าง backup ใหม่
        const fileName = generateBackupFileName();
        const result = await backupDatabase(backupPath, fileName);

        if (result.success) {
            console.log('\n📊 สรุปผลการทำงาน:');
            console.log(`  ✅ Backup สำเร็จ`);
            console.log(`  📁 ไฟล์: ${result.filePath}`);
            console.log(`  📏 ขนาด: ${result.fileSize} MB`);
            console.log(`  ⏱️  เวลา: ${result.duration}ms`);

            // แสดงรายการไฟล์ backup หลังสร้างเสร็จ
            console.log('\n📋 รายการไฟล์ backup ปัจจุบัน:');
            listBackups(backupPath);
        } else {
            console.error('❌ การ backup ล้มเหลว');
            if (result.error) {
                console.error(`  💬 ข้อผิดพลาด: ${result.error}`);
            }
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
    }
};

// เริ่มต้นการทำงาน
main().catch(console.error); 