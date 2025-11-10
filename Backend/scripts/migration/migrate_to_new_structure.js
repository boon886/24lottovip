// Use absolute path for proper module resolution
const path = require('path');
const scriptDir = __dirname;
const backendDir = path.resolve(scriptDir, '../..');

// Load environment variables from Backend directory
require('dotenv').config({ path: path.join(backendDir, '.env') });

const mongoose = require('mongoose');

// Old model - use absolute path
const LotteryBillSummary = require(path.join(backendDir, 'models', 'LotteryBillSummary'));

// New models - use absolute path
const LotteryBill = require(path.join(backendDir, 'models', 'LotteryBill'));
const LotteryBillDetail = require(path.join(backendDir, 'models', 'LotteryBillDetail'));
const LotteryBillKeep = require(path.join(backendDir, 'models', 'LotteryBillKeep'));
const LotteryBillSummaryNew = require(path.join(backendDir, 'models', 'LotteryBillSummaryNew'));

/**
 * Migration Script: Migrate จาก LotteryBillSummary เก่าไปยัง 4 collections ใหม่
 * 
 * ขั้นตอนการ migrate:
 * 1. อ่านข้อมูลจาก LotteryBillSummary เก่า
 * 2. แยกข้อมูลออกเป็น:
 *    - LotteryBill (lotto_bills)
 *    - LotteryBillDetail (lotto_billdetails)
 *    - LotteryBillKeep (lotto_billkeeps)
 *    - LotteryBillSummaryNew (lotto_billsumaries) - สำหรับ backward compatibility
 * 
 * วิธีใช้:
 * 1. Backup database ก่อน
 * 2. รัน script: node scripts/migration/migrate_to_new_structure.js
 * 3. ตรวจสอบผลลัพธ์
 * 4. ถ้าถูกต้อง ให้ลบ collection เก่า (ถ้าต้องการ)
 */

