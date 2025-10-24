const config = require('../config/gdrive-config');
const GoogleDriveManager = require('../utils/gdrive-utils');
const MongoBackupManager = require('../utils/mongo-backup');
const fs = require('fs');
const path = require('path');

class BackupToGoogleDrive {
    constructor() {
        this.gdriveManager = new GoogleDriveManager(
            config.googleDrive.keyFilePath,
            config.googleDrive.scopes
        );
        this.mongoManager = new MongoBackupManager(config);
        this.startTime = null;
    }

    async run(options = {}) {
        this.startTime = Date.now();
        
        console.log('🚀 Starting MongoDB backup to Google Drive...');
        console.log('================================================');
        console.log(`📅 Start time: ${new Date().toLocaleString('th-TH')}`);

        try {
            // 1. Pre-flight checks
            await this.preflightChecks();

            // 2. Authenticate Google Drive
            await this.gdriveManager.authenticate();

            // 3. Ensure backup folder exists
            await this.gdriveManager.ensureFolder(config.googleDrive.folderName);

            // 4. Show storage info
            await this.showStorageInfo();

            // 5. Create MongoDB backup
            const backup = await this.mongoManager.createBackup(options.collections || []);

            // 6. Upload to Google Drive
            console.log('\n⬆️  Uploading to Google Drive...');
            const uploadedFile = await this.gdriveManager.uploadFile(
                backup.path,
                backup.name
            );

            // 7. Cleanup
            await this.cleanup(backup, options);

            // 8. Show results
            this.showResults(backup, uploadedFile);

            console.log('\n✅ Backup process completed successfully!');
            return {
                success: true,
                backup: backup,
                uploadedFile: uploadedFile,
                duration: this.getDuration()
            };

        } catch (error) {
            console.error('\n❌ Backup process failed:', error.message);
            console.error('Stack trace:', error.stack);
            
            return {
                success: false,
                error: error.message,
                duration: this.getDuration()
            };
        }
    }

    async preflightChecks() {
        console.log('🔍 Running pre-flight checks...');

        // Check if Google API key file exists
        if (!fs.existsSync(config.googleDrive.keyFilePath)) {
            throw new Error(`Google API key file not found: ${config.googleDrive.keyFilePath}`);
        }

        // Check if mongodump is available
        try {
            const { exec } = require('child_process');
            const { promisify } = require('util');
            const execAsync = promisify(exec);
            
            await execAsync('mongodump --version');
            console.log('   ✅ mongodump is available');
        } catch (error) {
            throw new Error('mongodump is not installed or not in PATH. Please install MongoDB tools.');
        }

        // Check temp directory permissions
        try {
            const testFile = path.join(config.backup.localTempDir, '.test');
            fs.writeFileSync(testFile, 'test');
            fs.unlinkSync(testFile);
            console.log('   ✅ Temp directory is writable');
        } catch (error) {
            throw new Error(`Temp directory is not writable: ${config.backup.localTempDir}`);
        }

        console.log('✅ Pre-flight checks passed');
    }

    async showStorageInfo() {
        try {
            console.log('\n☁️  Google Drive Storage Info:');
            const storageInfo = await this.gdriveManager.getStorageInfo();
            
            if (storageInfo) {
                console.log(`   💾 Used: ${storageInfo.used}`);
                console.log(`   💿 Total: ${storageInfo.limit}`);
                console.log(`   🆓 Available: ${storageInfo.available}`);
                
                // Warning if low space
                if (storageInfo.availableBytes < 1024 * 1024 * 100) { // Less than 100MB
                    console.warn('   ⚠️  Warning: Low storage space available!');
                }
            } else {
                console.log('   ℹ️  Storage info not available');
            }
        } catch (error) {
            console.warn('⚠️  Could not retrieve storage info:', error.message);
        }
    }

    async cleanup(backup, options) {
        console.log('\n🧹 Starting cleanup...');

        try {
            // Delete local backup file after successful upload
            if (config.backup.deleteLocalAfterUpload && fs.existsSync(backup.path)) {
                fs.unlinkSync(backup.path);
                console.log('   ✅ Deleted local backup file');
            }

            // Cleanup old local backups
            const localDeleted = this.mongoManager.cleanupLocal(config.backup.retention.local);
            if (localDeleted > 0) {
                console.log(`   ✅ Cleaned up ${localDeleted} old local backups`);
            }

            // Cleanup old Google Drive backups
            if (options.cleanup !== false) {
                const cloudDeleted = await this.gdriveManager.cleanupOldBackups(config.backup.retention.gdrive);
                if (cloudDeleted > 0) {
                    console.log(`   ✅ Cleaned up ${cloudDeleted} old cloud backups`);
                }
            }

        } catch (error) {
            console.warn('⚠️  Cleanup warning:', error.message);
        }
    }

