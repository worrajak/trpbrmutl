"use client";

import { useState, useRef, useEffect } from "react";
import Logo from "@/components/Logo";

/**
 * Navbar — แบ่งเป็น 2 ระดับ:
 *  - Top-level (visible) — งานหลัก ใช้บ่อย
 *  - Dropdown "รายงานผล" — ค้นหา + รายงานรายปี (2570 กำลังดำเนินการ · 2569 ปิดแล้ว)
 *  - Dropdown "เกี่ยวกับ" — ข้อมูลพื้นฐาน + อ้างอิง
 */

const mainLinks = [
  { href: "/", label: "ภาพรวม" },
  { href: "/projects", label: "โครงการ" },
  { href: "/research-areas", label: "📚 สาขาที่ต้องการ" },
  { href: "/researchers", label: "🔬 นักวิจัย" },
  { href: "/briefs", label: "📢 โจทย์วิจัย" },
  { href: "/alerts", label: "🔔 แจ้งเตือน" },
];

const reportLinks = [
  { href: "/#report-2570", label: "ปีงบประมาณ 2570", tag: "กำลังดำเนินการ", tagClass: "bg-amber-100 text-amber-800" },
  { href: "/report/2569", label: "ปีงบประมาณ 2569", tag: "ปิดแล้ว", tagClass: "bg-slate-200 text-slate-600" },
  { href: "/executive-summary/2569", label: "บทสรุปผู้บริหาร 2569" },
  { href: "/g9-2570", label: "การ์ดหัวข้อ ง.9 ปี 2570" },
  { href: "/#pathways", label: "ต่อยอด: SkillChain · ทุน SF · TCI" },
  { href: "/tci-journals", label: "วารสาร TCI กลุ่ม 1 สำหรับส่งบทความ" },
];

/** ค้นหาในรายงานผล → ส่งไปหน้าโครงการพร้อมคำค้น (ค้นชื่อโครงการ ผู้รับผิดชอบ พื้นที่ หน่วยงาน รหัส ERP) */
function ReportSearch({ onDone }: { onDone?: () => void }) {
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const t = q.trim();
        window.location.href = t ? `/projects?q=${encodeURIComponent(t)}` : "/projects";
        onDone?.();
      }}
      className="flex gap-1"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ค้นชื่อโครงการ ผู้รับผิดชอบ หน่วยงาน"
        className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-[0.85rem] text-slate-800 focus:border-royal-400 focus:outline-none"
      />
      <button type="submit" className="rounded bg-royal-600 px-2 py-1 text-[0.85rem] text-white hover:bg-royal-700">
        ค้นหา
      </button>
    </form>
  );
}

