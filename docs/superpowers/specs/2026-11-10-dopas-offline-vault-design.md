# Design Document: DOPAS Mobile (Offline Local-First Credential & SOP Android App)

- **Date:** 2026-11-10
- **Status:** Draft (Awaiting Builder Check & Approval)
- **Author:** Antigravity & User

---

## 1. Intent & The Why
ผู้ใช้งานต้องการแอปพลิเคชันบนสมาร์ทโฟน (Android) สำหรับเก็บและเปิดดูข้อมูล:
1. **ข้อมูลบัญชีและรหัสผ่าน (Credentials):** Username, Password, URL เข้าระบบต่างๆ
2. **วิธีการทำงานและขั้นตอนปฏิบัติงาน (SOP / Notes):** ลำดับขั้นตอนการทำงาน (1-2-3-4), เทคนิคการแก้ปัญหา, หรือข้อควรระวัง

**เป้าหมายหลัก:**
- พกพาสะดวกบนมือถือ เปิดปุ๊บต้องเห็นข้อมูลทันที (Zero Latency 0ms)
- ทำงานแบบ Offline 100% ไม่ต้องต่อเน็ต
- ใช้งานง่ายคล้ายสมุดโน้ตส่วนตัว (Zero-Friction — ไม่มี Master Password มาขวางการทำงาน)
- พัฒนาได้รวดเร็วที่สุด ด้วยเทคโนโลยี React ผสานกับโครงสร้าง Android Java ผ่าน Capacitor

---

## 2. Goals, Non-Goals, Anti-Goals

### Goals
- **Android Mobile App:** ติดตั้งและใช้งานเป็นแอปพลิเคชันบนมือถือ Android ได้โดยตรง
- **Instant Display (Local-First):** ข้อมูลถูกบันทึกลงในเครื่องมือถือ (Local Storage / Preferences / IndexedDB) เปิดแอปแล้วแสดงผลทันทีแบบ 0ms ไม่ต้องรอโหลดผ่านเครือข่าย
- **Offline 100%:** ใช้งานได้เต็มรูปแบบทุกฟังก์ชันโดยไม่ต้องเชื่อมต่ออินเทอร์เน็ต
- **Combined Vault & SOP:** หนึ่งรายการบันทึกทั้ง Credential (Username/Password พร้อมปุ่ม Reveal และปุ่ม Copy 1-Click) และ SOP (ขั้นตอนการทำงาน / เช็คลิสต์)
- **Fast Mobile Search:** ค้นหาชื่อระบบ บัญชี หรือคำในวิธีทำงานได้แบบ Real-time ทันทีที่พิมพ์
- **Safety & Portability:** มีปุ่ม Export / Import ข้อมูลทั้งหมดเป็นไฟล์ `.json` เพื่อสำรองหรือย้ายข้อมูลไปยังเครื่องอื่นได้ง่าย

### Non-Goals
- **Multi-user / Role Permissions:** ไม่ทำระบบสิทธิ์ผู้ใช้ (ออกแบบสำหรับใช้งานคนเดียว Personal Use)
- **Cloud Centralized Sync:** ไม่เชื่อมต่อ Cloud ภายนอกในเฟสแรก (เน้น Local ในเครื่องมือถือ 100%)
- **Master Password Prompt:** ไม่มีระบบล็อคด้วย Master Password เพื่อคงความเร็วและความสะดวกสูงสุด

### Anti-Goals
- ห้ามมีหน้าจอ Loading รอเน็ต
- ห้ามต้องพึ่งพาเครือข่ายอินเทอร์เน็ตในการเข้าถึงข้อมูล
- UI ต้องไม่เทอะทะหรือใช้งานยากบนหน้าจอมือถือ (ต้องออกแบบให้เหมาะกับการใช้นิ้วโป้งสัมผัส: Thumb-friendly)

---

## 3. Constraints & Tech Stack
- **Target Platform:** Android (Mobile App)
- **Frontend Stack:** React 19 / Vite, TypeScript, Tailwind CSS, Lucide React (Mobile-first responsive UI)
- **Mobile Native Wrapper:** Capacitor (Android Platform with Java `MainActivity.java` and Android Gradle build)
- **Storage:** Device Local Storage / Capacitor Preferences / IndexedDB (ทำงานแบบ Local ในเครื่อง 100%)

---

## 4. Approaches Considered

