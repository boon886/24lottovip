/**
 * Payment Payin API Proxy
 * แก้ไขปัญหา CORS โดยการ proxy request ผ่าน Next.js API
 */

import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        console.log('🔄 Payment API Proxy - Payin request received');
        
        // ดึงข้อมูลจาก request
        const body = await request.json();
        console.log('📋 Request body:', body);

        // ส่งต่อไปยัง backend API - ใช้ internal container communication
        const backendUrl = 'http://backend:4001/api/payment/payin';
        console.log('🌐 Forwarding to:', backendUrl);

        const response = await fetch(backendUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'MG-Lotto-Frontend-Proxy/1.0',
                // ไม่ส่ง Origin เพื่อหลีกเลี่ยง CORS
            },
            body: JSON.stringify(body)
        });

        console.log('📡 Backend response status:', response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Backend error:', errorText);
            return NextResponse.json(
                { 
                    status: false, 
                    message: 'Payment service error',
                    detail: errorText
                },
                { status: response.status }
            );
        }

        const data = await response.json();
        console.log('✅ Backend response:', data);

        // ส่งกลับผลลัพธ์
        return NextResponse.json(data);

    } catch (error: any) {
        console.error('❌ Payment proxy error:', error);
        return NextResponse.json(
            { 
                status: false, 
                message: 'Internal proxy error',
                detail: error.message
            },
            { status: 500 }
        );
    }
}
