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
  "image": "http://localhost:3000/images/lottery-1.jpg"
}
```

## 📝 หมายเหตุ

- **Port**: ตรวจสอบว่า port ตรงกับที่เซ็ตไว้ใน config
- **HTTPS**: เมื่อ deploy จริง ให้ใช้ HTTPS URL
- **ขนาดรูป**: แนะนำ 1024x1024px ขึ้นไป
- **นามสกุล**: รองรับ .jpg, .png, .gif

## 🔗 ตัวอย่าง URL

```
http://localhost:3000/images/lottery-1.jpg
https://yourdomain.com/images/lottery-1.jpg
```

