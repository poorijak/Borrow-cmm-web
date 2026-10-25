# 📜 Frontend Coding Standards & Development Guide (Borrow-Web)

เอกสารนี้รวบรวมมาตรฐานการเขียนโค้ด (Coding Rules), สถาปัตยกรรม (Architecture), รูปแบบการจัดการข้อมูล (State & Data Fetching), และข้อกำหนดในการพัฒนาสำหรับโปรเจกต์ **Borrow-Web**

---

## 🏗️ Architecture & Tech Stack Overview

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, React 19, TypeScript)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + PostCSS + CSS Variables
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) (สร้างบน Radix UI Primitives)
- **Data Fetching & Cache**: [TanStack Query v5](https://tanstack.com/query) (React Query)
- **Table Management**: [TanStack Table v8](https://tanstack.com/table) (`@tanstack/react-table`)
- **Form & Validation**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) (`@hookform/resolvers/zod`)
- **HTTP Client**: [Axios](https://axios-http.com/) (`src/lib/axios.ts`) พร้อม Auto Token Refresh เมื่อเจอ 401
- **Icons**: Iconify (`@iconify/react`) และ Lucide React (`lucide-react`)
- **Notification**: [Sonner](https://sonner.emilkowal.ski/) (`toast`)
- **Route Guard**: Next.js `middleware.ts` ตรวจสอบ JWT Cookie (`accessToken`, `refreshToken`) ด้วย `jose`

---

## 📂 Project Structure (Feature-Driven Architecture)

โปรเจกต์จัดโครงสร้างแบบ **Feature-Driven Design** เพื่อแยกการทำงานตาม Domain ของแต่ละฟังก์ชัน:

```text
Borrow-Web/
├── src/
│   ├── app/                      # Next.js App Router (Routes & Layouts)
│   │   ├── (auth)/auth/          # หน้า Login / Signin
│   │   ├── (main)/               # หน้าหลักของผู้ใช้งานทั่วไป (Student/User)
│   │   └── admin/                # หน้าแดชบอร์ดและการจัดการของ Admin
│   ├── feature/                  # โฟลเดอร์ของแต่ละ Feature (หัวใจหลักของ Business Logic)
│   │   ├── <feature-name>/       # เช่น equipment, laboratory, users, checkout
│   │   │   ├── components/       # UI Components เฉพาะของ Feature นั้น (List, Modal, Card)
│   │   │   ├── hooks/            # useQuery (Read data) และ Custom State Hooks
│   │   │   └── server/           # useMutation (Write/Update/Delete data & Optimistic Updates)
│   │   └── admin/                # Features เฉพาะฝั่ง Admin
│   │       ├── equipment/
│   │       ├── equipmentCategory/
│   │       ├── subCategory/
│   │       └── ...
│   ├── components/
│   │   ├── ui/                   # Base UI Components จาก Shadcn (Button, Card, Table, Dialog)
│   │   └── shared/               # Reusable Components กลาง (DataTable, FormInput, Modal, DropdownStatus)
│   ├── schemas/                  # Zod Schemas สำหรับ Form Validation (สอดคล้องกับ Backend)
│   ├── types/                    # TypeScript Types, Interfaces, และ Enums
│   ├── lib/                      # Utilities (`utils.ts` สำหรับ `cn()`, `axios.ts`)
│   ├── provider/                 # Context Providers (QueryProvider, ThemeProvider)
│   └── middleware.ts             # Auth Guard ตรวจจับ Role และการเข้าถึงหน้าเว็บ
```

---

## 🎯 กฎสำคัญในการเขียนโค้ด (Frontend Coding Rules)

### 1. การแบ่งแยก `hooks/` และ `server/` ใน Feature
เพื่อความเป็นระเบียบและสอดคล้องกันทั้งโปรเจกต์:
- **`hooks/`**: ใช้สำหรับ **ดึงข้อมูล (Read Data)** ด้วย `useQuery` เท่านั้น เช่น `useGetEquipments`, `useGetCategories`
- **`server/`**: ใช้สำหรับ **แก้ไขข้อมูล (Mutation / Write / Delete)** ด้วย `useMutation` เท่านั้น เช่น `useUpdateStatus`, `useDeleteEquipment`, `useUpsertEquipment`

### 2. การจัดการ Query Key ใน TanStack Query
- ตั้งชื่อ Query Key ให้เป็นมาตรฐาน เช่น:
  - รายการ: `["equipment", page, filter, search]`
  - หมวดหมู่: `["categories"]`
  - รายละเอียดเดี่ยว: `["equipment", id]`
- **Sub-item หรือ Tag ที่ฝังอยู่ในข้อมูลหลัก**: ให้ใช้ Query Key เดียวกันกับแม่ (เช่น `["equipment"]`) เพื่อให้การอัปเดตและ Invalidate ข้อมูลเกิดขึ้นที่เดียวกัน

### 3. การทำ Optimistic Update อย่างถูกต้อง
เมื่อต้องการให้ UI ตอบสนองทันที (0 วินาที) ก่อนที่ API จะตอบกลับ:
```typescript
export const useUpdateItemStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }) => {
      const { data } = await api.patch(`/items/${id}/status`, { status });
      return data;
    },
    // 1. Snapshot ข้อมูลเดิม และแก้ไข Cache ล่วงหน้าทันที
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ["items"] });
      const prevData = queryClient.getQueriesData({ queryKey: ["items"] });

      queryClient.setQueriesData({ queryKey: ["items"] }, (old: any) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((item: any) =>
            item.id === variables.id ? { ...item, status: variables.status } : item
          ),
        };
      });

      return { prevData };
    },
    // 2. Rollback ข้อมูลกลับ หากหลังบ้านพังหรือเกิด Error
    onError: (err, variables, context) => {
      if (context?.prevData) {
        context.prevData.forEach(([key, old]) => queryClient.setQueryData(key, old));
      }
      toast.error(err.message || "เกิดข้อผิดพลาด");
    },
    // 3. Invalidate ข้อมูลที่เกี่ยวข้องเมื่อเสร็จสิ้น
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
    },
  });
};
```

### 4. การจัดการ Form & Validation
- ฟอร์มทุกตัวต้องใช้ **React Hook Form** ร่วมกับ **Zod Resolver** (`@hookform/resolvers/zod`)
- Zod Schema ต้องวางไว้ที่ `src/schemas/` เสมอ ห้ามเขียน inline ใน Component
- ข้อความแจ้งเตือน Validation (Zod Message) ต้องเป็นภาษาไทยที่สุภาพและเข้าใจง่าย

### 5. URL Search Params สำหรับ Table State (Filters & Pagination)
- ข้อมูลจำพวก **Page, Search, Category Filter, Sort** ในหน้าตาราง ต้องซิงค์กับ **URL Search Params** เสมอ
- ข้อดี: ผู้ใช้สามารถ Copy Link, กด Refresh, หรือกดปุ่ม Back ของเบราว์เซอร์ แล้วข้อมูลยังคงอยู่หน้าเดิม
- ใช้ `useSearchParams()`, `usePathname()`, และ `router.push()`

### 6. การจัดการ HTTP Client (Axios)
- เรียก API ผ่าน `api` จาก `@/lib/axios` เสมอ (ห้ามใช้ `fetch` หรือสร้าง `axios.create` ซ้ำซ้อน)
- ตัว `api` ใน `axios.ts` มี Interceptor ที่จัดการ Refresh Token ให้อัตโนมัติเมื่อเจอรหัส 401
- ใน Client Component เส้นทาง API จะถูก Rewrite ผ่าน Next.js Proxy (`/api/...`) อัตโนมัติ

### 7. Styling & ClassName Convention
- ถ้า class เป็น string คงที่ ให้ใช้ `className="..."` โดยตรง ไม่ต้องครอบด้วย `cn(...)`
- ใช้ `cn(...)` จาก `@/lib/utils` เมื่อมี class แบบมีเงื่อนไข หรือรวม class จากหลายแหล่ง เช่น `className` ที่รับผ่าน props เพื่อจัดการ Tailwind class ที่ทับซ้อนกัน
- ลบ import `cn` เมื่อไฟล์ไม่มีจุดที่ต้องใช้งานแล้ว
- ห้ามเขียน Inline Style ยกเว้นเป็น Dynamic Style ที่กำหนดค่าสีเฉพาะเจาะจงมาจาก Config (เช่น สีพื้นหลังของ Status Badge)
- รองรับ Responsive Design (Mobile-First หรือ Breakpoints `sm:`, `md:`, `lg:`)

### 8. TypeScript & Strict Typing
- ห้ามใช้ `any` ในจุดที่ไม่จำเป็น ให้สร้าง Type/Interface ไว้ที่ `src/types/`
- ใช้ Path Alias `@/...` สำหรับทุกการ Import จาก `src/` เสมอ (ห้ามใช้ Relative Path ถอยหลังยาวๆ เช่น `../../../../`)

---

## 📋 Checklist เมื่อสร้าง Feature ใหม่ใน Frontend

1. [ ] กำหนด Type / Interface ใน `src/types/<feature>.ts`
2. [ ] สร้าง Zod Schema ใน `src/schemas/<feature>.schema.ts`
3. [ ] สร้าง API Hook:
   - Read ➡️ `src/feature/<feature>/hooks/use<Feature>.ts`
   - Mutation ➡️ `src/feature/<feature>/server/<feature>.ts`
4. [ ] สร้าง UI Component ใน `src/feature/<feature>/components/`
5. [ ] ประกอบหน้าใน `src/app/.../page.tsx`
6. [ ] ตรวจสอบ Error Handling และแจ้งเตือนด้วย `toast` จาก Sonner
7. [ ] รัน `npm run lint` และ `npm run check-types` เพื่อตรวจสอบความถูกต้อง
