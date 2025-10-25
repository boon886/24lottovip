/**
 * Response Utils for LINE Bot
 * Creates formatted messages for different types of responses
 */

const moment = require('moment');

class ResponseUtils {

    /**
     * Create lottery results message
     */
    static createLotteryResultsMessage(results) {
        if (!results || !results.data) {
            return {
                type: 'text',
                text: '❌ ไม่พบข้อมูลผลรางวัล'
            };
        }

        const { date, numbers, period } = results.data;

        let resultText = `🎰 ผลรางวัลหวยรัฐบาล\n📅 งวดวันที่: ${moment(date).format('DD/MM/YYYY')}\n\n`;

        if (numbers) {
            if (numbers.first) {
                resultText += `🥇 รางวัลที่ 1: ${numbers.first}\n`;
            }

            if (numbers.near_first && numbers.near_first.length > 0) {
                resultText += `🥈 ใกล้เคียงรางวัลที่ 1: ${numbers.near_first.join(', ')}\n`;
            }

            if (numbers.second && numbers.second.length > 0) {
                resultText += `🥉 รางวัลที่ 2: ${numbers.second.join(', ')}\n`;
            }

            if (numbers.third && numbers.third.length > 0) {
                resultText += `🎖️ รางวัลที่ 3: ${numbers.third.join(', ')}\n`;
            }

            if (numbers.fourth && numbers.fourth.length > 0) {
                resultText += `🏅 รางวัลที่ 4: ${numbers.fourth.join(', ')}\n`;
            }

            if (numbers.fifth && numbers.fifth.length > 0) {
                resultText += `🎗️ รางวัลที่ 5: ${numbers.fifth.join(', ')}\n`;
            }

            if (numbers.front_3 && numbers.front_3.length > 0) {
                resultText += `🔢 3 ตัวหน้า: ${numbers.front_3.join(', ')}\n`;
            }

            if (numbers.back_3 && numbers.back_3.length > 0) {
                resultText += `🔢 3 ตัวหลัง: ${numbers.back_3.join(', ')}\n`;
            }

            if (numbers.back_2 && numbers.back_2.length > 0) {
                resultText += `🔢 2 ตัวหลัง: ${numbers.back_2.join(', ')}\n`;
            }
        }

        resultText += `\n🍀 ขอแสดงความยินดีกับผู้ถูกรางวัล!\n\n💡 พิมพ์ "แทง เลข จำนวน" เพื่อแทงงวดถัดไป`;

        return {
            type: 'text',
            text: resultText
        };
    }

    /**
     * Create betting history message
     */
    static createBettingHistoryMessage(bets) {
        if (!bets || bets.length === 0) {
            return {
                type: 'text',
                text: '📝 ยังไม่มีประวัติการแทงหวย'
            };
        }

        let historyText = `📝 ประวัติการแทงหวย (${bets.length} รายการล่าสุด)\n\n`;

        bets.forEach((bet, index) => {
            const date = moment(bet.created_at).format('DD/MM/YY HH:mm');
            const status = this.getBetStatusEmoji(bet.status);

            historyText += `${index + 1}. ${status} ${bet.numbers || bet.number}\n`;
            historyText += `   💰 ${bet.amount} บาท | 📅 ${date}\n`;
            historyText += `   🎫 บิล: ${bet.bill_id || bet.id}\n\n`;
        });

        historyText += `💡 พิมพ์ "แทง เลข จำนวน" เพื่อแทงงวดใหม่`;

        return {
            type: 'text',
            text: historyText
        };
    }

    /**
     * Create periods message
     */
    static createPeriodsMessage(periods) {
        if (!periods || periods.length === 0) {
            return {
                type: 'text',
                text: '❌ ไม่พบข้อมูลงวดปัจจุบัน'
            };
        }

        let periodsText = `📅 งวดปัจจุบัน\n\n`;

        periods.forEach((period) => {
            const lotteryDate = moment(period.lottery_date).format('DD/MM/YYYY');
            const closeDate = moment(period.close_date).format('DD/MM/YYYY HH:mm');
            const isOpen = moment().isBefore(moment(period.close_date));

            periodsText += `🎰 ${period.lottery_type_name || 'หวยรัฐบาล'}\n`;
            periodsText += `📅 ออกรางวัล: ${lotteryDate}\n`;
            periodsText += `⏰ ปิดรับ: ${closeDate}\n`;
            periodsText += `🔔 สถานะ: ${isOpen ? '🟢 เปิดรับแทง' : '🔴 ปิดรับแทงแล้ว'}\n\n`;
        });

        periodsText += `💡 พิมพ์ "แทง เลข จำนวน" เพื่อแทงหวย`;

        return {
            type: 'text',
            text: periodsText
        };
    }