async function migrateToNewStructure() {
    try {
        // Connect to MongoDB
        // Try multiple environment variable names
        let mongoUri = process.env.MONGO_URL ||
            process.env.MONGODB_URI ||
            process.env.MONGO_URI;

        // If no URI found, try to build from individual components
        if (!mongoUri) {
            const host = process.env.MONGO_HOST || 'localhost';
            const port = process.env.MONGO_PORT || '27017';
            const database = process.env.MONGO_DATABASE || 'mglotto';
            const username = process.env.MONGO_USERNAME;
            const password = process.env.MONGO_PASSWORD;
            const authSource = process.env.MONGO_AUTH_DB || 'admin';

            if (username && password) {
                mongoUri = `mongodb://${username}:${password}@${host}:${port}/${database}?authSource=${authSource}`;
            } else {
                mongoUri = `mongodb://${host}:${port}/${database}`;
            }
        }

        console.log('🔌 Connecting to MongoDB...');
        console.log('📍 Backend directory:', backendDir);
        console.log('📍 Script directory:', scriptDir);
        console.log('🔗 MongoDB URI:', mongoUri.replace(/\/\/.*@/, '//***:***@')); // Hide credentials

        const options = {
            authSource: process.env.MONGO_AUTH_DB || 'admin',
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000,
            family: 4 // Force IPv4
        };

        await mongoose.connect(mongoUri, options);
        console.log('✅ Connected to MongoDB');
        console.log('📊 Database name:', mongoose.connection.db.databaseName);

        // Get all summaries from old collection
        const oldSummaries = await LotteryBillSummary.find({});
        console.log(`📊 Found ${oldSummaries.length} summaries to migrate\n`);

        let successCount = 0;
        let errorCount = 0;
        let totalBills = 0;
        let totalDetails = 0;
        let totalKeeps = 0;

        for (const oldSummary of oldSummaries) {
            try {
                console.log(`\n🔄 Migrating summary: ${oldSummary._id}`);
                console.log(`   Period: ${oldSummary.lottoPeriodId}`);
                console.log(`   Lotto: ${oldSummary.lottoId}`);
                console.log(`   Bills: ${oldSummary.lottobills?.length || 0}`);

                // 1. Create new summary (for backward compatibility)
                const newSummary = new LotteryBillSummaryNew({
                    _id: oldSummary._id, // Keep same _id
                    lottoPeriodId: oldSummary.lottoPeriodId,
                    lottoId: oldSummary.lottoId,
                    name: oldSummary.name || { th: '', en: '' },
                    status: oldSummary.status || 'open',
                    lottobills: []
                });

                // 2. Process each bill
                if (oldSummary.lottobills && oldSummary.lottobills.length > 0) {
                    for (const oldBill of oldSummary.lottobills) {
                        // 2.1 Create LotteryBill
                        const newBill = new LotteryBill({
                            _id: oldBill.lottoBillId || new mongoose.Types.ObjectId(),
                            lottoId: oldSummary.lottoId,
                            lottoPeriodId: oldSummary.lottoPeriodId,
                            userId: oldBill.buyer,
                            lottoname: oldBill.lottoname || [],
                            betTotal: oldBill.betTotal || 0,
                            betResult: oldBill.betResult || 0,
                            betDiscount: oldBill.betDiscount || 0,
                            betRefund: oldBill.betRefund || 0,
                            status: oldBill.status || 'open',
                            createdAt: oldBill.createdAt || new Date(),
                            note: oldBill.note || ''
                        });

                        // Check if bill already exists
                        const existingBill = await LotteryBill.findById(newBill._id);
                        if (!existingBill) {
                            await newBill.save();
                            totalBills++;
                            console.log(`  ✅ Created bill: ${newBill._id}`);
                        } else {
                            console.log(`  ⚠️  Bill already exists: ${newBill._id}, skipping...`);
                        }

                        // 2.2 Process each detail
                        if (oldBill.detail && oldBill.detail.length > 0) {
                            const newSummaryDetails = [];

                            for (const oldDetail of oldBill.detail) {
                                // Create LotteryBillDetail
                                const newDetail = new LotteryBillDetail({
                                    lottoBillId: newBill._id,
                                    lottoId: oldSummary.lottoId,
                                    lottoPeriodId: oldSummary.lottoPeriodId,
                                    typeofbet: oldDetail.typeofbet || '',
                                    betnumber: oldDetail.betnumber || '',
                                    price: oldDetail.price || 0,
                                    payRate: oldDetail.payRate || 0,
                                    discount: oldDetail.discount || 0,
                                    result: oldDetail.result || 0,
                                    refund: oldDetail.refund || 0,
                                    remark: oldDetail.remark || ''
                                });

                                await newDetail.save();
                                totalDetails++;
                                console.log(`    ✅ Created detail: ${newDetail._id}`);

                                // 2.3 Process each keep
                                if (oldDetail.keep && oldDetail.keep.length > 0) {
                                    const newSummaryKeeps = [];

                                    for (const oldKeep of oldDetail.keep) {
                                        // Create LotteryBillKeep
                                        const newKeep = new LotteryBillKeep({
                                            lottoBillDetailId: newDetail._id,
                                            lottoBillId: newBill._id,
                                            lottoPeriodId: oldSummary.lottoPeriodId,
                                            lottoId: oldSummary.lottoId,
                                            userId: oldKeep.userId,
                                            betnumber: oldDetail.betnumber || '',
                                            bet_keep: oldKeep.bet_keep || 0,
                                            bet_discount: oldKeep.bet_discount || 0,
                                            bet_refund: oldKeep.bet_refund || 0,
                                            bet_receive: oldKeep.bet_receive || 0,
                                            order: oldKeep.order || 0
                                        });

                                        await newKeep.save();
                                        totalKeeps++;
                                        console.log(`      ✅ Created keep: ${newKeep._id} (user: ${oldKeep.userId}, order: ${oldKeep.order})`);

                                        // Add to summary keep array
                                        newSummaryKeeps.push({
                                            userId: oldKeep.userId,
                                            bet_keep: oldKeep.bet_keep || 0,
                                            bet_discount: oldKeep.bet_discount || 0,
                                            bet_refund: oldKeep.bet_refund || 0,
                                            bet_receive: oldKeep.bet_receive || 0,
                                            payRate: oldKeep.payRate || 0,
                                            order: oldKeep.order || 0
                                        });
                                    }

                                    // Add to summary detail array
                                    newSummaryDetails.push({
                                        typeofbet: oldDetail.typeofbet || '',
                                        betnumber: oldDetail.betnumber || '',
                                        price: oldDetail.price || 0,
                                        payRate: oldDetail.payRate || 0,
                                        discount: oldDetail.discount || 0,
                                        result: oldDetail.result || 0,
                                        refund: oldDetail.refund || 0,
                                        remark: oldDetail.remark || '',
                                        keep: newSummaryKeeps
                                    });
                                } else {
                                    // Detail without keeps
                                    newSummaryDetails.push({
                                        typeofbet: oldDetail.typeofbet || '',
                                        betnumber: oldDetail.betnumber || '',
                                        price: oldDetail.price || 0,
                                        payRate: oldDetail.payRate || 0,
                                        discount: oldDetail.discount || 0,
                                        result: oldDetail.result || 0,
                                        refund: oldDetail.refund || 0,
                                        remark: oldDetail.remark || '',
                                        keep: []
                                    });
                                }
                            }

                            // Add to summary bill array
                            newSummary.lottobills.push({
                                lottoBillId: newBill._id,
                                buyer: oldBill.buyer,
                                betTotal: oldBill.betTotal || 0,
                                betResult: oldBill.betResult || 0,
                                betDiscount: oldBill.betDiscount || 0,
                                betRefund: oldBill.betRefund || 0,
                                status: oldBill.status || 'open',
                                createdAt: oldBill.createdAt || new Date(),
                                note: oldBill.note || '',
                                detail: newSummaryDetails
                            });
                        } else {
                            // Bill without details
                            newSummary.lottobills.push({
                                lottoBillId: newBill._id,
                                buyer: oldBill.buyer,
                                betTotal: oldBill.betTotal || 0,
                                betResult: oldBill.betResult || 0,
                                betDiscount: oldBill.betDiscount || 0,
                                betRefund: oldBill.betRefund || 0,
                                status: oldBill.status || 'open',
                                createdAt: oldBill.createdAt || new Date(),
                                note: oldBill.note || '',
                                detail: []
                            });
                        }
                    }
                }

                // Save new summary
                await newSummary.save();
                console.log(`  ✅ Created summary: ${newSummary._id}`);

                successCount++;
                console.log(`✅ Successfully migrated summary: ${oldSummary._id}`);

            } catch (error) {
                errorCount++;
                console.error(`❌ Error migrating summary ${oldSummary._id}:`, error.message);
                console.error(error.stack);
            }
        }

        console.log(`\n📊 Migration Summary:`);
        console.log(`  ✅ Success: ${successCount}`);
        console.log(`  ❌ Errors: ${errorCount}`);
        console.log(`  📝 Total Summaries: ${oldSummaries.length}`);
        console.log(`  📦 Total Bills Created: ${totalBills}`);
        console.log(`  📋 Total Details Created: ${totalDetails}`);
        console.log(`  💰 Total Keeps Created: ${totalKeeps}`);

        // Verify migration
        console.log(`\n🔍 Verifying migration...`);
        const billCount = await LotteryBill.countDocuments();
        const detailCount = await LotteryBillDetail.countDocuments();
        const keepCount = await LotteryBillKeep.countDocuments();
        const summaryCount = await LotteryBillSummaryNew.countDocuments();

        console.log(`  Bills: ${billCount}`);
        console.log(`  Details: ${detailCount}`);
        console.log(`  Keeps: ${keepCount}`);
        console.log(`  Summaries: ${summaryCount}`);

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.name === 'MongooseServerSelectionError') {
            console.error('\n💡 Tips to fix connection error:');
            console.error('   1. Check if MongoDB server is running');
            console.error('   2. Check .env file has correct MONGO_URL or connection details');
            console.error('   3. Check firewall/network settings');
            console.error('   4. Verify MongoDB credentials are correct');
        }
        throw error;
    } finally {
        if (mongoose.connection.readyState === 1) {
            await mongoose.connection.close();
            console.log('✅ Database connection closed');
        }
    }
}

// Run migration
if (require.main === module) {
    migrateToNewStructure()
        .then(() => {
            console.log('\n✅ Migration completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ Migration failed:', error);
            process.exit(1);
        });
}

module.exports = { migrateToNewStructure };

