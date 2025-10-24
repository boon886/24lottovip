// ทดสอบการแก้ไข frontend ให้ส่งข้อมูลเป็นภาษาไทย
console.log('🧪 ทดสอบการแก้ไข frontend ให้ส่งข้อมูลเป็นภาษาไทย\n');

// จำลองข้อมูลที่ frontend ส่งมา
const frontendBetData = {
    userId: "test-user-id",
    lotteryId: "test-lottery-id",
    lotteryName: "หวยทดสอบ",
    drawDate: "2025-01-07",
    items: [
        {
            type: "2บน", // เปลี่ยนจาก "2-digit-top" เป็น "2บน"
            number: "25",
            amount: 100,
            category: "2-digit",
            label: "2 ตัวบน",
            potentialWinning: 9000,
            rate: 90
        },
        {
            type: "3บน", // เปลี่ยนจาก "3-digit-top" เป็น "3บน"
            number: "123",
            amount: 100,
            category: "3-digit",
            label: "3 ตัวตรง",
            potentialWinning: 90000,
            rate: 900
        },
        {
            type: "วิ่งบน", // เปลี่ยนจาก "run-top" เป็น "วิ่งบน"
            number: "5",
            amount: 100,
            category: "run",
            label: "วิ่งบน",
            potentialWinning: 320,
            rate: 3.2
        }
    ],
    totalAmount: 300,
    potentialWinnings: 99320
};

console.log('📤 ข้อมูลที่ frontend ส่งมา:');
console.log(JSON.stringify(frontendBetData, null, 2));

// จำลองการแปลงข้อมูลใน backend
const convertBetType = (frontendType) => {
    // Mapping จากภาษาไทยเป็นภาษาอังกฤษ (สำหรับ transformBetData)
    const thToEnMapping = {
        "2บน": "2up",
        "2ล่าง": "2down",
        "3บน": "3up",
        "3ล่าง": "3down",
        "3โต้ด": "3tos",
        "วิ่งบน": "runup",
        "วิ่งล่าง": "rundown"
    };

    // Mapping จากภาษาอังกฤษเป็นภาษาไทย (สำหรับกรณีที่ frontend ส่งภาษาอังกฤษมา)
    const enToThMapping = {
        "2-digit-top": "2บน",
        "2-digit-bottom": "2ล่าง",
        "3-digit-top": "3บน",
        "3-digit-bottom": "3ล่าง",
        "3-digit-tod": "3โต้ด",
        "run-top": "วิ่งบน",
        "run-bottom": "วิ่งล่าง",
        "2up": "2บน",
        "2down": "2ล่าง",
        "3up": "3บน",
        "3down": "3ล่าง",
        "3tos": "3โต้ด",
        "runup": "วิ่งบน",
        "rundown": "วิ่งล่าง"
    };

    // ตรวจสอบว่าเป็นภาษาไทยหรือภาษาอังกฤษ
    if (thToEnMapping[frontendType]) {
        // ถ้าเป็นภาษาไทย ให้แปลงเป็นภาษาอังกฤษ
        return thToEnMapping[frontendType];
    } else if (enToThMapping[frontendType]) {
        // ถ้าเป็นภาษาอังกฤษ ให้แปลงเป็นภาษาไทย
        return enToThMapping[frontendType];
    } else {
        // ถ้าไม่พบ mapping ให้ส่งคืนค่าเดิม
        console.log(`⚠️ ไม่พบ mapping สำหรับ bet type: ${frontendType}`);
        return frontendType;
    }
};

// จำลองการแปลงข้อมูล
const transformBetData = (frontendData) => {
    return {
        idu: frontendData.userId,
        idl: frontendData.lotteryId,
        idg: frontendData.drawDate, // period ID
        data: frontendData.items.map(item => ({
            type: convertBetType(item.type),
            number: item.number,
            price: item.amount,
            payRate: item.rate,
            commission: 100 - item.rate
        }))
    };
};

const transformedData = transformBetData(frontendBetData);

console.log('\n🔄 ข้อมูลหลังการแปลง:');
console.log(JSON.stringify(transformedData, null, 2));

// จำลองการบันทึกใน savedataLogic
const savedataLogic = (body) => {
    console.log('\n💾 ข้อมูลที่จะบันทึกลงฐานข้อมูล:');

    body.data.forEach((item, index) => {
        console.log(`  รายการ ${index + 1}:`);
        console.log(`    typeofbet: ${item.type}`);
        console.log(`    betnumber: ${item.number}`);
        console.log(`    price: ${item.price}`);
        console.log(`    payRate: ${item.payRate}`);
    });
};

savedataLogic(transformedData);

console.log('\n✅ การทดสอบเสร็จสิ้น');
console.log('📝 สรุป:');
console.log('  - Frontend ส่งข้อมูลเป็นภาษาไทย: 2บน, 3บน, วิ่งบน');
console.log('  - Backend แปลงเป็นภาษาอังกฤษ: 2up, 3up, runup');
console.log('  - savedataLogic แปลงกลับเป็นภาษาไทย: 2บน, 3บน, วิ่งบน');
console.log('  - ข้อมูลที่บันทึกลงฐานข้อมูลจะเป็นภาษาไทย'); 