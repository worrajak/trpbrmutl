import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSupabase } from "@/lib/supabase";

/**
 * /api/admin/funding-calls — จัดการแหล่งทุนต่อยอด (ต้องมี header x-admin-password)
 *
 * GET   — ทุกแถว รวมร่างและปิดแล้ว (rpf_funding_calls_admin_list)
 * POST  — { call } เพิ่ม/แก้ บันทึกเป็นร่าง (rpf_funding_call_save)
 * PATCH — { id, status, by } เปลี่ยนสถานะ draft/published/closed (rpf_funding_call_set_status)
 *
 * ฐานข้อมูลตรวจรหัสซ้ำอีกชั้นในฟังก์ชัน SECURITY DEFINER (migration 2026-12-20-funding-calls.sql)
 */

export const dynamic = "force-dynamic";

function guard(req: NextRequest) {
  const key = req.headers.get("x-admin-password") || "";
  const correct = process.env.ADMIN_PASSWORD || "";
  if (!correct || key !== correct) return { error: NextResponse.json({ error: "ต้องเข้าสู่ระบบแอดมิน" }, { status: 401 }) };
  const supabase = getSupabase();
  if (!supabase) return { error: NextResponse.json({ error: "Supabase not configured" }, { status: 500 }) };
  return { key, supabase };
}

function dbError(message: string) {
  const notReady = /function .* does not exist|Could not find the function|relation .* does not exist/i.test(message);
  return NextResponse.json(
    {
      error: notReady
        ? "ยังไม่ได้รัน migration supabase/2026-12-20-funding-calls.sql หรือยังไม่ได้ใส่รหัสใน rpf_admin_keys"
        : message,
    },
    { status: notReady ? 503 : 400 }
  );
}

export async function GET(req: NextRequest) {
  const g = guard(req);
  if (g.error) return g.error;
  const { data, error } = await g.supabase.rpc("rpf_funding_calls_admin_list", { p_key: g.key });
  if (error) return dbError(error.message);
  return NextResponse.json({ calls: data || [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const g = guard(req);
  if (g.error) return g.error;
  let body: { call?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.call) return NextResponse.json({ error: "ไม่มีข้อมูลทุน" }, { status: 400 });
  const { data, error } = await g.supabase.rpc("rpf_funding_call_save", { p_key: g.key, p: body.call });
  if (error) return dbError(error.message);
  revalidatePath("/");
  return NextResponse.json({ success: true, call: data });
}

export async function PATCH(req: NextRequest) {
  const g = guard(req);
  if (g.error) return g.error;
  let body: { id?: string; status?: string; by?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.id || !body.status) return NextResponse.json({ error: "ต้องมี id และ status" }, { status: 400 });
  const { data, error } = await g.supabase.rpc("rpf_funding_call_set_status", {
    p_key: g.key,
    p_id: body.id,
    p_status: body.status,
    p_by: body.by || null,
  });
  if (error) return dbError(error.message);
  revalidatePath("/");
  return NextResponse.json({ success: true, call: data });
}
