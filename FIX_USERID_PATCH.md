# แก้ไขปัญหา userId undefined ใน handlePlaceBet

## ปัญหา
`userId` เป็น `undefined` เมื่อกดปุ่มแทงหวย เพราะ `externalUser` state ยังไม่ได้ถูกตั้งค่า

## วิธีแก้ไข
เพิ่มการดึงข้อมูลจาก localStorage ในฟังก์ชัน `handlePlaceBet`

## โค้ดที่ต้องแก้ไข
**ไฟล์:** `memberauto/app/lottery-betting/page.tsx`
**บรรทัด:** 2506-2507

### เดิม (บรรทัด 2506-2507):
```typescript
    // ไม่บังคับ JWT: ใช้ externalUser หรือ currentUser หากมี
    const bettingUserId = externalUser?.id || (currentUser as any)?.id;
```

### แก้ไขเป็น:
```typescript
    // ดึงข้อมูลจาก localStorage ถ้า externalUser ยังไม่มี
    let userData = externalUser;
    if (!userData) {
      try {
        const raw = localStorage.getItem('ext_user');
        if (raw) {
          const eu = JSON.parse(raw);
          if (eu?.id && eu?.username) {
            userData = { id: eu.id, username: eu.username, name: eu.name, remainCredit: eu.remainCredit || 0 };
            console.log("🔄 ใช้ข้อมูลจาก localStorage:", userData);
          }
        }
      } catch (error) {
        console.error("❌ Error parsing localStorage data:", error);
      }
    }

    // ไม่บังคับ JWT: ใช้ externalUser หรือ currentUser หรือ localStorage หากมี
    const bettingUserId = userData?.id || (currentUser as any)?.id;
```

## วิธีการแก้ไข
1. เปิดไฟล์ `memberauto/app/lottery-betting/page.tsx`
2. ไปที่บรรทัด 2506-2507
3. ลบโค้ดเดิม
4. วางโค้ดใหม่ที่ให้ไว้ด้านบน
5. Save ไฟล์

## ผลลัพธ์ที่คาดหวัง
- ✅ ระบบจะดึงข้อมูลผู้ใช้จาก localStorage ถ้า `externalUser` ยังไม่มี
- ✅ สามารถแทงหวยได้แม้ว่า API ยังไม่ตอบกลับ
- ✅ แสดง log ว่าใช้ข้อมูลจาก localStorage

