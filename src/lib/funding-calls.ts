/**
 * แหล่งทุนต่อยอด — อ่านจากตาราง rpf_funding_calls (เฉพาะ published)
 * ถ้ายังไม่ได้รัน migration supabase/2026-12-20-funding-calls.sql หรืออ่านไม่ได้ → ใช้ src/data/pathways-2570.json แทน
 */
import { getSupabase } from "@/lib/supabase";
import paths from "@/data/pathways-2570.json";

export type FundingTheme = { code: string; name: string; plan: string };

export interface FundingCall {
  id?: string;
  name: string;
  agency?: string | null;
  deadline: string; // YYYY-MM-DD
  deadline_label?: string | null;
  brief?: string | null;
  plan?: string | null;
  themes: FundingTheme[];
  how?: string | null;
  period?: string | null;
  minimum?: string | null;
  featured: boolean;
  source_url?: string | null;
  source_note?: string | null;
  status?: "draft" | "published" | "closed";
  origin?: "manual" | "cron" | "agent";
  verified_at?: string | null;
  verified_by?: string | null;
  notes?: string | null;
}

export const PLAN_OPTIONS = ["ผลักดันเทคโนโลยี", "พัฒนากำลังคน", "ขับเคลื่อนองค์ความรู้"] as const;

/** ข้อมูลสำรองจาก JSON (ชุดเดียวกับ seed ใน migration) */
export function fallbackCalls(): FundingCall[] {
  const sf: FundingCall = {
    name: paths.sf.name,
    deadline: paths.sf.deadline,
    deadline_label: paths.sf.deadlineLabel,
    plan: "ผลักดันเทคโนโลยี",
    themes: paths.sf.themes,
    how: paths.sf.how,
    period: paths.sf.period,
    minimum: paths.sf.minimum,
    featured: true,
  };
  const others: FundingCall[] = paths.otherCalls.map((c) => ({
    name: c.name,
    deadline: c.deadline,
    deadline_label: c.deadlineLabel,
    brief: c.brief,
    plan: c.plan,
    themes: [],
    featured: false,
  }));
  return [sf, ...others];
}

/** ทุนที่เผยแพร่แล้ว เรียงตามวันปิดรับ · คืน { calls, source } */
export async function getPublishedCalls(): Promise<{ calls: FundingCall[]; source: "db" | "json" }> {
  const supabase = getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("rpf_funding_calls")
      .select("*")
      .eq("status", "published")
      .order("deadline", { ascending: true });
    if (!error && data && data.length > 0) {
      return {
        calls: data.map((r) => ({ ...r, themes: Array.isArray(r.themes) ? r.themes : [] })) as FundingCall[],
        source: "db",
      };
    }
  }
  return { calls: fallbackCalls(), source: "json" };
}

/** จำนวนวันจาก today ถึง deadline (ติดลบ = ปิดแล้ว) */
export function daysLeft(deadline: string, today: string) {
  return Math.round((Date.parse(deadline) - Date.parse(today)) / 86_400_000);
}
