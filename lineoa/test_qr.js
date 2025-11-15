const { parse } = require('promptparse');
const { generateBankAccountQRString } = require('./utils/promptpay');

// ตรวจสอบ QR Code ที่ผู้ใช้ให้มา
const userQR = '00020101021129340016A0000006770401110210455209819153037645406300.005802TH6304651C';
console.log('=== ตรวจสอบ QR Code ที่ผู้ใช้ให้มา ===');
const parsed = parse(userQR, false, true);
console.log('Tag 29 (Merchant Account Info):', parsed.getTagValue('29'));
console.log('Tag 29 Length:', parsed.getTag('29').length);

const tag29 = parsed.getTag('29');
console.log('\nSub-tags in Tag 29:');
if (tag29.subTags) {
    tag29.subTags.forEach(st => {
        console.log(`  Sub ${st.id}: ${st.value} (length: ${st.length})`);
    });
}

console.log('\nGUID (Sub 00):', parsed.getTagValue('29', '00'));
console.log('Bank Code (Sub 01):', parsed.getTagValue('29', '01') || 'NOT FOUND ❌');
console.log('Account (Sub 02):', parsed.getTagValue('29', '02'));

// ตรวจสอบ QR Code ที่สร้างใหม่
console.log('\n\n=== ตรวจสอบ QR Code ที่สร้างใหม่ ===');
const newQR = generateBankAccountQRString('4552098191', '01004', 300);
console.log('Generated QR:', newQR);

const parsedNew = parse(newQR, false, true);
console.log('Tag 29 Length:', parsedNew.getTag('29').length);
console.log('Tag 29 Value:', parsedNew.getTagValue('29'));

const tag29New = parsedNew.getTag('29');
console.log('\nSub-tags:');
if (tag29New.subTags) {
    tag29New.subTags.forEach(st => {
        console.log(`  Sub ${st.id}: ${st.value} (length: ${st.length})`);
    });
}

console.log('\nGUID (Sub 00):', parsedNew.getTagValue('29', '00'));
console.log('Bank Code (Sub 01):', parsedNew.getTagValue('29', '01') || 'NOT FOUND ❌');
console.log('Account (Sub 02):', parsedNew.getTagValue('29', '02'));