    showResults(backup, uploadedFile) {
        const duration = this.getDuration();
        
        console.log('\n📊 Backup Summary');
        console.log('==================');
        console.log(`📅 Date: ${new Date().toLocaleString('th-TH')}`);
        console.log(`⏱️  Duration: ${duration}`);
        console.log(`📁 Local file: ${backup.name}`);
        console.log(`📦 Size: ${this.mongoManager.formatBytes(backup.size)}`);
        console.log(`📋 Collections: ${backup.collections.length > 0 ? backup.collections.join(', ') : 'ALL'}`);
        console.log(`🔗 Google Drive ID: ${uploadedFile.id}`);
        console.log(`☁️  Google Drive name: ${uploadedFile.name}`);
        
        if (uploadedFile.size) {
            console.log(`☁️  Cloud size: ${this.gdriveManager.formatBytes(parseInt(uploadedFile.size))}`);
        }

        // Calculate upload speed
        if (uploadedFile.size && this.startTime) {
            const uploadDurationSec = (Date.now() - this.startTime) / 1000;
            const speedMbps = ((parseInt(uploadedFile.size) * 8) / (1024 * 1024)) / uploadDurationSec;
            console.log(`🚀 Average speed: ${speedMbps.toFixed(2)} Mbps`);
        }
    }

    getDuration() {
        if (!this.startTime) return 'Unknown';
        const durationMs = Date.now() - this.startTime;
        const minutes = Math.floor(durationMs / 60000);
        const seconds = ((durationMs % 60000) / 1000).toFixed(1);
        return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
    }

    async listGoogleDriveBackups() {
        try {
            console.log('☁️  Connecting to Google Drive...');
            await this.gdriveManager.authenticate();
            await this.gdriveManager.ensureFolder(config.googleDrive.folderName);
            
            const files = await this.gdriveManager.listFiles(this.gdriveManager.folderId);
            
            console.log('\n☁️  Google Drive Backup Files');
            console.log('================================');
            
            if (files.length === 0) {
                console.log('ไม่พบไฟล์ backup ใน Google Drive');
                return [];
            }

            console.log(`พบ ${files.length} ไฟล์ backup:\n`);

            files.forEach((file, index) => {
                console.log(`${index + 1}. ${file.name}`);
                console.log(`   📅 Created: ${new Date(file.createdTime).toLocaleString('th-TH')}`);
                if (file.size) {
                    console.log(`   📦 Size: ${this.gdriveManager.formatBytes(parseInt(file.size))}`);
                }
                console.log(`   🔗 ID: ${file.id}`);
                console.log('   ---');
            });

            // Show total size
            const totalSize = files.reduce((sum, file) => sum + (parseInt(file.size) || 0), 0);
            console.log(`\n📊 Total backup size: ${this.gdriveManager.formatBytes(totalSize)}`);

            return files;
        } catch (error) {
            console.error('❌ Failed to list Google Drive backups:', error.message);
            throw error;
        }
    }

    async quickBackup(collectionName) {
        console.log(`🏃‍♂️ Quick backup for collection: ${collectionName}`);
        return await this.run({ 
            collections: [collectionName],
            cleanup: false 
        });
    }
}

// Command line usage
async function main() {
    const backup = new BackupToGoogleDrive();
    const args = process.argv.slice(2);

    try {
        if (args.includes('--list')) {
            await backup.listGoogleDriveBackups();
        } else if (args.includes('--users-only')) {
            await backup.quickBackup('users');
        } else if (args.includes('--important-only')) {
            await backup.run({ collections: config.backup.collections.important });
        } else if (args.includes('--no-cleanup')) {
            await backup.run({ cleanup: false });
        } else if (args.includes('--help')) {
            console.log(`
🚀 MGLotto Backup to Google Drive

Usage: node backup-to-gdrive.js [options]

Options:
  --list              List existing backups in Google Drive
  --users-only        Backup only users collection
  --important-only    Backup only important collections
  --no-cleanup        Skip cleanup of old backups
  --help              Show this help message

Examples:
  node backup-to-gdrive.js                    # Full backup with cleanup
  node backup-to-gdrive.js --users-only       # Quick users backup
  node backup-to-gdrive.js --list             # List existing backups
            `);
        } else {
            // Full backup with cleanup
            await backup.run();
        }
    } catch (error) {
        console.error('Process failed:', error.message);
        process.exit(1);
    }
}

// Export for use in other scripts
module.exports = BackupToGoogleDrive;

// Run if called directly
if (require.main === module) {
    main();
}