---
title: RPF Researcher Profile — Map of Content
type: moc
created: 2026-06-09
maintained_by: Worrajak
---

# 🗺️ Map of Content — RPF Researcher Profile

> ระบบติดตามโครงการกลุ่มแผนงานใต้ร่มพระบารมี · มทร.ล้านนา
> Stack: Next.js 14 · Supabase · OpenRouter (BYOK)

> **vault หลัก** ใช้ดูเอกสาร / ความรู้ของโปรเจกต์
> โค้ดอยู่ที่ `../src/`, `../supabase/` ไม่อยู่ในนี้

---

## 🔥 Quick Access

- เริ่มงานใหม่ → ดู [[_project-brief|brief ของ project active]]
- หน้าแรกปีงบ 2570 (สามคอลัมน์ + แถบต่อยอด) → [[1_Projects/หน้าแรก-2570/_project-brief|หน้าแรก 2570]]
- ดูผลปิดปีงบ 2569 → [[1_Projects/รายงานผลการดำเนินงาน-2569/ปิดปีงบ-2569-บันทึกการทำงาน|บันทึกการทำงาน + ตัวเลขที่ใช้อ้างอิง]]
- ทำรายงานสิ้นปีงบ → [[1_Projects/รายงานผลการดำเนินงาน-2569/runbook-อัปเดตข้อมูล|runbook อัปเดตข้อมูล + build เล่ม]]
- เปิดเอกสารตรวจรับ → [[1_Projects/acceptance-2569/_project-brief|Acceptance 2569]]
- บรรยาย/วิดีโอ 25 ปีการเดินทาง (NAS) → [[1_Projects/บรรยาย-25ปีการเดินทาง/README|ไฟล์ล่าสุด + วิธีทำซ้ำ]]
- ต้อง deploy → [[DEPLOYMENT]] · [[HANDOFF]]
- แก้ปัญหา user → [[USER_MANUAL]] · [[ADMIN_MANUAL]]
- ดูข้อมูลโปรเจกต์ → [[projects-summary]] · [[researchers]] · [[sites]] · [[staff]]

---

## 1️⃣ Projects (active · มี deadline)

| Project | สถานะ | brief |
|---------|------|-------|
| Acceptance 2569 | 🟢 active | [[1_Projects/acceptance-2569/_project-brief\|brief]] |
| **รายงานผลการดำเนินงาน 2569** | ✅ เสร็จ 6 ต.ค. 2569 · เบิกจ่ายปิดปี 93.1% | [[1_Projects/รายงานผลการดำเนินงาน-2569/_project-brief\|brief]] |
| Dashboard TOR 2569 | 🟢 active | [[1_Projects/dashboard-tor-2569/_project-brief\|brief]] |
| บรรยาย 25 ปีการเดินทาง · NAS 2570 | ✅ สไลด์ 26 หน้า + วิดีโอเสียงของผม 19:23 (ฉบับ 2) · ค้าง: วิดีโอให้ตรง 26 สไลด์ | [[1_Projects/บรรยาย-25ปีการเดินทาง/README\|README]] |

---

## 2️⃣ Areas (responsibility ต่อเนื่อง)

| Area | scope | key notes |
|------|-------|-----------|
| Deployment Ops | deploy · handoff · ops | [[DEPLOYMENT]] · [[HANDOFF]] |
| User Support | user/admin manuals | [[USER_MANUAL]] · [[ADMIN_MANUAL]] |
| Budget 2569 | งบประมาณ + แผนงาน 1-3 | 4 PDFs + 1 xlsx ใน folder |

---

## 3️⃣ Resources

### Literature (สรุปจาก data/*.md)
- [[projects-summary]] — สรุปโครงการทั้งหมด
- [[researchers]] — รายชื่อนักวิจัย
- [[seed-data]] — ข้อมูล seed สำหรับ initial setup
- [[sites]] — พื้นที่ดำเนินงาน
- [[staff]] — รายชื่อ staff

### Refs (raw files)
- [[3_Resources/Refs/screenshots|screenshots/]] — 17 ภาพหน้า UI สำหรับเอกสารตรวจรับ

### Zettel (permanent atomic notes)
- _(ว่าง — รอ atomic ideas)_

---

## 4️⃣ Archives
- _(ว่าง)_

---

## 📌 Hard Rules (จาก `../CLAUDE.md`)

1. ห้ามใช้คำอาหรับ / คำทางศาสนา — ใช้คำกลาง
2. ห้ามใช้คำ "ใต้ร่มพระบารมี" ใน table/column — ใช้ prefix `rpf_`
3. ห้าม commit Dropbox conflict files (`*(LenovoX1's conflicted copy *)`)
4. ห้ามแก้ schema โดยไม่สร้าง migration file
5. AI brief gen ต้อง **sequential** เท่านั้น

---

## 🔗 External
- Project root: `../` (Next.js code)
- CLAUDE.md (working notes): `../CLAUDE.md`
- README: `../README.md`

*Last updated: 2026-06-09*
