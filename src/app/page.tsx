/**
 * หน้าแรก — ปีงบประมาณ 2570 (ปรับ 19 ธ.ค. 2569)
 *
 * บนสุด — แถบภาพรวม 6 การ์ด (Overview) เห็นทุกเรื่องในจอเดียว กดแล้วเลื่อนไปรายละเอียด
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
import FiveYearPlans from "@/components/home2570/FiveYearPlans";
import G9Intake from "@/components/home2570/G9Intake";
import Report2570 from "@/components/home2570/Report2570";
import Pathways from "@/components/home2570/Pathways";
import Overview from "@/components/home2570/Overview";
import { getPublishedCalls } from "@/lib/funding-calls";

export const revalidate = 3600;

/** วันที่วันนี้ตามเวลาไทย รูปแบบ YYYY-MM-DD */
function todayTH() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" });
}

export default async function Home() {
  const today = todayTH();
  const { calls } = await getPublishedCalls();
  return (
    <div className="space-y-4">
      <Overview today={today} calls={calls} />

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.05fr_1.15fr]">
        <FiveYearPlans />
        <G9Intake />
        <Report2570 today={today} />
      </div>

      <Pathways today={today} calls={calls} />

      <p className="text-center text-[0.85rem] text-slate-500">
        รายงานผลปีงบประมาณ 2569 (ปิดแล้ว) ดูได้ที่{" "}
        <Link href="/report/2569" className="font-medium text-cyan-700 hover:underline">
          เมนูรายงานผล → ปีงบประมาณ 2569
        </Link>
      </p>
    </div>
  );
}
