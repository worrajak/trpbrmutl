/**
 * หน้าแรก — ปีงบประมาณ 2570 (ปรับ 19 ธ.ค. 2569)
 *
 * 3 คอลัมน์ (มือถือซ้อนแนวตั้ง):
 *   ซ้าย  — แผน 5 ปี 2571–2575 ที่แผนงานต้องเดินตาม
 *   กลาง  — แผนรับข้อเสนอ ง.9 ปี 2570 (ตามประกาศ ลว. 23 พ.ย. 2569)
 *   ขวา   — รายงานผลปี 2570 ณ วันนี้ (ไทม์ไลน์ · เส้นทางเงิน · การปล่อย งปม. รายหน่วยงาน)
 * แถบล่าง — ต่อยอดจาก ง.8: SkillChain · แหล่งทุน SF และทุนอื่น · ตีพิมพ์ TCI (pathways-2570.json)
 *
 * หน้าแรกเดิม (dashboard ปี 2569 จาก Supabase) ย้ายไปที่ /report/2569
 * ข้อมูลปี 2570 อ่านจาก src/data/fy2570-status.json จนกว่าจะนำเข้าโครงการปี 2570 ลงฐานข้อมูล
 * (CURRENT_FY ใน fiscal-year.ts ยังเป็น 2569 — เปลี่ยนเมื่อมีโครงการปี 2570 ในฐานข้อมูลแล้ว)
 */
import Link from "next/link";
import status from "@/data/fy2570-status.json";
import FiveYearPlans from "@/components/home2570/FiveYearPlans";
import G9Intake from "@/components/home2570/G9Intake";
import Report2570 from "@/components/home2570/Report2570";
import Pathways from "@/components/home2570/Pathways";

export const revalidate = 3600;

/** วันที่วันนี้ตามเวลาไทย รูปแบบ YYYY-MM-DD */
function todayTH() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" });
}

export default function Home() {
  const today = todayTH();
  const steps = status.steps;
  const cur = steps.find((s) => today <= s.end);
  const inStep = cur && today >= cur.start;
  const nextTransfer = steps.find((s) => s.label.startsWith("โอนงบ") && today <= s.end);
  const mb = (n: number) => (n / 1_000_000).toFixed(2);
  const todayLabel = new Date(today).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="space-y-4">
      <div className="rounded-xl border-l-4 border-gold-500 bg-white px-4 py-3 text-[0.95rem] leading-relaxed shadow-sm">
        วันนี้ <b className="text-royal-700">{todayLabel}</b> · ปีงบประมาณ 2570{" "}
        {cur ? (
          <>
            {inStep ? "อยู่ขั้น" : "ขั้นถัดไป"} <b className="text-royal-700">{cur.label}</b> ({cur.when})
          </>
        ) : (
          "ดำเนินการครบทุกขั้นแล้ว"
        )}{" "}
        · รับข้อเสนอ ง.9 แล้ว{" "}
        <b className="text-royal-700">
          {status.intake.submitted} เรื่อง {mb(status.money.requested)} ล้านบาท
        </b>{" "}
        จากที่เปิดรับ {status.intake.openProjects} โครงการ {mb(status.money.g9Open)} ล้านบาท
        {nextTransfer && <> · {nextTransfer.label} {nextTransfer.when}</>}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.05fr_1.15fr]">
        <FiveYearPlans />
        <G9Intake />
        <Report2570 today={today} />
      </div>

      <Pathways today={today} />

      <p className="text-center text-[0.85rem] text-slate-500">
        รายงานผลปีงบประมาณ 2569 (ปิดแล้ว) ดูได้ที่{" "}
        <Link href="/report/2569" className="font-medium text-cyan-700 hover:underline">
          เมนูรายงานผล → ปีงบประมาณ 2569
        </Link>
      </p>
    </div>
  );
}
