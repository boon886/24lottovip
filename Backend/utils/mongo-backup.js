const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const execAsync = promisify(exec);

class MongoBackupManager {
    constructor(config) {
        this.config = config;
        this.tempDir = config.backup.localTempDir;
        this.ensureTempDirectory();
    }

    ensureTempDirectory() {
        if (!fs.existsSync(this.tempDir)) {
            fs.mkdirSync(this.tempDir, { recursive: true });
            console.log(`📁 Created temp directory: ${this.tempDir}`);
        }
    }

    generateBackupName(collections = []) {
        const now = new Date();
        const timestamp = now.toISOString()
            .replace(/[:.]/g, '-')
            .replace('T', '_')
            .split('.')[0];
        
        let backupType = 'full';
        if (collections.length > 0) {
            backupType = collections.length === 1 ? collections[0] : 'selective';
        }
        
        return `mglotto_${backupType}_backup_${timestamp}`;
    }

    async createBackup(collections = []) {
        const backupName = this.generateBackupName(collections);
        const backupPath = path.join(this.tempDir, backupName);

        try {
            console.log('🔄 Starting MongoDB backup...');
            console.log(`📅 Timestamp: ${new Date().toLocaleString('th-TH')}`);
            console.log(`📁 Backup path: ${backupPath}`);
            
            if (collections.length > 0) {
                console.log(`📋 Collections: ${collections.join(', ')}`);
            } else {
                console.log('📋 Backup type: Full database');
            }

            // ตรวจสอบการเชื่อมต่อ MongoDB ก่อน
            await this.testConnection();

            // สร้าง mongodump command
            let commands = this.buildMongoDumpCommands(backupPath, collections);
            
            // Execute backup commands
            console.log('🚀 Executing mongodump...');
            
            for (let i = 0; i < commands.length; i++) {
                const command = commands[i];
                console.log(`   📝 Command ${i + 1}/${commands.length}`);
                
                try {
                    const { stdout, stderr } = await execAsync(command, { 
                        maxBuffer: 1024 * 1024 * 100 // 100MB buffer
                    });
                    
                    if (stdout) {
                        console.log(`   ✅ Output: ${stdout.trim()}`);
                    }
                    
                    if (stderr && !stderr.includes('done dumping')) {
                        console.warn(`   ⚠️  Warning: ${stderr.trim()}`);
                    }
                } catch (cmdError) {
                    console.error(`   ❌ Command failed: ${cmdError.message}`);
                    throw cmdError;
                }
            }

            // ตรวจสอบว่า backup สำเร็จหรือไม่
            await this.validateBackup(backupPath);

            // สร้างไฟล์ info
            await this.createBackupInfo(backupPath, collections);

            // Compress ถ้าต้องการ
            let finalPath = backupPath;
            if (this.config.backup.compress) {
                finalPath = await this.compressBackup(backupPath);
            }

            const stats = fs.statSync(finalPath);
            console.log('✅ Backup completed successfully!');
            console.log(`📦 Size: ${this.formatBytes(stats.size)}`);
            console.log(`📍 Location: ${finalPath}`);

            return {
                path: finalPath,
                name: this.config.backup.compress ? `${backupName}.tar.gz` : backupName,
                size: stats.size,
                collections: collections,
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            console.error('❌ Backup failed:', error.message);
            
            // ลบไฟล์ที่ไม่สมบูรณ์
            try {
                if (fs.existsSync(backupPath)) {
                    fs.rmSync(backupPath, { recursive: true, force: true });
                }
            } catch (cleanupError) {
                console.error('❌ Cleanup failed:', cleanupError.message);
            }
            
            throw error;
        }
    }

    async testConnection() {
        try {
            const { mongodb } = this.config;
            const testCommand = `mongosh --host ${mongodb.host}:${mongodb.port} ` +
                              `--username ${mongodb.username} ` +
                              `--password "${mongodb.password}" ` +
                              `--authenticationDatabase admin ` +
                              `--eval "db.adminCommand('ping')" ` +
                              `--quiet`;

            await execAsync(testCommand);
            console.log('✅ MongoDB connection test successful');
        } catch (error) {
            console.error('❌ MongoDB connection test failed:', error.message);
            throw new Error('Cannot connect to MongoDB. Please check your connection settings.');
        }
    }

    buildMongoDumpCommands(backupPath, collections) {
        const { mongodb } = this.config;
        const baseCommand = `mongodump ` +
                           `--host ${mongodb.host}:${mongodb.port} ` +
                           `--username ${mongodb.username} ` +
                           `--password "${mongodb.password}" ` +
                           `--db ${mongodb.database} ` +
                           `--authenticationDatabase admin ` +
                           `--out ${backupPath}`;

        if (collections.length === 0) {
            // Full database backup
            return [baseCommand];
        } else {
            // Selective collections backup
            return collections.map(collection => 
                `${baseCommand} --collection ${collection}`
            );
        }
    }

    async validateBackup(backupPath) {
        try {
            const dbPath = path.join(backupPath, this.config.mongodb.database);
            
            if (!fs.existsSync(dbPath)) {
                throw new Error(`Backup validation failed: Database folder not found at ${dbPath}`);
            }

            const files = fs.readdirSync(dbPath);
            const bsonFiles = files.filter(file => file.endsWith('.bson'));
            
            if (bsonFiles.length === 0) {
                throw new Error('Backup validation failed: No BSON files found');
            }

            console.log(`✅ Backup validation successful: ${bsonFiles.length} collections backed up`);
            return true;
        } catch (error) {
            console.error('❌ Backup validation failed:', error.message);
            throw error;
        }
    }

    async compressBackup(backupPath) {
        try {
            console.log('📦 Compressing backup...');
            
            const compressedPath = `${backupPath}.tar.gz`;
            const parentDir = path.dirname(backupPath);
            const folderName = path.basename(backupPath);

            const command = `cd "${parentDir}" && tar -czf "${folderName}.tar.gz" "${folderName}"`;
            
            const startTime = Date.now();
            await execAsync(command);
            const compressTime = ((Date.now() - startTime) / 1000).toFixed(2);

            // ลบโฟลเดอร์ต้นฉบับ
            fs.rmSync(backupPath, { recursive: true, force: true });

            const originalSize = this.getDirectorySize(backupPath);
            const compressedSize = fs.statSync(compressedPath).size;
            const compressionRatio = ((1 - compressedSize / originalSize) * 100).toFixed(2);

            console.log(`✅ Compression completed in ${compressTime}s`);
            console.log(`   📊 Compression ratio: ${compressionRatio}%`);
            
            return compressedPath;
        } catch (error) {
            console.error('❌ Compression failed:', error.message);
            throw error;
        }
    }

    async createBackupInfo(backupPath, collections) {
        try {
            const info = {
                timestamp: new Date().toISOString(),
                database: this.config.mongodb.database,
                host: this.config.mongodb.host,
                port: this.config.mongodb.port,
                collections: collections.length > 0 ? collections : 'ALL',
                backup_type: collections.length > 0 ? 'SELECTIVE' : 'FULL',
                version: '1.0.0',
                created_by: 'MGLotto Backup System',
                file_count: 0,
                total_size: 0
            };

            // นับไฟล์และขนาด
            const dbPath = path.join(backupPath, this.config.mongodb.database);
            if (fs.existsSync(dbPath)) {
                const files = fs.readdirSync(dbPath);
                info.file_count = files.length;
                info.total_size = this.getDirectorySize(dbPath);
            }

            const infoPath = path.join(backupPath, 'backup_info.json');
            fs.writeFileSync(infoPath, JSON.stringify(info, null, 2));
            
            console.log('📄 Created backup info file');
        } catch (error) {
            console.error('❌ Failed to create backup info:', error.message);
            // ไม่ throw error เพราะไม่ใช่ critical
        }
    }

    getDirectorySize(dirPath) {
        let totalSize = 0;
        
        if (!fs.existsSync(dirPath)) {
            return 0;
        }

        function calculateSize(itemPath) {
            try {
                const stats = fs.statSync(itemPath);
                if (stats.isFile()) {
                    totalSize += stats.size;
                } else if (stats.isDirectory()) {
                    const files = fs.readdirSync(itemPath);
                    files.forEach(file => {
                        calculateSize(path.join(itemPath, file));
                    });
                }
            } catch (error) {
                // Skip files that can't be read
            }
        }
        
        calculateSize(dirPath);
        return totalSize;
    }

    cleanupLocal(maxFiles = 2) {
        try {
            if (!fs.existsSync(this.tempDir)) {
                return 0;
            }

            console.log(`🧹 Cleaning up local temp files (keeping ${maxFiles})...`);

            const files = fs.readdirSync(this.tempDir)
                .filter(file => {
                    const filePath = path.join(this.tempDir, file);
                    try {
                        return fs.statSync(filePath).isFile() || fs.statSync(filePath).isDirectory();
                    } catch {
                        return false;
                    }
                })
                .map(file => {
                    const filePath = path.join(this.tempDir, file);
                    const stats = fs.statSync(filePath);
                    return {
                        name: file,
                        path: filePath,
                        created: stats.birthtime
                    };
                })
                .sort((a, b) => b.created - a.created);

            if (files.length <= maxFiles) {
                console.log(`📁 Local backup count: ${files.length} (within limit)`);
                return 0;
            }

            const filesToDelete = files.slice(maxFiles);
            console.log(`🗑️  Deleting ${filesToDelete.length} local backup files...`);

            let deletedCount = 0;
            filesToDelete.forEach(file => {
                try {
                    if (fs.statSync(file.path).isDirectory()) {
                        fs.rmSync(file.path, { recursive: true, force: true });
                    } else {
                        fs.unlinkSync(file.path);
                    }
                    console.log(`   ✅ Deleted: ${file.name}`);
                    deletedCount++;
                } catch (error) {
                    console.error(`   ❌ Failed to delete ${file.name}:`, error.message);
                }
            });

            console.log(`✅ Local cleanup completed. Deleted ${deletedCount} files.`);
            return deletedCount;
        } catch (error) {
            console.error('❌ Local cleanup failed:', error.message);
            return 0;
        }
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

module.exports = MongoBackupManager;