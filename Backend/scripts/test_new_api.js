const axios = require('axios');

// ฟังก์ชันทดสอบ API ใหม่
const testNewAPI = async () => {
    try {
        console.log('🧪 ทดสอบ API ใหม่สำหรับดึงข้อมูลผลหวยที่ปิดแล้ว');

        // ทดสอบ API สำหรับวันนี้
        console.log('\n1. ทดสอบ GET /api/lottery/periods/closed');
        const response1 = await axios.get('http://localhost:4001/api/lottery/periods/closed');
        console.log('✅ Status:', response1.status);
        console.log('📊 จำนวนผลลัพธ์:', response1.data.length);

        if (response1.data.length > 0) {
            console.log('📋 ตัวอย่างผลลัพธ์ที่ 1:');
            console.log('  _id:', response1.data[0]._id);
            console.log('  lottoId:', response1.data[0].lottoId);
            console.log('  name:', response1.data[0].name);
            console.log('  status:', response1.data[0].status);
            console.log('  result:', response1.data[0].result);
        }

        // ทดสอบ API สำหรับวันที่เฉพาะ
        console.log('\n2. ทดสอบ GET /api/lottery/periods/closed/date/2025-08-07');
        const response2 = await axios.get('http://localhost:4001/api/lottery/periods/closed/date/2025-08-07');
        console.log('✅ Status:', response2.status);
        console.log('📊 จำนวนผลลัพธ์:', response2.data.length);

        if (response2.data.length > 0) {
            console.log('📋 ตัวอย่างผลลัพธ์ที่ 1:');
            console.log('  _id:', response2.data[0]._id);
            console.log('  lottoId:', response2.data[0].lottoId);
            console.log('  name:', response2.data[0].name);
            console.log('  status:', response2.data[0].status);
            console.log('  result:', response2.data[0].result);
        }

        // ทดสอบ API เก่าเพื่อเปรียบเทียบ
        console.log('\n3. ทดสอบ GET /api/lottery/periods (API เก่า)');
        const response3 = await axios.get('http://localhost:4001/api/lottery/periods');
        console.log('✅ Status:', response3.status);
        console.log('📊 จำนวนผลลัพธ์:', response3.data.length);

        // กรองเฉพาะที่ปิดแล้ว
        const closedResults = response3.data.filter(item => item.status === 'closed');
        console.log('📊 จำนวนที่ปิดแล้ว:', closedResults.length);

        console.log('\n✅ การทดสอบเสร็จสิ้น!');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        if (error.response) {
            console.error('📡 HTTP Status:', error.response.status);
            console.error('📡 Response Data:', error.response.data);
        }
    }
};

// เรียกใช้ฟังก์ชันทดสอบ
testNewAPI(); 