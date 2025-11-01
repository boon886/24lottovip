/**
 * Script สำหรับตรวจสอบขนาดไฟล์ Rich Menu
 * และแนะนำวิธีแก้ไข
 */

const fs = require('fs');
const path = require('path');

const imagePath = path.join(__dirname, 'public', 'richmenu', 'rishmenu_v2-1.png');

console.log('🔍 ตรวจสอบไฟล์ Rich Menu...\n');

if (!fs.existsSync(imagePath)) {
    console.error('❌ ไม่พบไฟล์:', imagePath);
    process.exit(1);
}

const stats = fs.statSync(imagePath);
const fileSize = stats.size;
const fileSizeKB = fileSize / 1024;
const fileSizeMB = fileSize / (1024 * 1024);

console.log('📊 ข้อมูลไฟล์:');
console.log(`   Path: ${imagePath}`);
console.log(`   Size: ${fileSize.toLocaleString()} bytes`);
console.log(`   Size: ${fileSizeKB.toFixed(2)} KB`);
console.log(`   Size: ${fileSizeMB.toFixed(2)} MB`);
console.log('');

// ตรวจสอบขนาดไฟล์
const maxSize = 1 * 1024 * 1024; // 1 MB
const maxSizeKB = maxSize / 1024;

if (fileSize > maxSize) {
    console.log('❌ ปัญหา: ไฟล์ใหญ่เกินไป!');
    console.log(`   ขนาดปัจจุบัน: ${fileSizeMB.toFixed(2)} MB`);
    console.log(`   ขนาดสูงสุดที่ LINE API รับ: ${maxSizeKB} KB (1 MB)`);
    console.log(`   เกินไป: ${(fileSizeMB - 1).toFixed(2)} MB`);
    console.log('');
    console.log('💡 วิธีแก้ไข:');
    console.log('');
    console.log('1. ใช้เครื่องมือออนไลน์ลดขนาด:');
    console.log('   - https://tinypng.com/');
    console.log('   - https://compressor.io/');
    console.log('   - https://squoosh.app/');
    console.log('');
    console.log('2. แปลงเป็น JPEG แทน PNG (ขนาดเล็กกว่า):');
    console.log('   - ใช้ Photoshop, GIMP, หรือ imagemagick');
    console.log('   - Quality: 80-85%');
    console.log('');
    console.log('3. ลดความละเอียดรูปภาพ:');
    console.log('   - LINE Rich Menu ใช้ขนาด 2500x1686 px');
    console.log('   - แต่สามารถลดเป็น 2500x1686 @ 72 DPI ได้');
    console.log('');
    console.log('4. ใช้ ImageMagick (command line):');
    console.log('   convert rishmenu_v2-1.png -quality 85 -strip rishmenu_v2-1_compressed.jpg');
    console.log('');
    console.log('5. ใช้ Sharp (Node.js library):');
    console.log('   npm install sharp');
    console.log('   แล้วรัน script แปลงรูป');
    console.log('');
    process.exit(1);
} else {
    console.log('✅ ไฟล์ผ่านการตรวจสอบ!');
    console.log(`   ขนาด: ${fileSizeMB.toFixed(2)} MB (< 1 MB)`);
    console.log('   พร้อมอัปโหลดไปยัง LINE API');
    console.log('');
    process.exit(0);
}

