"use client";

/** ตัวกรองวารสาร TCI — ชุดที่ตรวจค่าธรรมเนียมแล้ว (39) และรายชื่อกลุ่ม 1 ทั้งหมด (379, ยังไม่ตรวจค่าธรรมเนียม) */
import { useMemo, useState } from "react";
import { AREA_ICON, TCI_AREAS, TIER1_CAT, catKey, feeTone, type Tier1Journal, type VerifiedJournal } from "@/lib/tci";

type FeeFilter = "all" | "free" | "le3000";

const chip = (on: boolean) =>
  `whitespace-nowrap rounded-full px-3 py-1 text-[0.85rem] ring-1 ${
    on ? "bg-emerald-700 text-white ring-emerald-700" : "bg-white text-slate-700 ring-slate-300 hover:bg-slate-50"
  }`;

export function VerifiedBrowser({ journals }: { journals: VerifiedJournal[] }) {
  const [area, setArea] = useState<string>("all");
  const [fee, setFee] = useState<FeeFilter>("all");

  const shown = journals.filter(
    (j) =>
      (area === "all" || j.area === area) &&
      (fee === "all" || (fee === "free" ? j.fee_thb === 0 : j.fee_thb !== null && j.fee_thb <= 3000))
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button className={chip(area === "all")} onClick={() => setArea("all")}>
          ทุกสายงาน ({journals.length})
        </button>
        {TCI_AREAS.map((a) => (
          <button key={a} className={chip(area === a)} onClick={() => setArea(a)}>
            {AREA_ICON[a]} {a} ({journals.filter((j) => j.area === a).length})
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={chip(fee === "all")} onClick={() => setFee("all")}>
          ค่าธรรมเนียมทุกแบบ
        </button>
        <button className={chip(fee === "free")} onClick={() => setFee("free")}>
          ไม่เก็บค่าธรรมเนียม ({journals.filter((j) => j.fee_thb === 0).length})
        </button>
        <button className={chip(fee === "le3000")} onClick={() => setFee("le3000")}>
          ไม่เกิน 3,000 บาท
        </button>
      </div>

      <ul className="grid gap-2 md:grid-cols-2">
        {shown.map((j) => {
          const t = feeTone(j.fee_thb);
          return (
            <li key={j.url} className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <a href={j.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-cyan-800 hover:underline">
                  {j.name} ↗
                </a>
                <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[0.8rem] ring-1 ${t.cls}`}>{t.label}</span>
              </div>
              {j.en !== j.name && <p className="text-[0.8rem] text-slate-500">{j.en}</p>}
              <p className="mt-1 text-[0.85rem] text-slate-700">{j.fee}</p>
              <p className="mt-1 text-[0.8rem] text-slate-500">
                {AREA_ICON[j.area]} {j.area} · ISSN {j.issn} · รับรอง {j.years}
                {j.note && <> · {j.note}</>}
              </p>
            </li>
          );
        })}
        {shown.length === 0 && <li className="text-slate-500">ไม่มีวารสารตามตัวกรองนี้</li>}
      </ul>
    </div>
  );
}

export function Tier1Browser({ journals }: { journals: Tier1Journal[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("physical");
  const cats = useMemo(() => {
    const m = new Map<string, number>();
    journals.forEach((j) => m.set(catKey(j.cat), (m.get(catKey(j.cat)) || 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [journals]);

  const s = q.trim().toLowerCase();
  const shown = journals.filter(
    (j) =>
      (s ? true : cat === "all" || catKey(j.cat) === cat) &&
      (!s || j.name.toLowerCase().includes(s) || j.en.toLowerCase().includes(s) || j.issn.includes(s))
  );

  return (
    <div className="space-y-3">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ค้นชื่อวารสาร ชื่ออังกฤษ หรือ ISSN (ค้นทุกหมวด)"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[0.9rem] focus:border-emerald-600 focus:outline-none"
      />
      {!s && (
        <div className="flex flex-wrap gap-2">
          {cats.map(([k, n]) => (
            <button key={k} className={chip(cat === k)} onClick={() => setCat(k)}>
              {TIER1_CAT[k] || k} ({n})
            </button>
          ))}
          <button className={chip(cat === "all")} onClick={() => setCat("all")}>
            ทั้งหมด ({journals.length})
          </button>
        </div>
      )}
      <p className="text-[0.85rem] text-slate-500">
        แสดง {shown.length} ฉบับ · ชุดนี้ยังไม่ได้ตรวจค่าธรรมเนียม ต้องเปิดหน้าวารสารดูเองก่อนส่ง
      </p>
      <ul className="divide-y divide-slate-100 rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
        {shown.map((j) => (
          <li key={j.url + j.issn} className="px-3 py-2">
            <a href={j.url} target="_blank" rel="noopener noreferrer" className="font-medium text-cyan-800 hover:underline">
              {j.name} ↗
            </a>
            <span className="block text-[0.8rem] text-slate-500">
              {j.en !== j.name && <>{j.en} · </>}ISSN {j.issn} · รับรอง {j.years}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
