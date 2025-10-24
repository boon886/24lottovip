import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { amount } = await request.json();

    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json({ success: false, message: 'จำนวนเงินไม่ถูกต้อง' }, { status: 400 });
    }

    // ==============================================================================
    // TODO: Implement Peer2Pay API Call Logic Here
    // ==============================================================================
    //
    //    คุณจะต้องเขียนโค้ดเพื่อเรียกไปยัง API ของ Peer2Pay จริงๆ ตรงนี้
    //    อาจจะใช้ `fetch` หรือถ้า Peer2Pay มี SDK สำหรับ Node.js ก็สามารถใช้ได้
    //
    //    ตัวอย่างข้อมูลที่อาจจะต้องส่งไปให้ Peer2Pay (ตามเอกสารของเขา):
    //    - API Key ของคุณ
    //    - จำนวนเงิน (amount)
    //    - เลขที่อ้างอิง (order_id หรือ reference) ที่คุณสร้างขึ้นเอง
    //    - URL สำหรับแจ้งผลการชำระเงิน (callback_url)
    //    - รายละเอียดอื่นๆ ตามที่ Peer2Pay กำหนด
    //
    //    หลังจากเรียก API ของ Peer2Pay แล้ว คุณจะได้รับข้อมูลตอบกลับ
    //    เช่น ลิงก์สำหรับชำระเงิน (paymentUrl), QR Code data, หรือ transaction ID
    //    ให้นำข้อมูลเหล่านั้นมาใส่ใน NextResponse.json ด้านล่าง
    //
    // ==============================================================================

    // ----- ตัวอย่างการตอบกลับ (จำลอง) -----
    // ในการใช้งานจริง คุณต้องแทนที่ส่วนนี้ด้วย Logic การเชื่อมต่อ Peer2Pay จริง
    // และข้อมูลที่ได้จาก Peer2Pay API จริงๆ
    console.log(`[API Backend] Received request to create Peer2Pay payment for amount: ${amount}`);
    
    // สร้าง transaction ID แบบสุ่ม
    const mockTransactionId = `P2P_${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`;
    
    // สร้าง response ที่มีทั้ง URL (เพื่อ redirect) และ QR Code URL (เพื่อแสดงเป็นรูปภาพ)
    // ใช้ไฟล์ SVG จำลองเป็น QR Code แทนการสร้าง QR Code จริง (ในระบบจริงจะได้มาจาก Peer2Pay API)
    return NextResponse.json({ 
      success: true, 
      message: `สร้างรายการชำระเงิน Peer2Pay สำหรับ ${amount.toLocaleString('th-TH')} บาท สำเร็จแล้ว`,
      paymentUrl: `https://example.peer2pay.com/payment/${mockTransactionId}?amount=${amount}`,
      qrCodeUrl: "/images/banks/p2p-qr-sample.svg", // ใช้ไฟล์ SVG ที่เราสร้างขึ้น
      transactionId: mockTransactionId
    });
    // ----- สิ้นสุดตัวอย่างการตอบกลับ (จำลอง) -----

  } catch (error) {
    console.error('[API Backend Error] Failed to create Peer2Pay payment:', error);
    let errorMessage = 'เกิดข้อผิดพลาดภายใน Server ขณะสร้างรายการชำระเงินผ่าน Peer2Pay';
    if (error instanceof Error) {
        // อาจจะมีการตรวจสอบ error type เพิ่มเติมเพื่อส่ง message ที่เฉพาะเจาะจงมากขึ้น
        errorMessage = error.message;
    }
    return NextResponse.json({ success: false, message: errorMessage }, { status: 500 });
  }
} 