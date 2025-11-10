# TypeScript Setup Guide

## Linter Errors/Warnings

### Warning: "Failed to write the global types file"

Warning นี้จะหายไปเมื่อ:

1. **รัน `nuxt prepare`** เพื่อสร้าง `.nuxt` directory:
   ```bash
   cd agent/frontend
   npm run postinstall
   # หรือ
   npx nuxt prepare
   ```

2. **หรือรัน `npm run dev`** ซึ่งจะสร้าง `.nuxt` directory อัตโนมัติ:
   ```bash
   cd agent/frontend
   npm run dev
   ```

3. **Restart Vue Language Server** ใน VS Code:
   - กด `Ctrl+Shift+P` (หรือ `Cmd+Shift+P` บน Mac)
   - พิมพ์ "Vue: Restart Vue server"
   - หรือ "TypeScript: Restart TS server"

## TypeScript Configuration

ไฟล์ `tsconfig.json` ถูกตั้งค่าให้รองรับ:
- Nuxt auto-imports (ref, computed, watch, etc.)
- Path aliases (~/*, @/*)
- Vue 3 components
- TypeScript strict mode (disabled for compatibility)

## Auto-imported Functions

Functions เหล่านี้ถูก auto-import โดย Nuxt และไม่ต้อง import เอง:
- Vue composables: `ref`, `computed`, `reactive`, `watch`, `inject`, `provide`, `nextTick`
- Nuxt composables: `useRoute`, `useRouter`, `useI18n`, `useHead`, `useTemplateRef`
- Pinia stores: `useLottoStore`, `useMemberStore`, `useAgentStore`, `useAuth`
- Axios: `axios`
- VueUse: `until`, `invoke`

## Types

Types ถูก declare ใน `app/types/index.d.ts`:
- `IUserPayRate`, `IUserPayRateLotto`
- `IMember`, `IAgent`, `IUser`
- `ILotto`, `ILottoCategory`
- และอื่นๆ

