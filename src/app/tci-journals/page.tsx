import { Metadata } from "next";
import Link from "next/link";
import paths from "@/data/pathways-2570.json";
import { tci, thDate } from "@/lib/tci";
import { Tier1Browser, VerifiedBrowser } from "@/components/tci/TciBrowser";

/**
 * /tci-journals — วารสาร TCI กลุ่ม 1 สำหรับส่งผลงานจากโครงการใต้ร่มพระบารมี (เพิ่ม 20 ธ.ค. 2569)
 * ข้อมูล: src/data/tci1-journals-2570.json (สรุปจากโน้ต TCI1-วารสาร-2569-12-20.md ของ session TCI)
 */

export const metadata: Metadata = {
  title: "วารสาร TCI กลุ่ม 1 สำหรับส่งบทความ | ใต้ร่มพระบารมี",
  description:
    "วารสาร TCI กลุ่ม 1 ที่ตรวจค่าธรรมเนียมแล้ว แยกตามสายงานใต้ร่มพระบารมี (วิศวกรรม-พลังงาน เกษตร สิ่งแวดล้อม พัฒนาชุมชน) และรายชื่อกลุ่ม 1 ทั้งหมด",
};

export default function TciJournalsPage() {
  const a = paths.tci.accepted;
  const free = tci.verified.filter((j) => j.fee_thb === 0).length;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/#pathways" className="text-[0.85rem] text-cyan-700 hover:underline">
          ← กลับหน้าแรก
        </Link>
        <h1 className="mt-1 text-xl font-bold text-emerald-800">📰 วารสาร TCI กลุ่ม 1 สำหรับส่งผลงานจากโครงการ</h1>
        <p className="text-[0.9rem] text-slate-600">
          TCI {tci.tciRound} · กลุ่ม 1 ทั้งหมด {tci.tier1.length} ฉบับ · ตรวจค่าธรรมเนียมแล้ว {tci.verified.length} ฉบับ
          (ไม่เก็บ {free} ฉบับ) · ตรวจ {thDate(tci.checked)}
        </p>
      </div>

      <p className="rounded-lg bg-amber-50 px-3 py-2 text-[0.85rem] text-amber-900 ring-1 ring-amber-200">⚠️ {tci.disclaimer}</p>

      <section className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
        <h2 className="font-bold text-emerald-800">ผลงานที่ตอบรับแล้ว</h2>
        <p className="mt-1 font-semibold text-slate-800">{a.title}</p>
        <p className="text-[0.85rem] text-slate-600">
          {a.authors} · {a.journal} {a.issue} · {a.tier} · {a.acceptedOn}
        </p>
        <p className="mt-2 text-[0.85rem] text-slate-700">
          วารสารนี้ใช้แม่แบบ 1 คอลัมน์กับบทความที่ส่งตั้งแต่ 1 ต.ค. 2569 —{" "}
          <a href={tci.kmutnbTemplate} target="_blank" rel="noopener noreferrer" className="text-cyan-700 hover:underline">
            แม่แบบจากวารสาร ↗
          </a>
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[1.05rem] font-bold text-royal-800">
          ก. ตรวจค่าธรรมเนียมแล้ว {tci.verified.length} ฉบับ — แยกตามสายงานของโครงการใต้ร่ม
        </h2>
        <p className="text-[0.85rem] text-slate-600">
          อ่านจากหน้า about · submissions · announcement ของแต่ละวารสาร · ตัวเลขคือยอดสูงสุดที่ผู้แต่งภายนอกจ่าย ·
          &quot;ไม่ระบุ&quot; แปลว่าหน้าเว็บไม่บอก ไม่ได้แปลว่าฟรี
        </p>
        <VerifiedBrowser journals={tci.verified} />
      </section>

      {tci.notInTci.length > 0 && (
        <section className="rounded-xl bg-red-50 p-4 ring-1 ring-red-200">
          <h2 className="font-bold text-red-800">ข. โฆษณาว่าตีพิมพ์ฟรี แต่ไม่พบในฐาน TCI</h2>
          <p className="text-[0.85rem] text-red-900">ค้นฐาน TCI กลุ่ม 1–3 เมื่อ {thDate(tci.checked)} ไม่พบ — นับเป็นผลงาน TCI ไม่ได้</p>
          <ul className="mt-2 space-y-1 text-[0.9rem]">
            {tci.notInTci.map((j) => (
              <li key={j.url}>
                <a href={j.url} target="_blank" rel="noopener noreferrer" className="font-medium text-red-800 hover:underline">
                  {j.name} ↗
                </a>
                <span className="block text-[0.85rem] text-slate-600">{j.note}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-2">
        <h2 className="text-[1.05rem] font-bold text-royal-800">ค. รายชื่อ TCI กลุ่ม 1 ทั้งหมด {tci.tier1.length} ฉบับ</h2>
        <Tier1Browser journals={tci.tier1} />
      </section>

      <p className="text-[0.8rem] text-slate-500">
        ที่มา: TCI / ThaiJo · ข้อมูลกลุ่ม 2 และแม่แบบของวารสารอื่นนอกจาก มจพ. ยังไม่ได้รวบรวม
      </p>
    </div>
  );
}
