/**
 * Message Handler for LINE Bot
 * Handles all incoming text messages and provides lottery-related responses
 */

const { Ultra7API } = require('../config/ultra7-api');
const responses = require('../utils/responses');
const commands = require('../utils/commands');

class MessageHandler {

    /**
     * Main message handling function
     */
    static async handleMessage(event, client) {
        const { message, source } = event;
        const userId = source.userId;

        if (message.type !== 'text') {
            return this.handleNonTextMessage(event, client);
        }

        const text = message.text.trim().toLowerCase();
        console.log(`💬 Message from ${userId}: ${text}`);

        try {
            // Parse command
            const command = this.parseCommand(text);

            switch (command.action) {
                case 'help':
                    return await this.sendHelpMessage(event, client);

                case 'results':
                    return await this.sendLotteryResults(event, client, command.params);

                case 'register':
                    return await this.handleRegistration(event, client, command.params);

                case 'balance':
                    return await this.sendUserBalance(event, client);

                case 'bet':
                    return await this.handleBetting(event, client, command.params);

                case 'history':
                    return await this.sendBettingHistory(event, client);

                case 'periods':
                    return await this.sendCurrentPeriods(event, client);

                default:
                    return await this.sendDefaultResponse(event, client, text);
            }

        } catch (error) {
            console.error('Error handling message:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง')
            );
        }
    }

    /**
     * Parse user command
     */
    static parseCommand(text) {
        const parts = text.split(' ');
        const firstWord = parts[0].toLowerCase();

        // Command mappings
        const commandMap = {
            'help': 'help',
            'ช่วย': 'help',
            'คำสั่ง': 'help',

            'ผลรางวัล': 'results',
            'ผล': 'results',
            'results': 'results',

            'สมัคร': 'register',
            'register': 'register',

            'เครดิต': 'balance',
            'balance': 'balance',
            'เงิน': 'balance',

            'แทง': 'bet',
            'bet': 'bet',

            'ประวัติ': 'history',
            'history': 'history',

            'งวด': 'periods',
            'periods': 'periods'
        };

        return {
            action: commandMap[firstWord] || 'unknown',
            params: parts.slice(1),
            originalText: text
        };
    }

    /**
     * Send help message
     */
    static async sendHelpMessage(event, client) {
        const helpText = `🎰 คำสั่งที่ใช้ได้ในระบบ Max Lotto:

📊 ดูผลรางวัล:
• "ผลรางวัล" - ดูผลล่าสุด
• "ผล วันที่" - ดูผลตามวันที่

👤 ข้อมูลผู้ใช้:
• "สมัคร" - สมัครสมาชิก
• "เครดิต" - ดูยอดเงิน
• "ประวัติ" - ดูประวัติการแทง

🎲 การแทงหวย:
• "แทง เลข จำนวนเงิน" - แทงหวย
• "งวด" - ดูงวดปัจจุบัน

ℹ️ "ช่วย" - ดูคำสั่งทั้งหมด`;

        return await client.replyMessage(event.replyToken, {
            type: 'text',
            text: helpText
        });
    }

    /**
     * Send lottery results
     */
    static async sendLotteryResults(event, client, params) {
        try {
            const date = params.length > 0 ? params[0] : null;
            const results = await MaxLottoAPI.getLotteryResults(date);

            const message = responses.createLotteryResultsMessage(results);
            return await client.replyMessage(event.replyToken, message);

        } catch (error) {
            console.error('Error fetching lottery results:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('ไม่สามารถดูผลรางวัลได้ในขณะนี้')
            );
        }
    }

    /**
     * Handle user registration
     */
    static async handleRegistration(event, client, params) {
        try {
            const userId = event.source.userId;

            // Get user profile from LINE
            const profile = await client.getProfile(userId);

            const userData = {
                line_id: userId,
                display_name: profile.displayName,
                picture_url: profile.pictureUrl,
                status_message: profile.statusMessage
            };

            const result = await MaxLottoAPI.registerUser(userData);

            const welcomeText = `🎉 สมัครสมาชิกสำเร็จ!

👤 ชื่อ: ${profile.displayName}
🆔 LINE ID: ${userId}

ตอนนี้คุณสามารถใช้งานระบบ Max Lotto ได้แล้ว
พิมพ์ "ช่วย" เพื่อดูคำสั่งทั้งหมด`;

            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: welcomeText
            });

        } catch (error) {
            console.error('Error registering user:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่อีกครั้ง')
            );
        }
    }

    /**
     * Send user balance
     */
    static async sendUserBalance(event, client) {
        try {
            const userId = event.source.userId;
            const user = await MaxLottoAPI.getUserInfo(userId, 'line_id');

            if (!user) {
                return await client.replyMessage(event.replyToken,
                    responses.createErrorMessage('กรุณาสมัครสมาชิกก่อน พิมพ์ "สมัคร"')
                );
            }

            const balance = await MaxLottoAPI.getUserBalance(user.id);

            const balanceText = `💰 ยอดเงินของคุณ

💳 เครดิตปัจจุบัน: ${balance.amount.toLocaleString()} บาท
📅 อัพเดทล่าสุด: ${new Date(balance.updated_at).toLocaleString('th-TH')}

💡 สามารถแทงหวยได้โดยพิมพ์: "แทง เลข จำนวนเงิน"`;

            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: balanceText
            });

        } catch (error) {
            console.error('Error fetching balance:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('ไม่สามารถดูยอดเงินได้ในขณะนี้')
            );
        }
    }

    /**
     * Handle betting
     */
    static async handleBetting(event, client, params) {
        if (params.length < 2) {
            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: '❌ รูปแบบไม่ถูกต้อง\n\nใช้: "แทง เลข จำนวนเงิน"\nตัวอย่าง: "แทง 123 100"'
            });
        }

        try {
            const userId = event.source.userId;
            const number = params[0];
            const amount = parseInt(params[1]);

            if (isNaN(amount) || amount <= 0) {
                return await client.replyMessage(event.replyToken, {
                    type: 'text',
                    text: '❌ จำนวนเงินไม่ถูกต้อง กรุณาใส่ตัวเลขเท่านั้น'
                });
            }

            const user = await MaxLottoAPI.getUserInfo(userId, 'line_id');

            if (!user) {
                return await client.replyMessage(event.replyToken,
                    responses.createErrorMessage('กรุณาสมัครสมาชิกก่อน พิมพ์ "สมัคร"')
                );
            }

            const betData = {
                numbers: [{ number, amount }],
                lottery_type: 'government'
            };

            const result = await MaxLottoAPI.placeBet(user.id, betData);

            const confirmText = `✅ แทงหวยสำเร็จ!

🎲 เลข: ${number}
💰 จำนวน: ${amount.toLocaleString()} บาท
🎫 เลขที่บิล: ${result.bill_id}
📅 งวดวันที่: ${result.lottery_date}

🍀 ขอให้โชคดี!`;

            return await client.replyMessage(event.replyToken, {
                type: 'text',
                text: confirmText
            });

        } catch (error) {
            console.error('Error placing bet:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('ไม่สามารถแทงหวยได้ กรุณาตรวจสอบยอดเงินและลองใหม่')
            );
        }
    }

    /**
     * Send betting history
     */
    static async sendBettingHistory(event, client) {
        try {
            const userId = event.source.userId;
            const user = await MaxLottoAPI.getUserInfo(userId, 'line_id');

            if (!user) {
                return await client.replyMessage(event.replyToken,
                    responses.createErrorMessage('กรุณาสมัครสมาชิกก่อน พิมพ์ "สมัคร"')
                );
            }

            const bets = await MaxLottoAPI.getUserBets(user.id, 5);

            if (bets.length === 0) {
                return await client.replyMessage(event.replyToken, {
                    type: 'text',
                    text: '📝 ยังไม่มีประวัติการแทงหวย\n\nเริ่มแทงได้โดยพิมพ์: "แทง เลข จำนวนเงิน"'
                });
            }

            const message = responses.createBettingHistoryMessage(bets);
            return await client.replyMessage(event.replyToken, message);

        } catch (error) {
            console.error('Error fetching betting history:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('ไม่สามารถดูประวัติได้ในขณะนี้')
            );
        }
    }

    /**
     * Send current periods
     */
    static async sendCurrentPeriods(event, client) {
        try {
            const periods = await MaxLottoAPI.getCurrentPeriods();
            const message = responses.createPeriodsMessage(periods);

            return await client.replyMessage(event.replyToken, message);

        } catch (error) {
            console.error('Error fetching periods:', error);
            return await client.replyMessage(event.replyToken,
                responses.createErrorMessage('ไม่สามารถดูข้อมูลงวดได้ในขณะนี้')
            );
        }
    }

    /**
     * Handle non-text messages
     */
    static async handleNonTextMessage(event, client) {
        const messageType = event.message.type;

        let responseText;
        switch (messageType) {
            case 'sticker':
                responseText = '😊 ขอบคุณสำหรับสติ๊กเกอร์! พิมพ์ "ช่วย" เพื่อดูคำสั่งที่ใช้ได้';
                break;
            case 'image':
                responseText = '🖼️ ได้รับรูปภาพแล้ว! สำหรับการใช้งานระบบหวย พิมพ์ "ช่วย"';
                break;
            default:
                responseText = '📱 ระบบรองรับข้อความเท่านั้น พิมพ์ "ช่วย" เพื่อดูคำสั่งที่ใช้ได้';
        }

        return await client.replyMessage(event.replyToken, {
            type: 'text',
            text: responseText
        });
    }

    /**
     * Send default response for unknown commands
     */
    static async sendDefaultResponse(event, client, text) {
        const responseText = `❓ ไม่เข้าใจคำสั่ง "${text}"

พิมพ์ "ช่วย" เพื่อดูคำสั่งทั้งหมด หรือลองใช้:
• "ผลรางวัล" - ดูผลหวย
• "สมัคร" - สมัครสมาชิก  
• "เครดิต" - ดูยอดเงิน`;

        return await client.replyMessage(event.replyToken, {
            type: 'text',
            text: responseText
        });
    }
}

module.exports = MessageHandler;
