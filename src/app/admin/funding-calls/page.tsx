"use client";

/**
 * /admin/funding-calls — แหล่งทุนต่อยอด (เพิ่ม 20 ธ.ค. 2569)
 * ทีมกลางเพิ่ม/แก้ทุนเป็นร่าง → ตรวจกับประกาศจริง → กด "ตรวจแล้ว เผยแพร่" จึงขึ้นหน้าแรก
 * ร่างที่ตัวดึงอัตโนมัติสร้าง (origin cron/agent) ก็มาเข้าคิวนี้เหมือนกัน
 * รหัสแอดมินเก็บในหน่วยความจำของหน้านี้เท่านั้น (ไม่บันทึกลงเบราว์เซอร์)
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { PLAN_OPTIONS, daysLeft, type FundingCall } from "@/lib/funding-calls";

const EMPTY: FundingCall = {
  name: "",
  agency: "",
  deadline: "",
  deadline_label: "",
  brief: "",
  plan: "",
  themes: [],
  how: "",
  period: "",
  minimum: "",
  featured: false,
  source_url: "",
  source_note: "",
  notes: "",
};

const STATUS_META: Record<string, { label: string; cls: string }> = {
  draft: { label: "ร่าง รอตรวจ", cls: "bg-amber-100 text-amber-800" },
  published: { label: "เผยแพร่แล้ว", cls: "bg-emerald-100 text-emerald-800" },
  closed: { label: "ปิด/ซ่อน", cls: "bg-slate-200 text-slate-600" },
};
const ORIGIN_LABEL: Record<string, string> = { manual: "กรอกเอง", cron: "ดึงอัตโนมัติ", agent: "AI ค้นให้" };

function todayTH() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Bangkok" });
}

/** แปลงประเด็นย่อยเป็นข้อความหลายบรรทัด "SF1 | ชื่อ | แผนงาน" และกลับ */
const themesToText = (t: FundingCall["themes"]) => t.map((x) => `${x.code} | ${x.name} | ${x.plan}`).join("\n");
const textToThemes = (s: string) =>
  s
    .split("\n")
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((p) => p[0] && p[1])
    .map(([code, name, plan]) => ({ code, name, plan: plan || "" }));

const input = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-royal-500 focus:outline-none";
const label = "block text-[0.85rem] font-semibold text-slate-700";

