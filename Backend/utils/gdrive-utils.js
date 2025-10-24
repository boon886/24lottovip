const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

class GoogleDriveManager {
    constructor(keyFilePath, scopes) {
        this.keyFilePath = keyFilePath;
        this.scopes = scopes;
        this.drive = null;
        this.folderId = null;
    }

    async authenticate() {
        try {
            console.log('🔐 Authenticating with Google Drive...');
            
            if (!fs.existsSync(this.keyFilePath)) {
                throw new Error(`Google API key file not found: ${this.keyFilePath}`);
            }

            const keyFile = JSON.parse(fs.readFileSync(this.keyFilePath));
            const auth = new google.auth.GoogleAuth({
                credentials: keyFile,
                scopes: this.scopes,
            });

            const authClient = await auth.getClient();
            this.drive = google.drive({ version: 'v3', auth: authClient });
            
            // Test connection
            await this.drive.about.get({ fields: 'user' });
            
            console.log('✅ Google Drive authentication successful');
            return true;
        } catch (error) {
            console.error('❌ Google Drive authentication failed:', error.message);
            throw error;
        }
    }

    async createFolder(folderName, parentId = null) {
        try {
            console.log(`📁 Creating folder: ${folderName}...`);
            
            const folderMetadata = {
                name: folderName,
                mimeType: 'application/vnd.google-apps.folder',
                parents: parentId ? [parentId] : undefined
            };

            const folder = await this.drive.files.create({
                resource: folderMetadata,
                fields: 'id, name'
            });

            console.log(`✅ Created folder: ${folderName} (ID: ${folder.data.id})`);
            return folder.data.id;
        } catch (error) {
            console.error('❌ Error creating folder:', error.message);
            throw error;
        }
    }

    async findFolder(folderName, parentId = null) {
        try {
            let query = `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
            if (parentId) {
                query += ` and '${parentId}' in parents`;
            }

            const response = await this.drive.files.list({
                q: query,
                fields: 'files(id, name)',
                pageSize: 10
            });

            if (response.data.files && response.data.files.length > 0) {
                console.log(`📁 Found existing folder: ${folderName}`);
                return response.data.files[0].id;
            }

            return null;
        } catch (error) {
            console.error('❌ Error finding folder:', error.message);
            throw error;
        }
    }

    async ensureFolder(folderName, parentId = null) {
        console.log(`🔍 Ensuring folder exists: ${folderName}`);
        
        let folderId = await this.findFolder(folderName, parentId);
        
        if (!folderId) {
            folderId = await this.createFolder(folderName, parentId);
        }
        
        this.folderId = folderId;
        console.log(`📂 Using folder ID: ${folderId}`);
        return folderId;
    }

    async uploadFile(filePath, fileName = null, folderId = null) {
        try {
            if (!fileName) {
                fileName = path.basename(filePath);
            }

            if (!fs.existsSync(filePath)) {
                throw new Error(`File not found: ${filePath}`);
            }

            const fileStats = fs.statSync(filePath);
            console.log(`⬆️  Uploading ${fileName} (${this.formatBytes(fileStats.size)}) to Google Drive...`);

            const fileMetadata = {
                name: fileName,
                parents: folderId ? [folderId] : (this.folderId ? [this.folderId] : undefined)
            };

            const media = {
                mimeType: 'application/octet-stream',
                body: fs.createReadStream(filePath)
            };

            const startTime = Date.now();
            
            const file = await this.drive.files.create({
                resource: fileMetadata,
                media: media,
                fields: 'id, name, size, createdTime'
            });

            const uploadTime = ((Date.now() - startTime) / 1000).toFixed(2);
            const fileSize = file.data.size ? this.formatBytes(parseInt(file.data.size)) : 'Unknown';
            
            console.log(`✅ Upload successful: ${fileName}`);
            console.log(`   📦 Size: ${fileSize}`);
            console.log(`   ⏱️  Time: ${uploadTime}s`);
            console.log(`   🔗 File ID: ${file.data.id}`);

            return file.data;
        } catch (error) {
            console.error('❌ Upload failed:', error.message);
            throw error;
        }
    }

    async listFiles(folderId = null, maxResults = 100) {
        try {
            console.log('📋 Listing files from Google Drive...');
            
            let query = 'trashed=false';
            
            if (folderId) {
                query += ` and '${folderId}' in parents`;
            }

            const response = await this.drive.files.list({
                q: query,
                orderBy: 'createdTime desc',
                fields: 'files(id, name, size, createdTime, mimeType)',
                pageSize: maxResults
            });

            console.log(`📄 Found ${response.data.files.length} files`);
            return response.data.files;
        } catch (error) {
            console.error('❌ Error listing files:', error.message);
            throw error;
        }
    }

    async deleteFile(fileId, fileName = null) {
        try {
            await this.drive.files.delete({ fileId: fileId });
            console.log(`🗑️  Deleted file: ${fileName || fileId}`);
            return true;
        } catch (error) {
            console.error(`❌ Error deleting file ${fileName || fileId}:`, error.message);
            throw error;
        }
    }

    async cleanupOldBackups(maxFiles = 30) {
        try {
            if (!this.folderId) {
                console.log('⚠️  No folder ID set for cleanup');
                return 0;
            }

            console.log(`🧹 Starting cleanup (keeping ${maxFiles} files)...`);
            const files = await this.listFiles(this.folderId);
            
            if (files.length <= maxFiles) {
                console.log(`📁 Current backup count: ${files.length} (within limit of ${maxFiles})`);
                return 0;
            }

            const filesToDelete = files.slice(maxFiles);
            console.log(`🗑️  Deleting ${filesToDelete.length} old backup files...`);

            let deletedCount = 0;
            for (const file of filesToDelete) {
                try {
                    await this.deleteFile(file.id, file.name);
                    deletedCount++;
                } catch (error) {
                    console.error(`   ❌ Failed to delete ${file.name}: ${error.message}`);
                }
            }

            console.log(`✅ Cleanup completed. Deleted ${deletedCount} files, kept ${maxFiles} most recent backups.`);
            return deletedCount;
        } catch (error) {
            console.error('❌ Cleanup failed:', error.message);
            throw error;
        }
    }

    async getStorageInfo() {
        try {
            const response = await this.drive.about.get({
                fields: 'storageQuota'
            });

            const quota = response.data.storageQuota;
            if (quota) {
                const used = parseInt(quota.usage || 0);
                const limit = parseInt(quota.limit || 0);
                const available = limit - used;

                return {
                    used: this.formatBytes(used),
                    limit: this.formatBytes(limit),
                    available: this.formatBytes(available),
                    usedBytes: used,
                    limitBytes: limit,
                    availableBytes: available
                };
            }

            return null;
        } catch (error) {
            console.error('❌ Error getting storage info:', error.message);
            return null;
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

module.exports = GoogleDriveManager;