# Debugging Guide - PayRate Component

## TypeScript Errors

TypeScript errors ที่เห็นใน IDE เป็นเรื่องปกติใน Nuxt projects และจะหายไปเมื่อ:

1. รัน `npm run dev` หรือ `pnpm dev` เพื่อให้ Nuxt generate types
2. หรือรัน `nuxt prepare` เพื่อสร้าง `.nuxt` directory

## Logging ที่เพิ่มเข้ามา

### PayRate Component
- `[PayRate Component]` - Logs จาก PayRate.vue component
- แสดงข้อมูล: member data, payRates, selectedLotto, save operations

### Member Player Page
- `[Member Player Page]` - Logs จาก parent page
- แสดงข้อมูล: member ID, member lookup, fetch operations

### Stores
- `[LottoStore]` - Logs จาก lotto store (fetchPayRates)
- `[MemberStore]` - Logs จาก member store (fetchMembers)
- `[AgentStore]` - Logs จาก agent store (fetchAgents)

## วิธีตรวจสอบ

1. เปิด Browser Developer Console (F12)
2. ไปที่หน้า `/member/player/[id]`
3. ดู logs ที่ขึ้นต้นด้วย emoji:
   - 🔍 = Initialization
   - 📊 = Data information
   - 🔄 = Processing/Computing
   - ✅ = Success
   - ⚠️ = Warning
   - ❌ = Error

## API Endpoints ที่ใช้

- `/api/payrate/default` - ดึง default pay rates (ใช้ใน SelectPayRate)
- `/api/member/sub` - ดึง members ทั้งหมด
- `/api/agent/sub` - ดึง agents ทั้งหมด
- `/api/member/:id/payrate` - อัปเดต payRates ของ member
- `/api/member/:id/copy-payrate` - คัดลอก payRate จาก lotto หนึ่งไปยัง lotto อื่นๆ