    /**
     * Create error message
     */
    static createErrorMessage(message) {
        return {
            type: 'text',
            text: `❌ ${message}\n\n💡 พิมพ์ "ช่วย" หากต้องการความช่วยเหลือ`
        };
    }

    /**
     * Create success message
     */
    static createSuccessMessage(message) {
        return {
            type: 'text',
            text: `✅ ${message}`
        };
    }

    /**
     * Create flex message template
     */
    static createFlexMessage(altText, contents) {
        return {
            type: 'flex',
            altText: altText,
            contents: contents
        };
    }

    /**
     * Create quick reply buttons
     */
    static createQuickReply(items) {
        return {
            type: 'text',
            text: 'เลือกคำสั่งที่ต้องการ:',
            quickReply: {
                items: items.map(item => ({
                    type: 'action',
                    action: {
                        type: 'message',
                        label: item.label,
                        text: item.text
                    }
                }))
            }
        };
    }

    /**
     * Create lottery numbers flex card
     */
    static createLotteryNumbersCard(results) {
        const { date, numbers } = results.data;

        const contents = {
            type: 'bubble',
            header: {
                type: 'box',
                layout: 'vertical',
                contents: [
                    {
                        type: 'text',
                        text: '🎰 ผลรางวัลหวยรัฐบาล',
                        weight: 'bold',
                        size: 'lg',
                        color: '#1DB446'
                    },
                    {
                        type: 'text',
                        text: moment(date).format('DD MMMM YYYY'),
                        size: 'sm',
                        color: '#666666'
                    }
                ]
            },
            body: {
                type: 'box',
                layout: 'vertical',
                contents: []
            }
        };

        // Add prize numbers
        if (numbers.first) {
            contents.body.contents.push({
                type: 'box',
                layout: 'horizontal',
                contents: [
                    {
                        type: 'text',
                        text: '🥇 รางวัลที่ 1',
                        size: 'sm',
                        flex: 2
                    },
                    {
                        type: 'text',
                        text: numbers.first,
                        size: 'lg',
                        weight: 'bold',
                        color: '#FF5551',
                        flex: 3,
                        align: 'end'
                    }
                ],
                margin: 'md'
            });
        }

        return this.createFlexMessage('ผลรางวัลหวยรัฐบาล', contents);
    }

    /**
     * Get bet status emoji
     */
    static getBetStatusEmoji(status) {
        const statusMap = {
            'pending': '⏳',
            'confirmed': '✅',
            'cancelled': '❌',
            'won': '🎉',
            'lost': '😢',
            'draw': '🤝'
        };

        return statusMap[status] || '❓';
    }

    /**
     * Format number with commas
     */
    static formatNumber(number) {
        return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }

    /**
     * Create confirmation message with buttons
     */
    static createConfirmationMessage(text, confirmData, cancelData) {
        return {
            type: 'template',
            altText: text,
            template: {
                type: 'confirm',
                text: text,
                actions: [
                    {
                        type: 'postback',
                        label: 'ยืนยัน',
                        data: JSON.stringify(confirmData)
                    },
                    {
                        type: 'postback',
                        label: 'ยกเลิก',
                        data: JSON.stringify(cancelData)
                    }
                ]
            }
        };
    }

    /**
     * Create button template
     */
    static createButtonTemplate(text, buttons) {
        return {
            type: 'template',
            altText: text,
            template: {
                type: 'buttons',
                text: text,
                actions: buttons.map(button => ({
                    type: button.type || 'message',
                    label: button.label,
                    text: button.text || button.label,
                    data: button.data
                }))
            }
        };
    }
}

module.exports = ResponseUtils;
