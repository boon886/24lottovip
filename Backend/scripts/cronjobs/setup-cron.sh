#!/bin/bash

# Setup Cron Job for Daily Lottery Creator
# เรียกใช้งานเวลา 04:00 น. ทุกวัน (เวลาไทย)

echo "🚀 Setting up Daily Lottery Creator Cronjob..."

# ตำแหน่งของสคริปต์
SCRIPT_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/daily-lottery-creator.js"
LOG_PATH="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/logs"

# สร้างโฟลเดอร์ logs ถ้ายังไม่มี
mkdir -p "$LOG_PATH"

echo "📍 Script path: $SCRIPT_PATH"
echo "📁 Log path: $LOG_PATH"

# ตรวจสอบว่าไฟล์สคริปต์มีอยู่หรือไม่
if [ ! -f "$SCRIPT_PATH" ]; then
    echo "❌ Error: Script file not found at $SCRIPT_PATH"
    exit 1
fi

# สร้าง cron entry
# 0 4 * * * = ทุกวันเวลา 04:00 น.
# เนื่องจากเซิร์ฟเวอร์อาจใช้ UTC เราจึงอาจต้องปรับเป็น 21:00 UTC (= 04:00 Thai)
CRON_ENTRY_THAI="0 4 * * * /usr/bin/node $SCRIPT_PATH >> $LOG_PATH/daily-lottery-creator.log 2>&1"
CRON_ENTRY_UTC="0 21 * * * /usr/bin/node $SCRIPT_PATH >> $LOG_PATH/daily-lottery-creator.log 2>&1"

echo ""
echo "⏰ Cron schedule options:"
echo "1. Thai timezone (04:00 Thai): $CRON_ENTRY_THAI"
echo "2. UTC timezone (21:00 UTC = 04:00 Thai): $CRON_ENTRY_UTC"
echo ""

# ตรวจสอบ crontab ปัจจุบัน
echo "📋 Current crontab entries:"
crontab -l 2>/dev/null || echo "No existing crontab found"

echo ""
echo "🔧 To install the cronjob, run one of these commands:"
echo ""
echo "For Thai timezone (if server uses Thai time):"
echo "echo '$CRON_ENTRY_THAI' | crontab -"
echo ""
echo "For UTC timezone (recommended for cloud servers):"
echo "echo '$CRON_ENTRY_UTC' | crontab -"
echo ""
echo "Or manually add to crontab:"
echo "crontab -e"
echo "Then add the line: $CRON_ENTRY_UTC"
echo ""

# สร้างไฟล์ helper สำหรับติดตั้ง
cat > "$LOG_PATH/install-cron.sh" << EOF
#!/bin/bash
# Auto-generated cron installation script

echo "Installing Daily Lottery Creator cronjob..."

# Use UTC time (21:00 UTC = 04:00 Thai)
(crontab -l 2>/dev/null; echo "$CRON_ENTRY_UTC") | crontab -

echo "✅ Cronjob installed successfully!"
echo "📋 Current crontab:"
crontab -l
EOF

chmod +x "$LOG_PATH/install-cron.sh"

echo "📝 Auto-installation script created at: $LOG_PATH/install-cron.sh"
echo "Run: bash $LOG_PATH/install-cron.sh to install the cronjob"
echo ""
echo "✅ Setup completed!"
