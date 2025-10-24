const mongoose = require('mongoose');
const betController = require('./controllers/betController');

// ฟังก์ชันเชื่อมต่อฐานข้อมูล
const connectDB = async () => {
    try {
        const nows = new Date();
        await mongoose.connect(
            "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            { 'dbName': 'mglotto' }
        );
        console.log("MongoDB connected!-->" + nows);
    } catch (err) {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    }
};

// ฟังก์ชันทดสอบ
const testBetController = async () => {
    try {
        console.log("=== ทดสอบ betController ที่ปรับปรุงแล้ว ===");

        // ข้อมูลจำลองจาก frontend
        const mockRequest = {
            body: {
                userId: "67cfe76be641bd63d08b6a7e", // ใช้ userId ที่มีอยู่จริง
                lotteryId: "679c438b092ce867fdf2ae28", // ใช้ lotteryId ที่มีอยู่จริง
                lotteryName: "หวยทดสอบ",
                drawDate: "2025-01-05", // วันที่ปัจจุบัน
                items: [
                    {
                        type: "2บน",
                        number: "25",
                        amount: 100,
                        category: "2up",
                        label: "2บน 25",
                        potentialWinning: 9500,
                        rate: 95
                    },
                    {
                        type: "2ล่าง",
                        number: "78",
                        amount: 50,
                        category: "2down",
                        label: "2ล่าง 78",
                        potentialWinning: 4750,
                        rate: 95
                    }
                ],
                totalAmount: 150,
                potentialWinnings: 14250
            }
        };

        const mockResponse = {
            json: (data) => {
                console.log("✅ Response:", JSON.stringify(data, null, 2));
                return data;
            },
            status: (code) => {
                console.log(`📊 Status Code: ${code}`);
                return mockResponse;
            }
        };

        console.log("🚀 ทดสอบการสร้างการแทงใหม่...");
        console.log("📋 ข้อมูลที่ส่ง:", JSON.stringify(mockRequest.body, null, 2));

        // ทดสอบ createBet
        await betController.createBet(mockRequest, mockResponse);

        console.log("✅ ทดสอบเสร็จสิ้น");

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาดในการทดสอบ:", error);
    }
};

// ฟังก์ชันหลัก
const main = async () => {
    await connectDB();
    await testBetController();

    // ปิดการเชื่อมต่อ
    await mongoose.connection.close();
    console.log("\nปิดการเชื่อมต่อฐานข้อมูลแล้ว");
};

// รันสคริปต์
main().catch(console.error); 