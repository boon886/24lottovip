# แก้ไขการแสดงผลข้อมูลผู้ใช้ในมือถือ

## ปัญหา
จากรูปที่แสดง เวลาแสดงผลในหน้าจอขนาดมือถือ เนื้อหาค่อนข้างเต็มพื้นที่ ต้องการตัด icons และปุ่ม refresh ออก

## วิธีแก้ไข
**ไฟล์:** `memberauto/app/lottery-betting/page.tsx`

### หาส่วนที่ต้องแก้ไข
ค้นหาโค้ดที่มี:
```typescript
<div className="flex items-center justify-between">
  <div className="flex items-center space-x-3">
    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
      <Wallet className="h-5 w-5 text-white" />
    </div>
    <div className="flex flex-col">
      <h2 className="text-sm md:text-base font-bold text-white">
        สวัสดี, {(externalUser || currentUser)?.name || (externalUser || currentUser)?.username || 'ผู้ใช้'}
      </h2>
      <div className="text-xs md:text-sm text-green-100">
        <span className="font-medium">
          ยอดเครดิตคงเหลือ: ฿{(externalUser || currentUser)?.remainCredit?.toLocaleString('th-TH') || '0'}
        </span>
      </div>
    </div>
  </div>
  <div className="flex items-center space-x-2">
    <Button
      variant="outline"
      size="sm"
      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
      onClick={handleRefreshUser}
      disabled={isRefreshingUser}
    >
      {isRefreshingUser ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <RefreshCw className="h-4 w-4" />
      )}
    </Button>
  </div>
</div>
```

### แทนที่ด้วย:
```typescript
<div className="flex flex-col items-center text-center">
  <h2 className="text-sm md:text-base font-bold text-white">
    สวัสดี, {(externalUser || currentUser)?.name || (externalUser || currentUser)?.username || 'ผู้ใช้'}
  </h2>
  <div className="text-xs md:text-sm text-green-100 mt-1">
    <span className="font-medium">
      ยอดเครดิตคงเหลือ: ฿{(externalUser || currentUser)?.remainCredit?.toLocaleString('th-TH') || '0'}
    </span>
  </div>
</div>
```

## การเปลี่ยนแปลง
- ✅ **ลบ Wallet icon** - ไม่แสดงไอคอนกระเป๋าเงิน
- ✅ **ลบปุ่ม Refresh** - ไม่แสดงปุ่มรีเฟรช
- ✅ **จัดกึ่งกลาง** - ข้อความอยู่กึ่งกลาง
- ✅ **ประหยัดพื้นที่** - เหมาะสำหรับหน้าจอมือถือ

## ผลลัพธ์
- เนื้อหาจะแสดงผลได้ดีขึ้นในหน้าจอมือถือ
- ประหยัดพื้นที่และดูเรียบง่าย
- ข้อความอยู่กึ่งกลางและอ่านง่าย
