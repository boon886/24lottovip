// ทดสอบการแปลงประเภทการแทง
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

// ทดสอบการแปลง
console.log('🧪 ทดสอบการแปลงประเภทการแทง\n');

const testCases = [
    // ภาษาไทยเป็นภาษาอังกฤษ
    "2บน", "2ล่าง", "3บน", "3ล่าง", "3โต้ด", "วิ่งบน", "วิ่งล่าง",
    // ภาษาอังกฤษเป็นภาษาไทย
    "2-digit-top", "2-digit-bottom", "3-digit-top", "3-digit-bottom", "3-digit-tod", "run-top", "run-bottom",
    "2up", "2down", "3up", "3down", "3tos", "runup", "rundown",
    // กรณีที่ไม่รู้จัก
    "unknown-type", "4-digit", "test"
];

testCases.forEach(testCase => {
    const result = convertBetType(testCase);
    console.log(`${testCase} → ${result}`);
});

console.log('\n✅ การทดสอบเสร็จสิ้น'); 