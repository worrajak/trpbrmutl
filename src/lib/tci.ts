/**
 * วารสาร TCI กลุ่ม 1 — ข้อมูลจาก src/data/tci1-journals-2570.json (ตรวจ 20 ธ.ค. 2569)
 * ต้นทาง: 2015-04-10_Research_x/2026-12-20_TCI1-journals/TCI1-วารสาร-2569-12-20.md (ทำใน session TCI)
 * กติกาจากต้นทาง: ทุกหน้าต้องมีบรรทัด disclaimer · ชุด tier1 (379) ยังไม่ตรวจค่าธรรมเนียม ห้ามบอกว่าฟรี
 *                  ไม่วางไฟล์แม่แบบของวารสาร ให้ลิงก์ไปหน้าวารสาร · fee_thb null = ไม่ระบุ ไม่ใช่ฟรี
 */
import raw from "@/data/tci1-journals-2570.json";

export interface VerifiedJournal {
  area: string;
  name: string;
  en: string;
  issn: string;
  years: string;
  fee: string;
  fee_thb: number | null;
  note: string;
  url: string;
}
export interface Tier1Journal {
  cat: string;
  name: string;
  en: string;
  issn: string;
  years: string;
  url: string;
}
export interface TciData {
  checked: string;
  tciRound: string;
  source: string;
  disclaimer: string;
  kmutnbTemplate: string;
  verified: VerifiedJournal[];
  notInTci: { name: string; url: string; note: string }[];
  tier1: Tier1Journal[];
}

export const tci = raw as TciData;

/** สายงานใต้ร่มตามลำดับที่ต้นทางจัด */
export const TCI_AREAS = ["วิศวกรรม-พลังงาน", "เกษตร", "สิ่งแวดล้อม-ป่าไม้-ภัยพิบัติ", "พัฒนาชุมชน-สังคม"] as const;

export const AREA_ICON: Record<string, string> = {
  "วิศวกรรม-พลังงาน": "⚡",
  เกษตร: "🌾",
  "สิ่งแวดล้อม-ป่าไม้-ภัยพิบัติ": "🌲",
  "พัฒนาชุมชน-สังคม": "🏘️",
};

/** หมวด ThaiJo (ตัดเลขท้าย health01 → health) */
export const TIER1_CAT: Record<string, string> = {
  physical: "วิทยาศาสตร์กายภาพ/วิศวกรรม",
  life: "วิทยาศาสตร์ชีวภาพ/เกษตร",
  social: "สังคมศาสตร์/มนุษยศาสตร์",
  health: "วิทยาศาสตร์สุขภาพ",
  sc: "อื่น ๆ",
};
export const catKey = (c: string) => c.replace(/\d+$/, "");

/** ป้ายค่าธรรมเนียม: ไม่เก็บ / ≤ N บาท / ไม่ระบุ */
export function feeTone(f: number | null) {
  if (f === null) return { label: "ไม่ระบุ", cls: "bg-slate-100 text-slate-600 ring-slate-200" };
  if (f === 0) return { label: "ไม่เก็บค่าธรรมเนียม", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200" };
  return { label: `${f.toLocaleString("th-TH")} บาท`, cls: "bg-amber-50 text-amber-900 ring-amber-200" };
}

export function thDate(iso: string) {
  return new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}
