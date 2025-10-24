const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');

// Database connection
async function connectDB() {
    try {
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { dbName: 'mglotto' }
        );
        console.log('✅ Connected to database successfully');
    } catch (error) {
        console.error('❌ Database connection error:', error);
        process.exit(1);
    }
}

async function updateAllUsersPayRates() {
    try {
        await connectDB();

        const targetUserId = '67cbd57588a5c1e1a8394f92';
        console.log(`🔍 Looking for user with _id: ${targetUserId}`);

        // Get the database collection
        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');

        // Step 2: ค้นหา user ที่เป็น template
        const templateUser = await usersCollection.findOne({
            _id: new ObjectId(targetUserId)
        });

        if (!templateUser) {
            console.log(`❌ User with _id: ${targetUserId} not found`);
            return;
        }

        console.log('✅ Found template user');

        // Step 3: จดจำข้อมูล payRates
        const templatePayRates = templateUser.payRates || [];
        console.log(`📋 Template user has ${templatePayRates.length} payRates`);
        console.log('📄 Template payRates structure:');
        console.log(JSON.stringify(templatePayRates, null, 2));

        // Step 4: ค้นหา users ทั้งหมด ยกเว้น template user
        const allOtherUsers = await usersCollection.find({
            _id: { $ne: new ObjectId(targetUserId) }
        }).toArray();

        console.log(`\n👥 Found ${allOtherUsers.length} other users to update`);

        if (allOtherUsers.length === 0) {
            console.log('ℹ️  No other users to update');
            return;
        }

        // แสดงตัวอย่าง users ที่จะอัพเดท (แค่ 5 ตัวแรก)
        console.log('\n📝 Sample users that will be updated:');
        allOtherUsers.slice(0, 5).forEach((user, index) => {
            console.log(`   ${index + 1}. ${user._id} (${user.username || user.name || 'No name'})`);
        });
        if (allOtherUsers.length > 5) {
            console.log(`   ... and ${allOtherUsers.length - 5} more users`);
        }

        // ถามยืนยันก่อนอัพเดท
        console.log('\n⚠️  WARNING: This will update payRates for ALL other users!');
        console.log('💡 Press Ctrl+C to cancel, or wait 5 seconds to continue...');

        // รอ 5 วินาที
        await new Promise(resolve => setTimeout(resolve, 5000));

        console.log('\n🚀 Starting update process...');

        // Step 4: อัพเดท payRates ของ users อื่นๆ ทั้งหมด
        const updateResult = await usersCollection.updateMany(
            { _id: { $ne: new ObjectId(targetUserId) } },
            {
                $set: {
                    payRates: templatePayRates,
                    updatedAt: new Date()
                }
            }
        );

        console.log('\n✅ Update completed!');
        console.log(`📊 Update results:`);
        console.log(`   - Matched: ${updateResult.matchedCount} users`);
        console.log(`   - Modified: ${updateResult.modifiedCount} users`);
        console.log(`   - Acknowledged: ${updateResult.acknowledged}`);

        // ตรวจสอบผลลัพธ์โดยการสุ่มเช็ค
        console.log('\n🔍 Verification - checking a random user...');
        const randomUser = await usersCollection.findOne({
            _id: { $ne: new ObjectId(targetUserId) }
        });

        if (randomUser) {
            const userPayRatesCount = randomUser.payRates ? randomUser.payRates.length : 0;
            console.log(`✓ Random user ${randomUser._id} now has ${userPayRatesCount} payRates`);
            console.log(`✓ Expected: ${templatePayRates.length}, Actual: ${userPayRatesCount}`);

            if (userPayRatesCount === templatePayRates.length) {
                console.log('🎉 Verification successful! PayRates updated correctly.');
            } else {
                console.log('⚠️  Verification warning: PayRates count mismatch.');
            }
        }

    } catch (error) {
        console.error('❌ Error during update process:', error);
    } finally {
        console.log('\n🔌 Closing database connection...');
        await mongoose.connection.close();
        console.log('✅ Database connection closed');
    }
}

// เรียกใช้ function
console.log('🚀 Starting PayRates Update Script');
console.log('📅 Started at:', new Date().toISOString());
console.log('='.repeat(50));

updateAllUsersPayRates(); 