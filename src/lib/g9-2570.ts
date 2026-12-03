/**
 * ร่างหัวข้อโครงการย่อย ง.9 ปีงบประมาณ 2570
 *
 * ที่มา: "ร่างหัวข้อโครงการย่อย-ง9-2570.pdf" (ภาคผนวกประกอบประกาศรับข้อเสนอโครงการย่อย)
 *        โฟลเดอร์ 2026-09-06_แผนงบประมาณ70/ง8-2570-v2/ร่างหัวข้อโครงการย่อย-ง9
 *        ฉบับร่างเพื่อหารือ ปรับปรุง 2 ตุลาคม 2569
 *
 * ⚠️ ยังเป็น "ร่างเพื่อหารือ" ไม่ใช่ประกาศฉบับทางการ — ต้องกำกับคำว่าร่างทุกที่ที่แสดง
 *
 * ⚠️ เลขแผนงานสลับกับปี 2569
 *    2569: ง8-1 ผลักดัน · ง8-2 ขับเคลื่อนองค์ความรู้ · ง8-3 พัฒนากำลังคน
 *    2570: แผนงาน 1 ผลักดัน · แผนงาน 2 พัฒนากำลังคน · แผนงาน 3 ขับเคลื่อนองค์ความรู้
 *    เวลาเทียบสองปีให้จับคู่ด้วย "ชื่อแผนงาน" ไม่ใช่เลข
 *
 * 26 ต.ค. 2569: ปรับตามร่างประกาศรับข้อเสนอ V1 — 29 หัวข้อ 51 โครงการ 4,910,000 บาท
 * (อีก 10 โครงการ 1,290,000 บาท กลุ่มแผนงานดำเนินการเอง) · ข้อมูลมาจาก g9-2570-topics.json
 * 3 ธ.ค. 2569: ตามประกาศลงวันที่ 23 พ.ย. 2569 — 29 หัวข้อ 45 โครงการ 4,400,000 บาท
 * (ไม่เปิดรับ 16 โครงการ 1,800,000 บาท: ดำเนินการเองหรือมีผู้ดำเนินการแล้ว)
 */

import g9Data from "@/data/g9-2570-topics.json";

export interface G9Topic {
  code: string;         // รหัสตามประกาศ เช่น "TRPB700101-01"
  plan: string;         // "1" | "2" | "3" (เลขแผนงานปี 2570)
  title: string;
  phase: string;        // "3 เดือน" | "6 เดือน" | "10 เดือน"
  months: string;       // ช่วงเดือนที่ดำเนินการ
  slots: number;        // จำนวนโครงการที่เปิดรับในหัวข้อนี้
  budgetEach: number;   // วงเงินต่อโครงการ
  track: string;        // S1 | S2 | S3
  climateCore: boolean; // ภูมิอากาศเป็นสาระหลัก (นับในสัดส่วนร้อยละ 60)
}

/** กรอบงบ ง.8 ปี 2570 รายแผนงาน (จากเอกสาร ง.8 ฉบับเสนอลงนาม) */
export const G9_PLANS: Record<string, { name: string; frame: number }> = {
  "1": { name: "ผลักดันเทคโนโลยี นวัตกรรมสู่ชุมชน", frame: 2000000 },
  "2": { name: "พัฒนากำลังคน สร้างอาชีพ ลดความเหลื่อมล้ำ", frame: 4000000 },
  "3": { name: "ขับเคลื่อนกลไกการพัฒนาองค์ความรู้", frame: 2000000 },
};

export const G9_META = {
  fiscalYear: 2570,
  status: "ประกาศแล้ว",
  revised: "3 ธันวาคม 2569 ตามประกาศรับข้อเสนอ ลงวันที่ 23 พฤศจิกายน 2569",
  source: g9Data.meta.source,
  note: "งบใต้ร่มพระบารมีเป็นงบประมาณแผ่นดิน หมวดเงินอุดหนุน ไม่ใช่งบวิจัย เบิกจ่ายตามระเบียบกระทรวงการคลัง",
  /** โครงการที่กลุ่มแผนงานดำเนินการเอง ร่วมกับมูลนิธิโครงการหลวงและ สวพส. — ไม่เปิดรับ */
  ownSlots: g9Data.meta.ownSlots as number,
  ownBudget: g9Data.meta.ownBudget as number,
} as const;

/** หัวข้อที่เปิดรับ — อ่านจาก g9-2570-topics.json ชุดเดียวกับหน้า /g9-2570 (ไม่พิมพ์ซ้ำ) */
export const G9_TOPICS: G9Topic[] = (g9Data.topicsList as {
  code: string; annCode: string; plan: string; title: string; months: number; window: string;
  slots: number; budgetEach: number; track: string; climateCore: boolean;
}[]).map((t) => ({
  code: t.annCode,
  plan: t.plan,
  title: t.title,
  phase: `${t.months} เดือน`,
  months: t.window,
  slots: t.slots,
  budgetEach: t.budgetEach,
  track: t.track,
  climateCore: t.climateCore,
}));

/** สรุปยอดจากรายการจริง ไม่พิมพ์มือ */
export function summarizeG9() {
  const slots = G9_TOPICS.reduce((s, t) => s + t.slots, 0);
  const budget = G9_TOPICS.reduce((s, t) => s + t.slots * t.budgetEach, 0);
  const climate = G9_TOPICS.filter((t) => t.climateCore).reduce((s, t) => s + t.slots * t.budgetEach, 0);
  const frame = Object.values(G9_PLANS).reduce((s, p) => s + p.frame, 0);

  const byPlan = Object.entries(G9_PLANS).map(([id, p]) => {
    const rows = G9_TOPICS.filter((t) => t.plan === id);
    return {
      id,
      name: p.name,
      frame: p.frame,
      topics: rows.length,
      slots: rows.reduce((s, t) => s + t.slots, 0),
      budget: rows.reduce((s, t) => s + t.slots * t.budgetEach, 0),
    };
  });

  const byPhase = ["3 เดือน", "6 เดือน", "10 เดือน"].map((ph) => ({
    phase: ph,
    slots: G9_TOPICS.filter((t) => t.phase === ph).reduce((s, t) => s + t.slots, 0),
  }));

  return {
    topics: G9_TOPICS.length,
    slots,
    budget,
    frame,
    own: G9_META.ownBudget,
    ownSlots: G9_META.ownSlots,
    central: frame - budget - G9_META.ownBudget,
    climateBudget: climate,
    climatePercent: budget > 0 ? (climate / budget) * 100 : 0,
    byPlan,
    byPhase,
  };
}
