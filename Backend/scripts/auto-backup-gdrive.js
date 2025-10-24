const BackupToGoogleDrive = require('./backup-to-gdrive');
const cron = require('node-cron');
const config = require('../config/gdrive-config');

class AutoBackupScheduler {
    constructor() {
        this.backup = new BackupToGoogleDrive();
        this.isRunning = false;
        this.jobs = [];
        this.statistics = {
            totalBackups: 0,
            successfulBackups: 0,
            failedBackups: 0,
            lastBackup: null,
            lastError: null
        };
    }

    async runBackup(type = 'scheduled') {
        if (this.isRunning) {
            console.log('⚠️  Backup is already running, skipping...');
            return { success: false, reason: 'Already running' };
        }

        this.isRunning = true;
        this.statistics.totalBackups++;
        
        try {
            console.log(`\n🕐 ${type} backup started at ${new Date().toLocaleString('th-TH')}`);
            console.log('================================================');
            
            const result = await this.backup.run();
            
            if (result.success) {
                this.statistics.successfulBackups++;
                this.statistics.lastBackup = new Date();
                console.log(`✅ ${type} backup completed successfully`);
            } else {
                this.statistics.failedBackups++;
                this.statistics.lastError = result.error;
                console.error(`❌ ${type} backup failed: ${result.error}`);
            }

            return result;
            
        } catch (error) {
            this.statistics.failedBackups++;
            this.statistics.lastError = error.message;
            console.error(`❌ ${type} backup failed:`, error.message);
            return { success: false, error: error.message };
        } finally {
            this.isRunning = false;
        }
    }

    async runQuickBackup(collections = ['users']) {
        if (this.isRunning) {
            console.log('⚠️  Backup is already running, skipping quick backup...');
            return { success: false, reason: 'Already running' };
        }

        this.isRunning = true;
        
        try {
            console.log(`\n⚡ Quick backup started for collections: ${collections.join(', ')}`);
            
            const result = await this.backup.run({ 
                collections: collections,
                cleanup: false  // Don't cleanup on quick backups
            });
            
            return result;
            
        } catch (error) {
            console.error('❌ Quick backup failed:', error.message);
            return { success: false, error: error.message };
        } finally {
            this.isRunning = false;
        }
    }

    startScheduler() {
        console.log('⏰ Starting backup scheduler...');
        console.log('===============================');
        
        // Daily backup at 02:00 Bangkok time
        const dailyJob = cron.schedule('0 2 * * *', () => {
            console.log('🔔 Daily backup triggered');
            this.runBackup('daily');
        }, {
            scheduled: false,
            timezone: "Asia/Bangkok"
        });

        // Quick backup every 6 hours (users collection only)
        const quickJob = cron.schedule('0 */6 * * *', () => {
            console.log('🔔 Quick backup triggered');
            this.runQuickBackup(['users']);
        }, {
            scheduled: false,
            timezone: "Asia/Bangkok"
        });

        // Weekly full backup on Sunday at 01:00
        const weeklyJob = cron.schedule('0 1 * * 0', () => {
            console.log('🔔 Weekly full backup triggered');
            this.runBackup('weekly');
        }, {
            scheduled: false,
            timezone: "Asia/Bangkok"
        });

        // Start all jobs
        dailyJob.start();
        quickJob.start();
        weeklyJob.start();

        this.jobs = [
            { name: 'daily', job: dailyJob, schedule: '02:00 daily' },
            { name: 'quick', job: quickJob, schedule: 'every 6 hours' },
            { name: 'weekly', job: weeklyJob, schedule: 'Sunday 01:00' }
        ];

        console.log('✅ Backup scheduler started successfully');
        console.log('📅 Schedules:');
        console.log('   - Daily full backup: 02:00 Bangkok time');
        console.log('   - Quick backup (users): Every 6 hours');
        console.log('   - Weekly full backup: Sunday 01:00 Bangkok time');
        console.log('');
        
        this.showStatus();
    }

    stopScheduler() {
        console.log('🛑 Stopping backup scheduler...');
        
        this.jobs.forEach(({ name, job }) => {
            job.destroy();
            console.log(`   ✅ Stopped ${name} job`);
        });
        
        this.jobs = [];
        console.log('✅ Backup scheduler stopped');
    }