| Approach | Description | Pros | Cons | Verdict |
|---|---|---|---|---|
| **Approach 1: React + Capacitor (Android Java)** | เขียน UI ด้วย React + Tailwind และห่อเป็น Android App ผ่าน Capacitor (โครงสร้าง Native เป็น Java) | **เร็วที่สุดในการพัฒนา**, UI สวยทันสมัย, ทำงาน Offline 100%, ได้ทั้ง React และ Android Java ตามที่ต้องการ | มี Webview layer ภายในแอป | **เลือกแนวทางนี้ (Chosen)** |
| **Approach 2: Native Android Java (Pure)** | เขียนด้วย Java บน Android Studio 100% | ประสิทธิภาพ Native สูงสุด | ไม่ได้ใช้ React, พัฒนา UI ช้ากว่ามาก | ไม่เลือก |
| **Approach 3: React Native** | ใช้ React Native + Expo | Native performance | สับสนในการตั้งค่า native Java build และการเซ็ตอัปช้ากว่า | ไม่เลือก |

---

## 5. Mobile Technical Architecture

```mermaid
flowchart TD
    User["ผู้ใช้งานมือถือ (Android User)"]

    subgraph MobileApp ["DOPAS Android App (.apk)"]
        subgraph NativeLayer ["Native Shell (Java / Capacitor)"]
            MainActivity["MainActivity.java"]
            ClipboardPlugin["Capacitor Clipboard Plugin"]
            HapticsPlugin["Capacitor Haptics Plugin"]
            StorageBridge["Capacitor Storage / Web Storage"]
        end

        subgraph WebLayer ["React Mobile UI (Vite + Tailwind)"]
            App["App Component (Mobile Layout)"]
            SearchBar["Instant Search Bar"]
            VaultList["Entry Cards (Thumb-friendly)"]
            DetailModal["Entry Detail & SOP Modal / Editor"]
            BackupManager["Export / Import JSON Manager"]
        end

        LocalStorage[("On-Device Storage (IndexedDB / LocalStorage)")]
    end

    User -->|"เปิดแอป & สัมผัสหน้าจอ"| App
    App <-->|"โหลดข้อมูลทันที 0ms"| LocalStorage
    App -->|"คัดลอกรหัสผ่าน / สั่นเตือน"| NativeLayer
```

### 5.1 Data Model (`DopasEntry`)
```typescript
interface DopasEntry {
  id: string;              // UUID
  title: string;           // ชื่อระบบ/งาน เช่น "VPN บริษัท", "Server DB", "Email กลาง"
  category: string;        // หมวดหมู่ เช่น "Server", "Work", "Personal", "Finance"
  url?: string;            // URL หรือลิงก์เข้าระบบ
  username: string;        // Username / Email
  password: string;        // รหัสผ่าน (ซ่อนด้วย Mask พร้อมปุ่ม Reveal และปุ่ม Copy 1-Click)
  notes: string;           // วิธีการทำงาน (SOP / คำสั่งที่ต้องรัน / ขั้นตอน)
  isPinned: boolean;       // ปักหมุดรายการสำคัญไว้บนสุด
  createdAt: number;       // Unix timestamp
  updatedAt: number;       // Unix timestamp
}
```

### 5.2 Mobile UI Experience (Thumb-Friendly Design)
1. **Top Bar:** 
   - ชื่อแอป "DOPAS"
   - ช่องค้นหาด่วน (Instant Search) พร้อมปุ่มล้างคำค้นหา (Clear)
   - ปุ่ม Backup (Export/Import JSON)
2. **Category Scroll Bar:** แถบเลื่อนแนวนอนเลือกดูตามหมวดหมู่ หรือดูเฉพาะ "📌 Pinned"
3. **Card-based List:**
   - การ์ดขนาดกระชับ สัมผัสง่าย
   - แถบ **Quick Credential Action:**
     - แสดง Username พร้อมปุ่ม Copy
     - ช่อง Password ซ่อนค่า `••••••••` พร้อมปุ่มรูปดวงตา (Reveal) และปุ่ม Copy เด่นชัด (มี Haptic Feedback และข้อความ "Copied!" สั้นๆ)
   - แถบ **SOP Summary:** แสดงตัวอย่างขั้นตอนการทำงาน แตะเพื่อเปิดอ่านฉบับเต็ม
4. **Floating Action Button (FAB):** ปุ่ม `+` กลมมุมขวาล่างสำหรับเพิ่มรายการใหม่อย่างรวดเร็ว
5. **Entry Modal / Fullsheet:** สำหรับอ่าน SOP ละเอียด หรือแก้ไขข้อมูล

---

## 6. What's Left to the Builder
- การเลือกชุดไอคอนและธีมสี (Modern Dark / Clean Light Mode)
- การตั้งค่า Capacitor Android Configuration (`capacitor.config.json` และ Android Manifest)
- ขั้นตอนการทดสอบรันบนเบราว์เซอร์เพื่อความเร็ว (Vite Dev Server) ก่อน Sync เข้า Android Studio เพื่อคอมไพล์เป็น APK