export default function FundingCallsAdmin() {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [calls, setCalls] = useState<FundingCall[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<FundingCall | null>(null);
  const [themesText, setThemesText] = useState("");
  const [reviewer, setReviewer] = useState("");
  const today = todayTH();

  const api = useCallback(
    async (method: "GET" | "POST" | "PATCH", body?: unknown) => {
      const res = await fetch("/api/admin/funding-calls", {
        method,
        headers: { "Content-Type": "application/json", "x-admin-password": pw },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `ผิดพลาด (${res.status})`);
      return data;
    },
    [pw]
  );

  const load = useCallback(async () => {
    setErr("");
    try {
      const d = await api("GET");
      setCalls(d.calls || []);
      setAuthed(true);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [api]);

  useEffect(() => {
    if (authed) void load();
  }, [authed, load]);

  const drafts = calls.filter((c) => c.status === "draft");
  const soon = useMemo(
    () => calls.filter((c) => c.status === "published" && daysLeft(c.deadline, today) >= 0 && daysLeft(c.deadline, today) <= 7),
    [calls, today]
  );

  async function save() {
    if (!form) return;
    setBusy(true);
    setErr("");
    try {
      await api("POST", { call: { ...form, themes: textToThemes(themesText) } });
      setMsg(form.id ? "บันทึกการแก้แล้ว" : "เพิ่มเป็นร่างแล้ว — ตรวจกับประกาศจริงแล้วกดเผยแพร่");
      setForm(null);
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(c: FundingCall, status: "draft" | "published" | "closed") {
    if (status === "published" && !reviewer.trim()) {
      setErr("ใส่ชื่อผู้ตรวจด้านบนก่อนกดเผยแพร่");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await api("PATCH", { id: c.id, status, by: reviewer });
      setMsg(status === "published" ? `เผยแพร่ "${c.name}" แล้ว หน้าแรกจะเปลี่ยนภายในไม่กี่นาที` : "เปลี่ยนสถานะแล้ว");
      await load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm space-y-3 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-lg font-bold text-royal-800">💰 แหล่งทุนต่อยอด — แอดมิน</h1>
        <p className="text-[0.85rem] text-slate-600">ใช้รหัสแอดมินชุดเดียวกับหน้า /admin</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load();
          }}
          className="space-y-2"
        >
          <input type="password" className={input} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="รหัสแอดมิน" />
          <button className="w-full rounded-lg bg-royal-600 py-2 text-sm font-semibold text-white hover:bg-royal-700">เข้าสู่ระบบ</button>
        </form>
        {err && <p className="text-[0.85rem] text-red-700">{err}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-royal-800">💰 แหล่งทุนต่อยอด</h1>
          <p className="text-[0.85rem] text-slate-600">
            ร่างไม่ขึ้นหน้าเว็บจนกว่าจะกด &quot;ตรวจแล้ว เผยแพร่&quot; · ต้องมีลิงก์หรือที่มาของประกาศ · ไม่ลบทุน ใช้ &quot;ปิด/ซ่อน&quot; แทน
          </p>
        </div>
        <div className="flex items-end gap-2">
          <div>
            <span className={label}>ชื่อผู้ตรวจ</span>
            <input className={input} value={reviewer} onChange={(e) => setReviewer(e.target.value)} placeholder="เช่น ทีมกลาง / ชื่อเล่น" />
          </div>
          <button
            onClick={() => {
              setForm({ ...EMPTY });
              setThemesText("");
            }}
            className="whitespace-nowrap rounded-lg bg-royal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-royal-700"
          >
            + เพิ่มทุน
          </button>
        </div>
      </div>

      {(drafts.length > 0 || soon.length > 0) && (
        <div className="grid gap-2 sm:grid-cols-2">
          {drafts.length > 0 && (
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-[0.9rem] text-amber-900 ring-1 ring-amber-200">
              📝 ร่างรอตรวจ <b>{drafts.length}</b> รายการ
            </div>
          )}
          {soon.length > 0 && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-[0.9rem] text-red-800 ring-1 ring-red-200">
              ⏰ ปิดรับภายใน 7 วัน: {soon.map((c) => `${c.agency || c.name} (อีก ${daysLeft(c.deadline, today)} วัน)`).join(" · ")}
            </div>
          )}
        </div>
      )}
      {msg && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[0.9rem] text-emerald-800">{msg}</p>}
      {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-[0.9rem] text-red-800">{err}</p>}

      {form && (
        <div className="space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-royal-200">
          <h2 className="font-bold text-royal-800">{form.id ? "แก้ทุน" : "เพิ่มทุน (บันทึกเป็นร่าง)"}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2">
              <span className={label}>ชื่อทุน/ประกาศ *</span>
              <input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <span className={label}>หน่วยให้ทุน</span>
              <input className={input} value={form.agency || ""} onChange={(e) => setForm({ ...form, agency: e.target.value })} placeholder="วช. · บพท. · สป.อว. · สวก." />
            </div>
            <div>
              <span className={label}>แผนงานที่ผูก</span>
              <select className={input} value={form.plan || ""} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
                <option value="">—</option>
                {PLAN_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <span className={label}>วันปิดรับ *</span>
              <input type="date" className={input} value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </div>
            <div>
              <span className={label}>ข้อความวันปิดรับที่แสดง</span>
              <input className={input} value={form.deadline_label || ""} onChange={(e) => setForm({ ...form, deadline_label: e.target.value })} placeholder="22 ธ.ค. 2569 16.30 น." />
            </div>
            <div className="md:col-span-2">
              <span className={label}>สรุปวงเงิน/เงื่อนไข (บรรทัดเดียว)</span>
              <input className={input} value={form.brief || ""} onChange={(e) => setForm({ ...form, brief: e.target.value })} placeholder="≤ 1.5 ล้านบาท · 12 เดือน · ..." />
            </div>
            <div>
              <span className={label}>ลิงก์ประกาศต้นทาง</span>
              <input className={input} value={form.source_url || ""} onChange={(e) => setForm({ ...form, source_url: e.target.value })} placeholder="https://..." />
            </div>
            <div>
              <span className={label}>ที่มา (ถ้าไม่มีลิงก์)</span>
              <input className={input} value={form.source_note || ""} onChange={(e) => setForm({ ...form, source_note: e.target.value })} placeholder="หนังสือเลขที่ / โปสเตอร์" />
            </div>
            <label className="flex items-center gap-2 text-[0.9rem] md:col-span-2">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
              แสดงเป็นกล่องใหญ่ (ทุนที่มีประเด็นย่อย เช่น SF1–SF4)
            </label>
            {form.featured && (
              <>
                <div className="md:col-span-2">
                  <span className={label}>ประเด็นย่อย — บรรทัดละ 1 ข้อ รูปแบบ: รหัส | ชื่อ | แผนงาน</span>
                  <textarea className={`${input} h-28 font-mono`} value={themesText} onChange={(e) => setThemesText(e.target.value)} placeholder="SF1 | จากทุนอัตลักษณ์สู่เศรษฐกิจมูลค่าสูง | ขับเคลื่อนองค์ความรู้" />
                </div>
                <div className="md:col-span-2">
                  <span className={label}>ผลผลิตขั้นต่ำ</span>
                  <input className={input} value={form.minimum || ""} onChange={(e) => setForm({ ...form, minimum: e.target.value })} />
                </div>
                <div>
                  <span className={label}>วิธียื่น</span>
                  <input className={input} value={form.how || ""} onChange={(e) => setForm({ ...form, how: e.target.value })} />
                </div>
                <div>
                  <span className={label}>ช่วงดำเนินงาน</span>
                  <input className={input} value={form.period || ""} onChange={(e) => setForm({ ...form, period: e.target.value })} />
                </div>
              </>
            )}
            <div className="md:col-span-2">
              <span className={label}>หมายเหตุภายใน (ไม่แสดงบนเว็บ)</span>
              <input className={input} value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2">
            <button disabled={busy} onClick={save} className="rounded-lg bg-royal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-royal-700 disabled:opacity-50">
              บันทึก
            </button>
            <button onClick={() => setForm(null)} className="rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-700 hover:bg-slate-200">
              ยกเลิก
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-[0.9rem]">
          <thead className="bg-slate-50 text-left text-[0.85rem] text-slate-600">
            <tr>
              <th className="px-3 py-2">สถานะ</th>
              <th className="px-3 py-2">ทุน</th>
              <th className="px-3 py-2">ปิดรับ</th>
              <th className="px-3 py-2">ที่มา</th>
              <th className="px-3 py-2">จัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {calls.map((c) => {
              const d = daysLeft(c.deadline, today);
              const st = STATUS_META[c.status || "draft"];
              return (
                <tr key={c.id} className="align-top">
                  <td className="px-3 py-2">
                    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[0.8rem] ${st.cls}`}>{st.label}</span>
                    <div className="mt-1 text-[0.8rem] text-slate-500">{ORIGIN_LABEL[c.origin || "manual"]}</div>
                  </td>
                  <td className="px-3 py-2">
                    <b className="text-slate-800">{c.name}</b>
                    <div className="text-[0.85rem] text-slate-600">{[c.agency, c.plan, c.brief].filter(Boolean).join(" · ")}</div>
                    {c.verified_at && (
                      <div className="text-[0.8rem] text-slate-500">
                        ตรวจ {c.verified_at} {c.verified_by && `โดย ${c.verified_by}`}
                      </div>
                    )}
                  </td>
                  <td className={`whitespace-nowrap px-3 py-2 ${d < 0 ? "text-slate-400" : d <= 7 ? "font-bold text-red-700" : ""}`}>
                    {c.deadline_label || c.deadline}
                    <div className="text-[0.8rem]">{d < 0 ? "ปิดแล้ว" : `อีก ${d} วัน`}</div>
                  </td>
                  <td className="px-3 py-2 text-[0.85rem]">
                    {c.source_url ? (
                      <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="text-cyan-700 hover:underline">
                        เปิดประกาศ ↗
                      </a>
                    ) : (
                      <span className="text-slate-500">{c.source_note || "— ยังไม่มี —"}</span>
                    )}
                  </td>
                  <td className="space-y-1 px-3 py-2">
                    <button
                      onClick={() => {
                        setForm({ ...EMPTY, ...c });
                        setThemesText(themesToText(c.themes || []));
                      }}
                      className="block w-full whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-[0.85rem] hover:bg-slate-200"
                    >
                      แก้
                    </button>
                    {c.status !== "published" && (
                      <button
                        disabled={busy}
                        onClick={() => setStatus(c, "published")}
                        className="block w-full whitespace-nowrap rounded bg-emerald-600 px-2 py-1 text-[0.85rem] text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        ตรวจแล้ว เผยแพร่
                      </button>
                    )}
                    {c.status === "published" && (
                      <button disabled={busy} onClick={() => setStatus(c, "draft")} className="block w-full whitespace-nowrap rounded bg-amber-100 px-2 py-1 text-[0.85rem] text-amber-900 hover:bg-amber-200">
                        ถอนเป็นร่าง
                      </button>
                    )}
                    {c.status !== "closed" && (
                      <button disabled={busy} onClick={() => setStatus(c, "closed")} className="block w-full whitespace-nowrap rounded bg-slate-100 px-2 py-1 text-[0.85rem] text-slate-600 hover:bg-slate-200">
                        ปิด/ซ่อน
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {calls.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                  ยังไม่มีทุนในตาราง
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
