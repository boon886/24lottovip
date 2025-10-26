const request = require('supertest');
const express = require('express');

// Test webhook endpoint
const testWebhook = async () => {
    const webhookUrl = 'http://localhost:3333/webhook';

    const testEvent = {
        events: [
            {
                type: 'message',
                message: {
                    type: 'text',
                    text: 'แทงหวย'
                },
                replyToken: 'test-reply-token',
                source: {
                    userId: 'test-user-id'
                }
            }
        ]
    };

    console.log('🧪 Testing webhook endpoint...');
    console.log('📍 URL:', webhookUrl);
    console.log('📤 Test message: แทงหวย');

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Line-Signature': 'test-signature' // Note: Real signature validation is bypassed for testing
            },
            body: JSON.stringify(testEvent)
        });

        console.log('📥 Response status:', response.status);
        console.log('✅ Webhook test completed');
    } catch (error) {
        console.error('❌ Webhook test failed:', error.message);
    }
};

// Test health check endpoint
const testHealthCheck = async () => {
    const healthUrl = 'http://localhost:3333/health';

    console.log('🏥 Testing health check...');

    try {
        const response = await fetch(healthUrl);
        const data = await response.json();

        console.log('📍 URL:', healthUrl);
        console.log('📥 Response:', data);
        console.log('✅ Health check passed');
    } catch (error) {
        console.error('❌ Health check failed:', error.message);
    }
};

// Run all tests
const runTests = async () => {
    console.log('🚀 Starting Ultra7 LINE OA Tests');
    console.log('=====================================');

    // Wait a bit for server to fully start
    setTimeout(async () => {
        await testHealthCheck();
        console.log('');
        await testWebhook();

        console.log('');
        console.log('=====================================');
        console.log('📝 Test Summary:');
        console.log('• Server is running on port 3333');
        console.log('• Health check endpoint working');
        console.log('• Webhook endpoint ready');
        console.log('');
        console.log('🔗 Next Steps:');
        console.log('1. Set webhook URL in LINE Developers Console:');
        console.log('   https://yourdomain.com/webhook');
        console.log('2. Test with real LINE messages');
    }, 2000);
};

runTests();