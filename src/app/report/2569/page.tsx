/**
 * รายงานผลปีงบประมาณ 2569 (ย้ายมาจากหน้าแรก 19 ธ.ค. 2569)
 * เดิมคือ Home dashboard — decision-first
 *
 * ออกแบบรอบ "การตัดสินใจของแอดมิน/ทีมงาน" ไม่ใช่ "data dump"
 *
 * 3 คำถามที่ตอบใน 5 วินาที:
 *   Q1. งบประมาณเร่งใช้แค่ไหน?
 *   Q2. KPI ไหนยังไม่ตอบ?
 *   Q3. โครงการไหนเสี่ยง?
 *
 * Pyramid layered:
 *   TIER 0 — Insight sentence (1 ประโยค)
 *   TIER 1 — 3 หัวข้อใหญ่ (ทุกตัวมีของเปรียบเทียบ)
 *   TIER 2 — Action items (top 3 risky · ไม่ใช่ทุกตัว)
 *   TIER 3 — Drill-down links → หน้า detail
 */
import {
  fetchProjects,
  fetchActivities,
  fetchKpiCatalog,
  fetchKpiTargetsWithCode,
  fetchFaculties,
  fetchActivityReportCount,
} from "@/lib/supabase-data";
import { buildExecutiveSummary } from "@/lib/executive-summary";
import { buildYearTransition } from "@/lib/year-transition";
import {
  computeBudgetUrgency,
  computeKpiGap,
  computeRiskyProjects,
  composeInsightSentence,
} from "@/lib/dashboard-decisions";
import Link from "next/link";
import InsightHeader from "@/components/dashboard/InsightHeader";
import HealthTier1 from "@/components/dashboard/HealthTier1";
import DrillDownTier3 from "@/components/dashboard/DrillDownTier3";
import ExecSummaryCard from "@/components/dashboard/ExecSummaryCard";
import YearTransition from "@/components/dashboard/YearTransition";

export const revalidate = 60;

export const metadata = { title: "รายงานผลการดำเนินงาน ปีงบประมาณ 2569 | ใต้ร่มพระบารมี" };

export default async function Report2569() {
  const fy = 2569; // ตรึงปีไว้ — หน้านี้คือรายงานของปีที่ปิดแล้ว
  const projects = await fetchProjects(fy);
  const [activities, kpiCatalog, kpiTargets, faculties, activityReportCount] =
    await Promise.all([
      fetchActivities(projects.map((p) => p.id)),
      fetchKpiCatalog(fy),
      fetchKpiTargetsWithCode(),
      fetchFaculties(),
      fetchActivityReportCount(),
    ]);

  // fetchProjects ไม่กรอง status='cancelled' — ตัดออกจากทุก compute ที่นี่
  const activeProjects = projects.filter((p) => p.status !== "cancelled");
  const budget = computeBudgetUrgency(activeProjects, fy);
  const kpiGap = computeKpiGap(activeProjects, kpiCatalog, kpiTargets);
  const risky = computeRiskyProjects(activeProjects, activities, fy);
  const insight = composeInsightSentence(budget, kpiGap, risky);
  const execSummary = buildExecutiveSummary({
    projects,
    kpiCatalog,
    kpiTargets,
    faculties,
    activities,
    activityReportCount,
  });
  const transition = buildYearTransition(execSummary);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold text-royal-800">รายงานผลการดำเนินงาน ปีงบประมาณ 2569 <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-[0.8rem] text-slate-600 align-middle">ปิดแล้ว</span></h1>
      {/* TIER 0 — 1 ประโยค "วันนี้ดีไหม?" */}
      <InsightHeader insight={insight} />

      {/* การเปลี่ยนผ่านปีงบ — อยู่บนสุดเพราะเป็นสิ่งที่ต้องตัดสินใจต่อ
          ซ้าย 2569 ที่ปิดแล้ว · กลาง ทิศทางใหม่ · ขวา 2570 ที่กำลังเริ่ม */}
      <YearTransition data={transition} compact />

      {/* ---- ด้านล่างนี้คือการรายงานผลของปีที่ปิดแล้ว ---- */}
      <div className="flex items-center gap-2 pt-1">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-[0.8rem] font-medium text-slate-400">
          รายงานผลการดำเนินงาน ปีงบประมาณ {fy}
        </span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      {/* สรุปผู้บริหาร — การ์ดย่อ · คลิกอ่านฉบับเต็มที่ /executive-summary */}
      <ExecSummaryCard data={execSummary} />

      {/* TIER 1 — 3 หัวข้อใหญ่ (5-sec scan) */}
      <HealthTier1 budget={budget} kpiGap={kpiGap} risky={risky} />

      {/* TIER 2 — Action: สรุป 1 บรรทัด + ลิงก์ไปรายการเต็มที่หน้าโครงการ
          (รายการเร่งฉบับเต็มย้ายไปอยู่หัวหน้า /projects ซึ่งเป็นที่ที่ลงมือทำงานจริง) */}
      {risky.riskyCount > 0 && (
        <Link
          href="/projects?filter=risky"
          className={`flex flex-col gap-1 rounded-xl bg-white px-4 py-3.5 ring-1 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between ${risky.closed ? "ring-amber-200" : "ring-red-200"}`}
        >
          <span className={`text-sm font-bold ${risky.closed ? "text-amber-900" : "text-red-900"}`}>
            ⚠ {risky.closed ? "เบิกไม่ครบ" : "เร่ง"} {risky.riskyCount} โครงการ ·{" "}
            {risky.closed ? "เหลือไม่ได้เบิก" : "ค้างเบิก"}{" "}
            {risky.riskyRemaining.toLocaleString("th-TH")} บาท
          </span>
          <span className="text-xs text-slate-600">
            {risky.zeroSpendCount > 0 && (
              <>
                ไม่เบิกเลย {risky.zeroSpendCount} โครงการ (
                {risky.zeroSpendRemaining.toLocaleString("th-TH")} บาท) ·{" "}
              </>
            )}
            <span className="font-medium text-cyan-700">
              {risky.closed ? "ดูรายการ →" : "ดูรายการเร่ง →"}
            </span>
          </span>
        </Link>
      )}

      {/* TIER 3 — Drill-down links → หน้า detail */}
      <DrillDownTier3 />

      {/* Footer — meta info (เล็ก ไม่ใช่ decision) */}
      <p className="text-center text-[0.8rem] text-slate-400 pt-3">
        ปี {fy} · {activeProjects.length} โครงการ (ไม่รวมยกเลิก) ·{" "}
        {execSummary.counts.activities} กิจกรรม ·
        refresh ทุก 60 วินาที · {new Date().toLocaleDateString("th-TH")}
      </p>
    </div>
  );
}
