# 📜 Frontend Rules (Borrow-Web)

> เอกสารฉบับเต็มและมาตรฐานการพัฒนา ดูได้ที่: [CODING_RULES.md](file:///Users/sommoi/Documents/Developed/SommiDEV/Nodejs/Nestjs/borrow-cmm-folder/Borrow-Web/CODING_RULES.md)

---

## สรุปกฎสำคัญ (Key Rules Quick Reference)

1. **โครงสร้าง Feature (`src/feature/<name>/`)**:
   - `hooks/`: สำหรับ `useQuery` (ดึงข้อมูล) เท่านั้น
   - `server/`: สำหรับ `useMutation` (บันทึก/แก้ไข/ลบ และ Optimistic Updates) เท่านั้น
   - `components/`: สำหรับ UI Component ของ Feature นั้นๆ
2. **TanStack Query Key**:
   - Sub-items (เช่น `equipmentTags`) ที่ฝังอยู่ในข้อมูลหลัก ให้ใช้ `queryKey: ["equipment"]` ร่วมกับแม่ เพื่อให้ Cache และ Invalidation ซิงค์กัน
3. **Optimistic Update**:
   - ต้องทำ Snapshot ข้อมูลเดิมใน `onMutate` เสมอ
   - กู้คืนข้อมูล (Rollback) ใน `onError`
   - สั่ง `invalidateQueries` ใน `onSettled`
4. **Form & Validation**:
   - ใช้ `react-hook-form` ร่วมกับ `zod` (`@hookform/resolvers/zod`)
   - Schema อยู่ใน `src/schemas/` เท่านั้น ห้ามเขียน inline
5. **State ตาราง & ตัวกรอง**:
   - ค่า Page, Search, Filter, Sort ต้องเก็บไว้ใน **URL Search Params** เสมอ
6. **API Client**:
   - เรียกผ่าน `api` จาก `@/lib/axios` เท่านั้น เพื่อให้ระบบ Auto Refresh Token (401) ทำงานถูกต้อง
7. **TypeScript & Path Alias**:
   - ใช้ Alias `@/...` เสมอ ห้ามใช้ relative path ถอยหลังยาวๆ
   - ห้ามใช้ `any` โดยไม่จำเป็น ให้กำหนด Type ไว้ที่ `src/types/`

8. **ClassName**: class คงที่ใช้ `className="..."` โดยตรง ใช้ `cn(...)` เฉพาะเมื่อมีเงื่อนไขหรือรวม class จากหลายแหล่ง และลบ import เมื่อไม่ได้ใช้
