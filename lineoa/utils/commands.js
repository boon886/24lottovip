/**
 * Command Utils for LINE Bot
 * Handles command parsing and validation
 */

class CommandUtils {

    /**
     * Available commands and their aliases
     */
    static get COMMANDS() {
        return {
            HELP: ['help', 'ช่วย', 'คำสั่ง', 'menu', 'เมนู'],
            RESULTS: ['ผลรางวัล', 'ผล', 'results', 'lottery', 'หวย'],
            REGISTER: ['สมัคร', 'register', 'signup', 'join'],
            BALANCE: ['เครดิต', 'balance', 'เงิน', 'credit', 'ยอด'],
            BET: ['แทง', 'bet', 'play', 'เล่น'],
            HISTORY: ['ประวัติ', 'history', 'hist', 'รายการ'],
            PERIODS: ['งวด', 'periods', 'period', 'รอบ'],
            PROFILE: ['โปรไฟล์', 'profile', 'ข้อมูล', 'info'],
            CANCEL: ['ยกเลิก', 'cancel', 'stop', 'หยุด']
        };
    }

    /**
     * Parse user input into command and parameters
     */
    static parseCommand(text) {
        if (!text || typeof text !== 'string') {
            return { action: 'unknown', params: [], originalText: text };
        }

        const cleanText = text.trim().toLowerCase();
        const parts = cleanText.split(/\s+/);
        const firstWord = parts[0];

        // Find matching command
        let action = 'unknown';
        for (const [commandType, aliases] of Object.entries(this.COMMANDS)) {
            if (aliases.includes(firstWord)) {
                action = commandType.toLowerCase();
                break;
            }
        }

        return {
            action,
            params: parts.slice(1),
            originalText: text.trim(),
            cleanText
        };
    }

    /**
     * Validate betting command
     */
    static validateBetCommand(params) {
        if (params.length < 2) {
            return {
                valid: false,
                error: 'รูปแบบไม่ถูกต้อง\nใช้: "แทง เลข จำนวนเงิน"\nตัวอย่าง: "แทง 123 100"'
            };
        }

        const number = params[0];
        const amount = params[1];

        // Validate number format
        if (!/^\d{2,6}$/.test(number)) {
            return {
                valid: false,
                error: 'เลขหวยไม่ถูกต้อง\nกรุณาใส่เลข 2-6 หลัก เช่น 12, 123, 1234'
            };
        }

        // Validate amount
        const betAmount = parseInt(amount);
        if (isNaN(betAmount) || betAmount <= 0) {
            return {
                valid: false,
                error: 'จำนวนเงินไม่ถูกต้อง\nกรุณาใส่ตัวเลขที่มากกว่า 0'
            };
        }

        if (betAmount < 1) {
            return {
                valid: false,
                error: 'จำนวนเงินขั้นต่ำ 1 บาท'
            };
        }

        if (betAmount > 100000) {
            return {
                valid: false,
                error: 'จำนวนเงินสูงสุด 100,000 บาทต่อรายการ'
            };
        }

        return {
            valid: true,
            number: number,
            amount: betAmount
        };
    }

    /**
     * Get command suggestions based on partial input
     */
    static getCommandSuggestions(text) {
        if (!text) return [];

        const cleanText = text.toLowerCase().trim();
        const suggestions = [];

        for (const [commandType, aliases] of Object.entries(this.COMMANDS)) {
            const matchingAliases = aliases.filter(alias =>
                alias.includes(cleanText) || cleanText.includes(alias)
            );

            if (matchingAliases.length > 0) {
                suggestions.push({
                    command: commandType.toLowerCase(),
                    alias: matchingAliases[0],
                    description: this.getCommandDescription(commandType.toLowerCase())
                });
            }
        }

        return suggestions;
    }

    /**
     * Get description for command
     */
    static getCommandDescription(command) {
        const descriptions = {
            help: 'แสดงคำสั่งทั้งหมด',
            results: 'ดูผลรางวัลหวย',
            register: 'สมัครสมาชิก',
            balance: 'ดูยอดเงิน',
            bet: 'แทงหวย',
            history: 'ดูประวัติการแทง',
            periods: 'ดูงวดปัจจุบัน',
            profile: 'ดูข้อมูลส่วนตัว',
            cancel: 'ยกเลิกคำสั่ง'
        };

        return descriptions[command] || 'ไม่ทราบคำอธิบาย';
    }

    /**
     * Create help text with all available commands
     */
    static createHelpText() {
        return `🎰 คำสั่งที่ใช้ได้ในระบบ Max Lotto:

📊 ดูผลรางวัล:
• "ผลรางวัล" - ดูผลล่าสุด
• "ผล วันที่" - ดูผลตามวันที่

👤 ข้อมูลผู้ใช้:
• "สมัคร" - สมัครสมาชิก
• "เครดิต" - ดูยอดเงิน
• "ประวัติ" - ดูประวัติการแทง
• "โปรไฟล์" - ดูข้อมูลส่วนตัว

🎲 การแทงหวย:
• "แทง เลข จำนวนเงิน" - แทงหวย
• "งวด" - ดูงวดปัจจุบัน

ℹ️ "ช่วย" - ดูคำสั่งทั้งหมด

💡 ตัวอย่างการใช้งาน:
• "แทง 123 100" - แทงเลข 123 จำนวน 100 บาท
• "ผล 01/01/2024" - ดูผลวันที่ 1 มกราคม 2024`;
    }

    /**
     * Validate date format for results command
     */
    static validateDateFormat(dateString) {
        if (!dateString) {
            return { valid: true, date: null }; // No date means latest results
        }

        // Support various date formats
        const dateFormats = [
            /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
            /^\d{1,2}\/\d{1,2}\/\d{4}$/, // D/M/YYYY
            /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
            /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
        ];

        const isValidFormat = dateFormats.some(format => format.test(dateString));

        if (!isValidFormat) {
            return {
                valid: false,
                error: 'รูปแบบวันที่ไม่ถูกต้อง\nใช้: DD/MM/YYYY เช่น 01/01/2024'
            };
        }

        return {
            valid: true,
            date: dateString
        };
    }

    /**
     * Check if command requires authentication
     */
    static requiresAuth(command) {
        const authRequiredCommands = ['balance', 'bet', 'history', 'profile'];
        return authRequiredCommands.includes(command);
    }

    /**
     * Check if command can be used in groups
     */
    static allowedInGroups(command) {
        const groupAllowedCommands = ['help', 'results', 'periods'];
        return groupAllowedCommands.includes(command);
    }

    /**
     * Get rate limiting info for command
     */
    static getRateLimit(command) {
        const rateLimits = {
            bet: { requests: 10, window: 60000 }, // 10 bets per minute
            results: { requests: 20, window: 60000 }, // 20 results per minute
            balance: { requests: 30, window: 60000 }, // 30 balance checks per minute
            default: { requests: 100, window: 60000 } // 100 requests per minute for others
        };

        return rateLimits[command] || rateLimits.default;
    }

    /**
     * Create command usage examples
     */
    static getUsageExamples(command) {
        const examples = {
            bet: [
                'แทง 123 100',
                'แทง 45 50',
                'แทง 9876 200'
            ],
            results: [
                'ผลรางวัล',
                'ผล 01/01/2024',
                'ผล 15/12/2023'
            ],
            help: [
                'ช่วย',
                'help',
                'คำสั่ง'
            ]
        };

        return examples[command] || [];
    }
}

module.exports = CommandUtils;
