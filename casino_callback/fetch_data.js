// fetch_data.js
const axios = require('axios');

// 1. กำหนดข้อมูลการยืนยันตัวตน (Credentials)
const agent_username = 'lottopjoe';
const x_api_key = 'f1e1283c-5ba8-44de-9caf-efea1e3c7937';

// 2. กำหนด URL ปลายทาง
const api_url = 'https://test.ambsuperapi.com/'; // **สำคัญ: คุณต้องเปลี่ยน /api/your-endpoint เป็น Endpoint ที่ถูกต้อง**

// 3. สร้างสตริงสำหรับการเข้ารหัส Base64 (รูปแบบ: username:api-key)
const auth_string = `${agent_username}:${x_api_key}`;

// 4. เข้ารหัสสตริงด้วย Base64 (ใช้ Buffer ใน Node.js)
// Buffer.from(string).toString('base64') จะแปลงสตริงเป็น Base64
const encoded_auth = Buffer.from(auth_string).toString('base64');

// 5. กำหนดค่า Header Authorization
const auth_header = `Basic ${encoded_auth}`;
// ผลลัพธ์ที่ได้จะเป็น: Basic Base64(lottopjoe:f1e1283c-5ba8-44de-9caf-efea1e3c7937)

/**
 * ฟังก์ชันสำหรับดึงข้อมูลจาก API
 */
async function fetchData() {
    try {
        console.log(`Connecting to URL: ${api_url}`);
        console.log(`Using Authorization Header: ${auth_header}`);

        // ส่ง HTTP GET Request โดยกำหนด Header
        const response = await axios.get(api_url, {
            headers: {
                'Authorization': auth_header, // การกำหนด Header ที่สำคัญ
                // คุณสามารถเพิ่ม Header อื่นๆ ได้ที่นี่
                'Content-Type': 'application/json'
            }
        });

        console.log('--- API Response Status ---');
        console.log(`Status Code: ${response.status}`);

        console.log('--- API Response Data ---');
        // แสดงข้อมูลที่ได้รับจาก API
        console.log(response.data);

    } catch (error) {
        console.error('--- Error Connecting to API ---');
        // จัดการข้อผิดพลาด เช่น 401 Unauthorized, 404 Not Found, หรือ Connection Error
        if (error.response) {
            // ข้อผิดพลาดจาก API Server (เช่น 4xx, 5xx)
            console.error(`Error Status: ${error.response.status}`);
            console.error('Error Data:', error.response.data);
        } else if (error.request) {
            // ไม่ได้รับ Response (เช่น Network Error)
            console.error('No response received:', error.request);
        } else {
            // ข้อผิดพลาดในการตั้งค่า Request
            console.error('Error Message:', error.message);
        }
    }
}

// เรียกใช้ฟังก์ชัน
fetchData();