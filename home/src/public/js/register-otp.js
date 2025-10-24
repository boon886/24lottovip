// Fix for OTP form phoneNumber issue
document.addEventListener('DOMContentLoaded', function () {
    // เมื่อมีการเปลี่ยนไปยังขั้นตอน OTP ให้คัดลอก phoneNumber จากขั้นตอนก่อนหน้า
    function setupOtpPhoneNumber() {
        const otpForm = document.querySelector('form[data-register-v3-form*="verify-otp"]');
        if (otpForm) {
            const phoneNumberInput = otpForm.querySelector('input[name="phoneNumber"]');
            const phoneNumberTab = document.querySelector('#tab-content-phoneNumber input[name="phoneNumber"]');

            if (phoneNumberInput && phoneNumberTab) {
                // คัดลอกค่า phoneNumber จากขั้นตอนก่อนหน้า
                phoneNumberInput.value = phoneNumberTab.value.replaceAll('-', '');
                console.log('📱 [OTP] Phone number copied:', phoneNumberInput.value);
            }
        }
    }

    // เรียกใช้ฟังก์ชั่นเมื่อโหลดหน้า
    setupOtpPhoneNumber();

    // เรียกใช้ฟังก์ชั่นเมื่อมีการเปลี่ยน tab
    const observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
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
    tabs.forEach(function (tab) {
        observer.observe(tab, { attributes: true });
    });

    // เพิ่ม error handling สำหรับ OTP form submission
    const otpForm = document.querySelector('form[data-register-v3-form*="verify-otp"]');
    if (otpForm) {
        otpForm.addEventListener('submit', function (e) {
            const otpInput = document.getElementById('otp');
            const phoneNumberInput = document.getElementById('phoneNumber');

            if (otpInput && phoneNumberInput) {
                console.log('📤 [OTP] Submitting form with:');
                console.log('   - OTP:', otpInput.value);
                console.log('   - Phone:', phoneNumberInput.value);
            }
        });
    }
}); 