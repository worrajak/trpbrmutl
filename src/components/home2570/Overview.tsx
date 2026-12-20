/**
 * แถบภาพรวมบนสุดของหน้าแรก (เพิ่ม 20 ธ.ค. 2569) — เปิดหน้าแล้วเห็นทุกเรื่องในจอเดียว
 * การ์ดเล็ก 6 ใบ แต่ละใบกดแล้วเลื่อนไปที่รายละเอียดด้านล่าง (#five-year #g9-intake #report-2570 #pathways)
 * ตัวเลขอ่านจาก fy2570-status.json · g9-2570-topics.json · pathways-2570.json ไม่พิมพ์ซ้ำ
 */
import status from "@/data/fy2570-status.json";
import topics from "@/data/g9-2570-topics.json";
import paths from "@/data/pathways-2570.json";
import { daysLeft, type FundingCall } from "@/lib/funding-calls";
import { tci } from "@/lib/tci";

type Topic = { slots: number; budgetEach: number };
const mb = (n: number) => (n / 1_000_000).toFixed(2);
const thDate = (d: string) =>
  new Date(d).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });

function Tile({
  href,
  icon,
  title,
  tone,
  children,
  external,
}: {
  href: string;
  icon: string;
  title: string;
  tone: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className={`flex items-center justify-between px-3 py-1.5 text-[0.85rem] font-bold text-white ${tone}`}>
        <span>
          {icon} {title}
        </span>
        <span className="text-white/80 group-hover:text-white">{external ? "↗" : "↓"}</span>
      </div>
      <div className="flex-1 space-y-1.5 px-3 py-2.5 text-[0.85rem] leading-snug text-slate-600">{children}</div>
    </a>
  );
}

const Big = ({ v, unit }: { v: string; unit: string }) => (
  <div>
    <b className="text-[1.35rem] tabular-nums leading-none text-royal-700">{v}</b>{" "}
    <span className="text-[0.8rem] text-slate-500">{unit}</span>
  </div>
);

export default function Overview({ today, calls: fundingCalls }: { today: string; calls: FundingCall[] }) {
  const list = (topics as unknown as { topicsList: Topic[] }).topicsList;
  const slots = list.reduce((s, t) => s + t.slots, 0);
  const steps = status.steps;
  const curIdx = steps.findIndex((s) => today <= s.end);
  const cur = curIdx >= 0 ? steps[curIdx] : undefined;
  const inStep = cur && today >= cur.start;
  const next = cur && inStep ? steps[curIdx + 1] : undefined;
  const pct = Math.min(100, Math.round((status.intake.submitted / slots) * 100));

  const calls = fundingCalls
    .map((c) => ({ name: c.name, days: daysLeft(c.deadline, today) }))
    .filter((c) => c.days >= 0)
    .sort((a, b) => a.days - b.days);
  const nearest = calls[0];

  return (
    <section aria-label="ภาพรวม" className="space-y-2">
      <h2 className="flex flex-wrap items-baseline gap-x-2 text-[1rem] font-bold text-royal-800">
        ภาพรวมแผนงานใต้ร่มพระบารมี ปีงบประมาณ 2570
        <span className="text-[0.85rem] font-normal text-slate-500">ณ {thDate(today)} · กดการ์ดเพื่อดูรายละเอียด</span>
      </h2>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Tile href="#five-year" icon="🧭" title="แผน 5 ปี" tone="bg-royal-700">
          <div className="flex flex-wrap gap-1">
            {[
              ["2570", "เตรียม", true],
              ["2571", "ซ่อม", false],
              ["72–73", "เสริม", false],
              ["74–75", "สร้าง", false],
            ].map(([y, t, on]) => (
              <span
                key={String(y)}
                className={`rounded px-1.5 py-0.5 text-[0.8rem] ${on ? "bg-gold-400 font-bold text-royal-900" : "bg-slate-100 text-slate-600"}`}
              >
                {y} {t}
              </span>
            ))}
          </div>
          <p>เดินตามแผน 5 ฉบับ: แผนฯ 14 · อว. · มทร.ล้านนา · สวพส. · มูลนิธิโครงการหลวง</p>
          <p className="text-slate-500">ง.8 ปี 2571 ส่งแล้ว 3 แผนงาน 8 ล้านบาท</p>
        </Tile>

        <Tile href="#g9-intake" icon="📢" title="รับข้อเสนอ ง.9" tone="bg-royal-600">
          <Big v={`${status.intake.submitted}/${slots}`} unit="ข้อเสนอ / ที่เปิดรับ" />
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-royal-400" style={{ width: `${pct}%` }} />
          </div>
          <p>
            ขอ {mb(status.money.requested)} จาก {mb(status.money.g9Open)} ล้านบาท
          </p>
          {status.intake.oversubscribed.length > 0 && (
            <p className="text-amber-700">ยื่นเกินช่อง {status.intake.oversubscribed.length} การ์ด</p>
          )}
        </Tile>

        <Tile href="#report-2570" icon="📊" title="รายงานผล ณ วันนี้" tone="bg-cyan-700">
          {cur ? (
            <>
              <p className="text-[0.8rem] text-slate-500">{inStep ? "อยู่ขั้น" : "ขั้นถัดไป"}</p>
              <p className="font-bold text-slate-800">
                {cur.label} <span className="font-normal text-slate-500">({cur.when})</span>
              </p>
              {next && (
                <p>
                  ต่อไป {next.label} {next.when}
                </p>
              )}
            </>
          ) : (
            <p className="font-bold text-slate-800">ดำเนินการครบทุกขั้นแล้ว</p>
          )}
          <p className="text-slate-500">
            โอนแล้ว {mb(status.money.transferred)} ล้านบาท · อนุมัติ{" "}
            {status.money.approved == null ? "รอประกาศผล" : `${mb(status.money.approved)} ล้านบาท`}
          </p>
        </Tile>

        <Tile href="#pathways" icon="💰" title="ทุนต่อยอด" tone="bg-royal-800">
          <Big v={String(calls.length)} unit="แหล่งทุนที่ยังเปิดรับ" />
          {nearest && (
            <p>
              ปิดก่อน: <b className="text-slate-800">{nearest.name.split(" ").slice(0, 2).join(" ")}</b>{" "}
              <span className={nearest.days <= 7 ? "font-bold text-red-700" : ""}>อีก {nearest.days} วัน</span>
            </p>
          )}
          <p className="text-slate-500">ผูกกับสามแผนงาน · ทีมกลางตรวจก่อนเผยแพร่</p>
        </Tile>

        <Tile href="#pathways" icon="📰" title="ตีพิมพ์ TCI" tone="bg-emerald-700">
          <Big v="1" unit={`เรื่องตอบรับ · ${paths.tci.accepted.tier}`} />
          <p className="line-clamp-2 text-slate-700">{paths.tci.accepted.title}</p>
          <p className="text-slate-500">วารสารกลุ่ม 1 ตรวจค่าธรรมเนียมแล้ว {tci.verified.length} ฉบับ · ไม่เก็บ {tci.verified.filter((j) => j.fee_thb === 0).length}</p>
        </Tile>

        <Tile href={paths.skillchain.url} external icon="🎓" title="SkillChain" tone="bg-amber-600">
          <p>รับรองทักษะของนักศึกษา ช่าง และคนในชุมชนที่ผ่านโครงการ ตรวจสอบย้อนกลับได้</p>
          <span className="mt-1 block rounded-lg bg-amber-600 px-2 py-1.5 text-center font-semibold text-white group-hover:bg-amber-700">
            เข้าสู่ระบบ SkillChain
          </span>
        </Tile>
      </div>
    </section>
  );
}
