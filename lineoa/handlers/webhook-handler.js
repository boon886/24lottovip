/**
 * Webhook Handler for LINE Bot Events
 * Handles follow, unfollow, join, leave, and postback events
 */

const { Ultra7API } = require('../config/ultra7-api');
const responses = require('../utils/responses');

class WebhookHandler {

    /**
     * Handle when user follows the bot
     */
    static async handleFollow(event, client) {
        const userId = event.source.userId;
        console.log(`👋 New follower: ${userId}`);

        try {
            // Get user profile
            const profile = await client.getProfile(userId);

            // Welcome message
            const welcomeText = `🎰 ยินดีต้อนรับสู่ Max Lotto! 

สวัสดี ${profile.displayName} 🙋‍♂️

🌟 บริการของเรา:
• ดูผลรางวัลหวยรัฐบาล
• แทงหวยออนไลน์
• ตรวจสอบยอดเงิน
• ดูประวัติการแทง

📱 เริ่มต้นใช้งาน:
พิมพ์ "สมัคร" เพื่อสมัครสมาชิก
หรือ "ช่วย" เพื่อดูคำสั่งทั้งหมด

🍀 ขอให้โชคดี!`;

            // Send welcome message
            await client.replyMessage(event.replyToken, {
                type: 'text',
                text: welcomeText
            });

            // Try to auto-register user
            try {
                const userData = {
                    line_id: userId,
                    display_name: profile.displayName,
                    picture_url: profile.pictureUrl,
                    status_message: profile.statusMessage,
                    auto_registered: true
                };

                await MaxLottoAPI.registerUser(userData);
                console.log(`✅ Auto-registered user: ${userId}`);

                // Send registration confirmation
                setTimeout(async () => {
                    try {
                        await client.pushMessage(userId, {
                            type: 'text',
                            text: '✅ สมัครสมาชิกอัตโนมัติสำเร็จ!\n\nตอนนี้คุณสามารถใช้งานระบบได้เลย'
                        });
                    } catch (error) {
                        console.error('Error sending auto-registration message:', error);
                    }
                }, 2000);

            } catch (regError) {
                console.log('Auto-registration failed (user might already exist):', regError.message);
            }

        } catch (error) {
            console.error('Error handling follow event:', error);

            // Send simple welcome if profile fetch fails
            await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '🎰 ยินดีต้อนรับสู่ Max Lotto!\n\nพิมพ์ "ช่วย" เพื่อเริ่มต้นใช้งาน'
            });
        }
    }

    /**
     * Handle when user unfollows the bot
     */
    static async handleUnfollow(event, client) {
        const userId = event.source.userId;
        console.log(`👋 User unfollowed: ${userId}`);

        try {
            // Log unfollow event (could save to database for analytics)
            console.log(`📊 Unfollow logged for user: ${userId} at ${new Date().toISOString()}`);

            // Could also update user status in database if needed
            // await MaxLottoAPI.updateUserStatus(userId, 'unfollowed');

        } catch (error) {
            console.error('Error handling unfollow event:', error);
        }
    }

    /**
     * Handle when bot joins a group or room
     */
    static async handleJoin(event, client) {
        const { groupId, roomId } = event.source;
        const chatId = groupId || roomId;
        console.log(`🏠 Bot joined ${groupId ? 'group' : 'room'}: ${chatId}`);

        const joinText = `🎰 สวัสดีครับ! Max Lotto พร้อมให้บริการแล้ว

🌟 บริการที่ใช้ได้ในกลุ่ม:
• "ผลรางวัล" - ดูผลหวยล่าสุด
• "งวด" - ดูข้อมูลงวดปัจจุบัน
• "ช่วย" - ดูคำสั่งทั้งหมด

⚠️ สำหรับการแทงหวยและดูยอดเงิน กรุณาแชทส่วนตัวกับบอท

🍀 ขอให้ทุกคนโชคดี!`;

        try {
            await client.replyMessage(event.replyToken, {
                type: 'text',
                text: joinText
            });
        } catch (error) {
            console.error('Error sending join message:', error);
        }
    }

    /**
     * Handle when bot leaves a group or room
     */
    static async handleLeave(event, client) {
        const { groupId, roomId } = event.source;
        const chatId = groupId || roomId;
        console.log(`👋 Bot left ${groupId ? 'group' : 'room'}: ${chatId}`);

        try {
            // Log leave event for analytics
            console.log(`📊 Leave logged for ${groupId ? 'group' : 'room'}: ${chatId} at ${new Date().toISOString()}`);

        } catch (error) {
            console.error('Error handling leave event:', error);
        }
    }

    /**
     * Handle postback events (from buttons, quick replies, etc.)
     */
    static async handlePostback(event, client) {
        const { data, params } = event.postback;
        const userId = event.source.userId;

        console.log(`🔄 Postback from ${userId}: ${data}`);

        try {
            // Parse postback data
            const postbackData = this.parsePostbackData(data);

            switch (postbackData.action) {
                case 'register':
                    return await this.handleRegistrationPostback(event, client);

                case 'bet':
                    return await this.handleBettingPostback(event, client, postbackData);

                case 'results':
                    return await this.handleResultsPostback(event, client, postbackData);

                case 'help':
                    return await this.handleHelpPostback(event, client);

                default:
                    console.log('Unknown postback action:', postbackData.action);
                    return await client.replyMessage(event.replyToken, {
                        type: 'text',
                        text: '❓ ไม่เข้าใจคำสั่ง กรุณาลองใหม่อีกครั้ง'
                    });
            }

        } catch (error) {
            console.error('Error handling postback:', error);
            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '❌ เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง'
            });
        }
    }

    /**
     * Parse postback data
     */
    static parsePostbackData(data) {
        try {
            // Try to parse as JSON first
            return JSON.parse(data);
        } catch (error) {
            // If not JSON, treat as simple string
            return { action: data };
        }
    }

    /**
     * Handle registration postback
     */
    static async handleRegistrationPostback(event, client) {
        const userId = event.source.userId;

        try {
            const profile = await client.getProfile(userId);

            const userData = {
                line_id: userId,
                display_name: profile.displayName,
                picture_url: profile.pictureUrl,
                status_message: profile.statusMessage
            };

            await MaxLottoAPI.registerUser(userData);

            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: `✅ สมัครสมาชิกสำเร็จ!\n\nยินดีต้อนรับ ${profile.displayName}\nตอนนี้คุณสามารถใช้งานระบบได้แล้ว`
            });

        } catch (error) {
            console.error('Registration postback error:', error);
            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '❌ ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่'
            });
        }
    }

    /**
     * Handle betting postback
     */
    static async handleBettingPostback(event, client, postbackData) {
        const { number, amount } = postbackData;

        if (!number || !amount) {
            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '❌ ข้อมูลการแทงไม่ครบถ้วน'
            });
        }

        // Process betting (similar to text command)
        const userId = event.source.userId;

        try {
            const user = await MaxLottoAPI.getUserInfo(userId, 'line_id');

            if (!user) {
                return await client.replyMessage(event.replyToken, {
                    type: 'text',
                    text: '❌ กรุณาสมัครสมาชิกก่อน'
                });
            }

            const betData = {
                numbers: [{ number, amount }],
                lottery_type: 'government'
            };

            const result = await MaxLottoAPI.placeBet(user.id, betData);

            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: `✅ แทงหวยสำเร็จ!\n\n🎲 เลข: ${number}\n💰 จำนวน: ${amount} บาท\n🎫 บิล: ${result.bill_id}`
            });

        } catch (error) {
            console.error('Betting postback error:', error);
            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '❌ ไม่สามารถแทงหวยได้ กรุณาตรวจสอบยอดเงิน'
            });
        }
    }

    /**
     * Handle results postback
     */
    static async handleResultsPostback(event, client, postbackData) {
        const { date } = postbackData;

        try {
            const results = await MaxLottoAPI.getLotteryResults(date);
            const message = responses.createLotteryResultsMessage(results);

            return await client.replyMessage(event.replyToken, message);

        } catch (error) {
            console.error('Results postback error:', error);
            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '❌ ไม่สามารถดูผลรางวัลได้ในขณะนี้'
            });
        }
    }

    /**
     * Handle help postback
     */
    static async handleHelpPostback(event, client) {
        const helpText = `🎰 คำสั่งที่ใช้ได้:

📊 "ผลรางวัล" - ดูผลล่าสุด
👤 "สมัคร" - สมัครสมาชิก  
💰 "เครดิต" - ดูยอดเงิน
🎲 "แทง เลข จำนวน" - แทงหวย
📝 "ประวัติ" - ดูประวัติการแทง
📅 "งวด" - ดูงวดปัจจุบัน

ℹ️ พิมพ์ "ช่วย" เพื่อดูคำสั่งนี้อีกครั้ง`;

        return await client.replyMessage(event.replyToken, {
            type: 'text',
            text: helpText
        });
    }
}

module.exports = WebhookHandler;
