# โฟลเดอร์เก็บรูปภาพ

## 📁 วิธีใช้งาน

1. **อัปโหลดรูปภาพ** ที่นี่ เช่น:
   - `lottery-1.jpg`
   - `lottery-2.png`
   - `govt-lottery.jpg`

2. **บันทึก URL ในฐานข้อมูล** `lotto_categories`:
```json
{
  "name": {
    "th": "หวยรัฐบาล",
    "en": "Government Lottery"
  },
  "image": "https://lineoa.ultra7.uk/images/lottery-1.jpg"
}
```

## 📝 หมายเหตุ

- **HTTPS**: ต้องใช้ HTTPS URL เสมอ (LINE API ไม่รองรับ HTTP)
- **ขนาดรูป**: แนะนำ 1024x1024px ขึ้นไป
- **นามสกุล**: รองรับ .jpg, .png, .gif
- **น้ำหนักไฟล์**: ไม่เกิน 1 MB

## 🔗 ตัวอย่าง URL

```
https://lineoa.ultra7.uk/images/lottery-1.jpg
/images/lottery-1.jpg  (จะแปลงเป็น HTTPS อัตโนมัติ)
lottery-1.jpg  (จะแปลงเป็น HTTPS อัตโนมัติ)
```