    showStatus() {
        console.log('📊 Scheduler Status');
        console.log('==================');
        console.log(`🔄 Running jobs: ${this.jobs.length}`);
        console.log(`📈 Total backups: ${this.statistics.totalBackups}`);
        console.log(`✅ Successful: ${this.statistics.successfulBackups}`);
        console.log(`❌ Failed: ${this.statistics.failedBackups}`);
        
        if (this.statistics.lastBackup) {
            console.log(`🕐 Last backup: ${this.statistics.lastBackup.toLocaleString('th-TH')}`);
        }
        
        if (this.statistics.lastError) {
            console.log(`⚠️  Last error: ${this.statistics.lastError}`);
        }
        
        console.log(`🏃‍♂️ Currently running: ${this.isRunning ? 'Yes' : 'No'}`);
        console.log('');
    }

    async testBackup() {
        console.log('🧪 Running test backup...');
        return await this.runBackup('test');
    }

    async forceBackup() {
        console.log('💪 Running forced backup...');
        this.isRunning = false; // Force reset if stuck
        return await this.runBackup('manual');
    }

    getStatistics() {
        return {
            ...this.statistics,
            uptime: process.uptime(),
            isRunning: this.isRunning,
            activeJobs: this.jobs.length
        };
    }
}

// Interactive CLI
async function runCLI() {
    const scheduler = new AutoBackupScheduler();
    
    console.log('🚀 MGLotto Auto Backup System');
    console.log('=============================');
    console.log('Commands:');
    console.log('  start    - Start the scheduler');
    console.log('  stop     - Stop the scheduler');
    console.log('  status   - Show current status');
    console.log('  test     - Run a test backup');
    console.log('  force    - Force run backup now');
    console.log('  stats    - Show statistics');
    console.log('  quit     - Exit the program');
    console.log('');

    const readline = require('readline');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    const askCommand = () => {
        rl.question('Enter command: ', async (command) => {
            switch (command.toLowerCase().trim()) {
                case 'start':
                    scheduler.startScheduler();
                    break;
                    
                case 'stop':
                    scheduler.stopScheduler();
                    break;
                    
                case 'status':
                    scheduler.showStatus();
                    break;
                    
                case 'test':
                    await scheduler.testBackup();
                    break;
                    
                case 'force':
                    await scheduler.forceBackup();
                    break;
                    
                case 'stats':
                    console.log(JSON.stringify(scheduler.getStatistics(), null, 2));
                    break;
                    
                case 'quit':
                case 'exit':
                    scheduler.stopScheduler();
                    rl.close();
                    return;
                    
                default:
                    console.log('❌ Unknown command. Type "quit" to exit.');
            }
            
            askCommand();
        });
    };

    askCommand();
}

// Command line handling
if (require.main === module) {
    const args = process.argv.slice(2);
    const scheduler = new AutoBackupScheduler();
    
    if (args.includes('--cli') || args.includes('--interactive')) {
        runCLI();
    } else if (args.includes('--daemon')) {
        // Run as daemon
        scheduler.startScheduler();
        
        // Keep the process alive
        process.on('SIGINT', () => {
            console.log('\n🛑 Received SIGINT, stopping scheduler...');
            scheduler.stopScheduler();
            process.exit(0);
        });
        
        process.on('SIGTERM', () => {
            console.log('\n🛑 Received SIGTERM, stopping scheduler...');
            scheduler.stopScheduler();
            process.exit(0);
        });
        
        console.log('Press Ctrl+C to stop the scheduler');
        
        // Show status every hour
        setInterval(() => {
            scheduler.showStatus();
        }, 3600000); // 1 hour
        
    } else if (args.includes('--test')) {
        scheduler.testBackup().then(() => process.exit(0));
    } else if (args.includes('--force')) {
        scheduler.forceBackup().then(() => process.exit(0));
    } else {
        console.log(`
🚀 MGLotto Auto Backup Scheduler

Usage: node auto-backup-gdrive.js [options]

Options:
  --daemon       Run as background daemon
  --cli          Run interactive CLI mode
  --test         Run a test backup and exit
  --force        Force run backup now and exit
  --help         Show this help message

Examples:
  node auto-backup-gdrive.js --daemon     # Run as daemon
  node auto-backup-gdrive.js --cli        # Interactive mode
  node auto-backup-gdrive.js --test       # Test backup
        `);
    }
}

module.exports = AutoBackupScheduler;