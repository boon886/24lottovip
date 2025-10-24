# การแก้ไขปัญหา OTP Verification

## ปัญหาที่พบ

เมื่อสมัครสมาชิกใหม่และกรอก OTP แล้ว เกิด error:
```
POST https://mglotto.com/_ajax_/v3/register/verify-otp 400 (Bad Request)
```

## สาเหตุของปัญหา

1. **Missing phoneNumber**: ฟอร์ม OTP ไม่มีการส่ง `phoneNumber` ไปยัง backend
2. **JavaScript Logic**: JavaScript ที่จัดการการส่งฟอร์ม OTP ดึง `phoneNumber` จาก `#tab-content-phoneNumber` แต่ในฟอร์ม OTP ไม่มี hidden field สำหรับ `phoneNumber`

## การแก้ไข

### 1. เพิ่ม Hidden Field ในฟอร์ม OTP

#### ในไฟล์ `home/src/views/auth/register.ejs`:
```html
<input type="hidden" id="otp" name="otp" pattern="[0-9]*" class="form-control mb-3">
<input type="hidden" id="phoneNumber" name="phoneNumber" value="">
```

#### ในไฟล์ `home/src/views/templates/modal.ejs`:
```html
<input type="hidden" id="otp" name="otp" pattern="[0-9]*" class="form-control mb-3" value="">
<input type="hidden" id="phoneNumber" name="phoneNumber" value="">
```

### 2. สร้าง JavaScript Fix

สร้างไฟล์ `home/src/public/js/register-otp-fix.js`:
```javascript
// Fix for OTP form phoneNumber issue
document.addEventListener('DOMContentLoaded', function() {
    // เมื่อมีการเปลี่ยนไปยังขั้นตอน OTP ให้คัดลอก phoneNumber จากขั้นตอนก่อนหน้า
    function setupOtpPhoneNumber() {
        const otpForm = document.querySelector('form[data-register-v3-form*="verify-otp"]');
        if (otpForm) {
            const phoneNumberInput = otpForm.querySelector('input[name="phoneNumber"]');
            const phoneNumberTab = document.querySelector('#tab-content-phoneNumber input[name="phoneNumber"]');
            
            if (phoneNumberInput && phoneNumberTab) {
                // คัดลอกค่า phoneNumber จากขั้นตอนก่อนหน้า
                phoneNumberInput.value = phoneNumberTab.value.replaceAll('-', '');
            }
        }
    }

    // เรียกใช้ฟังก์ชั่นเมื่อโหลดหน้า
    setupOtpPhoneNumber();

    // เรียกใช้ฟังก์ชั่นเมื่อมีการเปลี่ยน tab
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                const target = mutation.target;
                if (target.classList.contains('active') && target.id === 'tab-content-otp') {
                    setupOtpPhoneNumber();
                }
            }
        });
    });

    // สังเกตการณ์การเปลี่ยนแปลงของ tab
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach(function(tab) {
        observer.observe(tab, { attributes: true });
    });
});
```

### 3. เพิ่ม Script Tag

ในไฟล์ `home/src/views/auth/register.ejs`:
```html
<script src="/js/register-otp-fix.js"></script>
```

### 4. ปรับปรุง Backend Validation

ในไฟล์ `home/src/routes/api/register/verifyOtp.ts`:
```typescript
// ตรวจสอบว่า phoneNumber และ otp มีค่าหรือไม่
if (!phoneNumber || !otp) {
  console.log("❌ [VERIFY OTP] Missing phoneNumber or otp")
  console.log(`   - phoneNumber: ${phoneNumber}`)
  console.log(`   - otp: ${otp}`)
  res.status(400).json({
    children: {
      otp: {
        errors: ["กรุณากรอกข้อมูลให้ครบถ้วน"],
      },
      termAndCondition: [],
    },
  })
  return
}
```

## การทดสอบ

### 1. ทดสอบการสมัครสมาชิกใหม่
1. ไปที่หน้า register
2. กรอกเบอร์โทรศัพท์
3. กดขอ OTP
4. กรอก OTP ที่ได้รับ
5. ตรวจสอบว่าไม่เกิด error 400

### 2. ตรวจสอบ Logs
```bash
# ตรวจสอบ logs ของ backend
tail -f logs/app.log
```

### 3. ตรวจสอบ Network Tab
1. เปิด Developer Tools
2. ไปที่ Network tab
3. ทำการสมัครสมาชิก
4. ตรวจสอบ request ไปยัง `/api/register/verify-otp`
5. ตรวจสอบว่า request body มี `phoneNumber` และ `otp`

## การ Debug

### 1. ตรวจสอบ Request Body
```javascript
// ใน browser console
fetch('/_ajax_/v3/register/verify-otp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    phoneNumber: '0812345678',
    otp: '1234'
  })
})
.then(response => response.json())
.then(data => console.log(data))
```

### 2. ตรวจสอบ Session
```javascript
// ใน browser console
console.log(document.cookie)
```

### 3. ตรวจสอบ Form Data
```javascript
// ใน browser console
const form = document.querySelector('form[data-register-v3-form*="verify-otp"]')
const formData = new FormData(form)
for (let [key, value] of formData.entries()) {
  console.log(key, value)
}
```

## ไฟล์ที่แก้ไข

1. `home/src/views/auth/register.ejs` - เพิ่ม hidden field และ script tag
2. `home/src/views/templates/modal.ejs` - เพิ่ม hidden field
3. `home/src/public/js/register-otp-fix.js` - สร้างไฟล์ใหม่
4. `home/src/routes/api/register/verifyOtp.ts` - ปรับปรุง validation

## ผลลัพธ์ที่คาดหวัง

หลังจากแก้ไขแล้ว การสมัครสมาชิกใหม่ควรทำงานได้ปกติ:
1. กรอกเบอร์โทรศัพท์ ✅
2. ขอ OTP ✅
3. กรอก OTP ✅
4. ไปขั้นตอนถัดไป ✅
5. ไม่เกิด error 400 ✅ 