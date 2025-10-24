#!/usr/bin/env node

/**
 * Test script for time calculation fix
 */

const moment = require('moment');

console.log('🚀 [TEST] Testing time calculation fix...');

// ตัวอย่างการคำนวณเวลาใหม่
const timeclose = "05:40"; // ตัวอย่างเวลาปิด
const tc = timeclose.split(":");
const closeHour = parseInt(tc[0]);
const closeMinute = parseInt(tc[1]);

console.log(`⏰ Original timeclose: ${timeclose} (Thai)`);

// วันนี้เวลาไทย
const nowThai = moment.utc().add(7, 'hours');
console.log(`📅 Current Thai time: ${nowThai.format('YYYY-MM-DD HH:mm:ss')}`);

// แก้ไขแล้ว: openAt = วันนี้ 04:00 ไทย
let openAt = new Date();
openAt.setUTCHours(21, 0, 0, 0); // 21:00 UTC 
openAt.setUTCDate(openAt.getUTCDate() - 1); // ย้อนกลับ 1 วัน
const openAtThai = moment.utc(openAt).add(7, 'hours');

// แก้ไขแล้ว: closeAt = วันนี้ตามเวลาปิด
let utcCloseHour = closeHour - 7;
let utcCloseDay = 0;

if (utcCloseHour < 0) {
    utcCloseHour += 24;
    utcCloseDay = -1;
}

let closeAt = new Date();
closeAt.setUTCHours(0, 0, 0, 0);
closeAt.setUTCDate(closeAt.getUTCDate() + utcCloseDay);
closeAt.setUTCHours(utcCloseHour, closeMinute, 0, 0);
const closeAtThai = moment.utc(closeAt).add(7, 'hours');

console.log('\n📊 Results:');
console.log(`🕐 openAt UTC: ${openAt.toISOString()}`);
console.log(`🕐 openAt Thai: ${openAtThai.format('YYYY-MM-DD HH:mm:ss')}`);
console.log(`🕐 closeAt UTC: ${closeAt.toISOString()}`);
console.log(`🕐 closeAt Thai: ${closeAtThai.format('YYYY-MM-DD HH:mm:ss')}`);

// ตรวจสอบว่าถูกต้อง
const sameDayOpen = openAtThai.format('YYYY-MM-DD') === nowThai.format('YYYY-MM-DD');
const sameDayClose = closeAtThai.format('YYYY-MM-DD') === nowThai.format('YYYY-MM-DD');
const correctTime = openAtThai.format('HH:mm') === '04:00';
const closeAfterOpen = closeAt > openAt;

console.log('\n✅ Validation:');
console.log(`📅 Open same day as today: ${sameDayOpen ? '✅' : '❌'}`);
console.log(`📅 Close same day as today: ${sameDayClose ? '✅' : '❌'}`);
console.log(`🕐 Open time is 04:00: ${correctTime ? '✅' : '❌'}`);
console.log(`⏰ Close after open: ${closeAfterOpen ? '✅' : '❌'}`);

if (sameDayOpen && sameDayClose && correctTime && closeAfterOpen) {
    console.log('\n🎉 Time calculation is CORRECT!');
} else {
    console.log('\n❌ Time calculation needs fixing!');
}