const aboutLinks = [
  { href: "/foundation", label: "📖 ที่มา" },
  { href: "/journey", label: "🧭 25 ปีการเดินทาง" },
  { href: "/indicators", label: "📊 ตัวชี้วัด" },
  { href: "/sdgs", label: "🌐 SDGs" },
  { href: "/staff", label: "👥 บุคลากร" },
  { href: "/map", label: "🗺 แผนที่" },
  { href: "/regulations", label: "📜 ระเบียบ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  // Close dropdown เมื่อคลิกนอก
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) {
        setAboutOpen(false);
      }
    }
    if (aboutOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [aboutOpen]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (reportRef.current && !reportRef.current.contains(e.target as Node)) {
        setReportOpen(false);
      }
    }
    if (reportOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [reportOpen]);

  return (
    <nav className="bg-royal-gradient shadow-lg">
      <div className="h-1 bg-gradient-to-r from-gold-500 via-gold-300 to-gold-500" />
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a href="/" className="flex shrink-0 items-center gap-3">
            <Logo className="h-12 w-auto" />
            <div>
              <p className="whitespace-nowrap text-lg font-bold text-white leading-tight">ใต้ร่มพระบารมี</p>
              <p className="whitespace-nowrap text-[0.8rem] text-gold-300">ระบบติดตามโครงการ | มทร.ล้านนา</p>
            </div>
          </a>

          {/* Desktop links */}
          <div className="hidden xl:flex items-center gap-1 text-sm">
            {mainLinks.map((l) => (
              <a key={l.href} href={l.href}
                className="whitespace-nowrap rounded px-2 py-1 text-white/90 transition hover:bg-white/10 hover:text-white">
                {l.label}
              </a>
            ))}

            {/* Report dropdown — ค้นหา + รายงานรายปี */}
            <div ref={reportRef} className="relative">
              <button
                onClick={() => setReportOpen(!reportOpen)}
                className={`whitespace-nowrap rounded px-2 py-1 transition flex items-center gap-1 ${
                  reportOpen ? "bg-white/15 text-white" : "text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>📑 รายงานผล</span>
                <span className={`text-[0.8rem] transition-transform ${reportOpen ? "rotate-180" : ""}`}>▾</span>
              </button>
              {reportOpen && (
                <div className="absolute right-0 top-full z-50 mt-1 w-80 space-y-1 rounded-lg bg-white p-2 shadow-2xl ring-1 ring-slate-200">
                  <ReportSearch onDone={() => setReportOpen(false)} />
                  {reportLinks.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      onClick={() => setReportOpen(false)}
                      className="flex items-center justify-between rounded px-2 py-1.5 text-sm text-slate-700 transition hover:bg-royal-50 hover:text-royal-700"
                    >
                      {l.label}
                      {l.tag && <span className={`rounded-full px-2 text-[0.8rem] ${l.tagClass}`}>{l.tag}</span>}
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* About dropdown */}
            <div ref={aboutRef} className="relative">
              <button
                onClick={() => setAboutOpen(!aboutOpen)}
                className={`whitespace-nowrap rounded px-2 py-1 transition flex items-center gap-1 ${
                  aboutOpen ? "bg-white/15 text-white" : "text-white/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>ℹ เกี่ยวกับ</span>
                <span className={`text-[0.65rem] transition-transform ${aboutOpen ? "rotate-180" : ""}`}>▼</span>
              </button>
              {aboutOpen && (
                <div className="absolute right-0 top-full mt-1 min-w-[180px] rounded-lg bg-white shadow-2xl ring-1 ring-slate-200 overflow-hidden z-50">
                  {aboutLinks.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      onClick={() => setAboutOpen(false)}
                      className="block px-3 py-2 text-sm text-slate-700 hover:bg-royal-50 hover:text-royal-700 transition"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <a href="/admin"
              className="ml-1 rounded border border-gold-400/50 px-2 py-1 text-gold-300 transition hover:bg-gold-500/20 hover:text-gold-200">
              Admin
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="xl:hidden flex flex-col justify-center items-center gap-1.5 p-2 rounded hover:bg-white/10 transition"
            onClick={() => setOpen(!open)}
            aria-label="เมนู"
          >
            <span className={`block h-0.5 w-6 bg-white transition-all duration-300 ${open ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`block h-0.5 w-6 bg-white transition-all duration-300 ${open ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-6 bg-white transition-all duration-300 ${open ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="xl:hidden mt-2 pb-2 border-t border-white/20 pt-2 flex flex-col gap-1">
            {mainLinks.map((l) => (
              <a key={l.href} href={l.href}
                onClick={() => setOpen(false)}
                className="rounded px-3 py-2 text-white/90 text-sm transition hover:bg-white/10 hover:text-white">
                {l.label}
              </a>
            ))}
            {/* Report section in mobile */}
            <p className="mt-2 px-3 text-[0.8rem] font-bold text-gold-300">📑 รายงานผล</p>
            <div className="px-3 py-1">
              <ReportSearch onDone={() => setOpen(false)} />
            </div>
            {reportLinks.map((l) => (
              <a key={l.href} href={l.href}
                onClick={() => setOpen(false)}
                className="rounded px-3 py-2 text-white/80 text-sm transition hover:bg-white/10 hover:text-white">
                {l.label}{l.tag ? ` · ${l.tag}` : ""}
              </a>
            ))}
            {/* About section in mobile */}
            <p className="mt-2 px-3 text-[0.65rem] uppercase font-bold text-gold-300">ℹ เกี่ยวกับ</p>
            {aboutLinks.map((l) => (
              <a key={l.href} href={l.href}
                onClick={() => setOpen(false)}
                className="rounded px-3 py-2 text-white/80 text-sm transition hover:bg-white/10 hover:text-white">
                {l.label}
              </a>
            ))}
            <a href="/admin"
              onClick={() => setOpen(false)}
              className="mt-2 rounded border border-gold-400/50 px-3 py-2 text-gold-300 text-sm transition hover:bg-gold-500/20 hover:text-gold-200">
              Admin
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
