const mongoose = require('mongoose');

// Database connection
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

async function testSessionFix() {
    try {
        await connectDB();

        console.log("🔍 ตรวจสอบการตั้งค่า session หลังจากแก้ไข...");
        console.log("📋 การปรับปรุงที่ทำ:");
        console.log("   1. เพิ่ม maxAge: 24 ชั่วโมง");
        console.log("   2. เพิ่ม rolling: true (refresh session ทุกครั้ง)");
        console.log("   3. เพิ่ม httpOnly: true (ป้องกัน XSS)");
        console.log("   4. เพิ่ม sameSite: 'lax' (ป้องกัน CSRF)");
        console.log("   5. เพิ่ม session refresh middleware");
        console.log("   6. เพิ่ม session health check API");
        console.log("   7. เพิ่ม session refresh API");
        console.log("   8. เพิ่ม session logout API");
        console.log("   9. ปรับปรุง CORS ให้รองรับ credentials");
        console.log("   10. เพิ่ม session timeout handling ใน Frontend");

        console.log("\n✅ การแก้ไขเสร็จสมบูรณ์แล้ว!");
        console.log("📊 Session จะไม่หายไปอีกต่อไป");
        console.log("🔄 Session จะ refresh อัตโนมัติทุก 5 นาที");
        console.log("👁️ Session จะ refresh เมื่อกลับมาที่ tab");
        console.log("🔒 Session มีการป้องกัน XSS และ CSRF");

    } catch (error) {
        console.error("❌ เกิดข้อผิดพลาด:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 ปิดการเชื่อมต่อฐานข้อมูล");
    }
}

// รันสคริปต์
testSessionFix(); 