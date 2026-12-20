/**
 * แถบล่างหน้าแรก — งานต่อยอดจาก ง.8 (เพิ่ม 20 ธ.ค. 2569)
 *   SkillChain  — รับรองทักษะที่ได้จากโครงการ (แผนงานพัฒนากำลังคน)
 *   แหล่งทุนต่อยอด — SF1–SF4 สป.อว. + ทุนอื่นที่เปิดรับ ผูกกับแผนงานใต้ร่มฯ
 *   ตีพิมพ์ TCI — บทความที่ตอบรับแล้ว + วารสารที่ตรวจข้อมูลแล้ว
 * ทุน: rpf_funding_calls (published) ผ่าน getPublishedCalls() · สำรองจาก pathways-2570.json
 * SkillChain + บทความตอบรับ: src/data/pathways-2570.json · รายชื่อวารสาร TCI: src/data/tci1-journals-2570.json (lib/tci) · สถานะปิดรับคำนวณจากวันนี้
 */
import data from "@/data/pathways-2570.json";
import { daysLeft, type FundingCall } from "@/lib/funding-calls";
import { AREA_ICON, TCI_AREAS, tci as tciList } from "@/lib/tci";

const planTone: Record<string, string> = {
  ผลักดันเทคโนโลยี: "bg-cyan-50 text-cyan-800 ring-cyan-200",
  พัฒนากำลังคน: "bg-amber-50 text-amber-800 ring-amber-200",
  ขับเคลื่อนองค์ความรู้: "bg-emerald-50 text-emerald-800 ring-emerald-200",
};

function PlanChip({ plan }: { plan: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[0.8rem] ring-1 ${planTone[plan] ?? "bg-slate-50 text-slate-700 ring-slate-200"}`}
    >
      {plan}
    </span>
  );
}

function Deadline({ date, label, today }: { date: string; label: string; today: string }) {
  const days = daysLeft(date, today);
  const closed = days < 0;
  return (
    <span
      className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[0.8rem] font-medium ${
        closed ? "bg-slate-100 text-slate-500" : days <= 7 ? "bg-red-50 text-red-700" : "bg-royal-50 text-royal-700"
      }`}
    >
      {closed ? `ปิดแล้ว ${label}` : `ปิด ${label} · อีก ${days} วัน`}
    </span>
  );
}

const card = "overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200";
const head = "px-4 py-2.5 text-[0.95rem] font-bold text-white";

function Source({ c }: { c: FundingCall }) {
  if (!c.source_url && !c.verified_at) return null;
  const when = c.verified_at
    ? new Date(c.verified_at).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" })
    : null;
  return (
    <p className="mt-1 text-[0.8rem] text-slate-500">
      {when && <>ตรวจจากประกาศ {when}</>}
      {c.source_url && (
        <>
          {when && " · "}
          <a href={c.source_url} target="_blank" rel="noopener noreferrer" className="text-cyan-700 hover:underline">
            ประกาศต้นทาง ↗
          </a>
        </>
      )}
    </p>
  );
}

export default function Pathways({ today, calls }: { today: string; calls: FundingCall[] }) {
  const { skillchain, tci } = data;
  // แสดงทุนที่ยังเปิด + ที่เพิ่งปิดไม่เกิน 7 วัน (ขึ้นป้าย "ปิดแล้ว")
  const shown = calls.filter((c) => daysLeft(c.deadline, today) >= -7);
  const featured = shown.filter((c) => c.featured);
  const others = shown.filter((c) => !c.featured);

  return (
    <section id="pathways" className="space-y-3">
      <h2 className="text-[1.05rem] font-bold text-royal-800">
        ต่อยอดจาก ง.8 — ทักษะ · ทุนต่อยอด · ตีพิมพ์
        <span className="block text-[0.85rem] font-normal text-slate-500">
          ผลจากโครงการใต้ร่มฯ ไปต่อได้สามทาง คนที่ผ่านโครงการได้ใบรับรองทักษะ งานที่ได้ผลขยายเป็นข้อเสนอทุนรอบใหม่ และเขียนเป็นบทความตีพิมพ์
        </span>
      </h2>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.25fr_1.15fr]">
        {/* SkillChain */}
        <div className={card}>
          <h3 className={`${head} bg-amber-600`}>
            🎓 SkillChain มทร.ล้านนา
            <span className="block text-[0.8rem] font-normal text-white/90">รับรองทักษะที่ได้จากโครงการ</span>
          </h3>
          <div className="space-y-3 p-3.5 text-[0.9rem] leading-relaxed">
            <p className="text-slate-700">
              นักศึกษา ช่าง และคนในชุมชนที่ผ่านการฝึกในโครงการ ได้ใบรับรองทักษะที่ตรวจสอบย้อนกลับได้ ต่อยอดจาก{" "}
              {skillchain.pilot}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <PlanChip plan="พัฒนากำลังคน" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {skillchain.links.map((l) => (
                <a
                  key={l.path}
                  href={`${skillchain.url}${l.path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-amber-50 px-2.5 py-2 text-[0.85rem] font-medium text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                >
                  {l.label} ↗
                </a>
              ))}
            </div>
            <a
              href={skillchain.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg bg-amber-600 px-3 py-2.5 text-center font-semibold text-white hover:bg-amber-700"
            >
              เข้าสู่ระบบ SkillChain ↗
            </a>
          </div>
        </div>

        {/* แหล่งทุนต่อยอด */}
        <div className={card}>
          <h3 className={`${head} bg-royal-600`}>
            💰 แหล่งทุนต่อยอด (SF และทุนอื่นที่เปิดรับ)
            <span className="block text-[0.8rem] font-normal text-white/85">จากประกาศทางการ · ทีมกลางตรวจก่อนเผยแพร่</span>
          </h3>
          <div className="space-y-3 p-3.5 text-[0.9rem] leading-relaxed">
            {featured.map((f) => (
              <div key={f.name} className="rounded-lg bg-slate-50 p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <b className="text-slate-800">{f.name}</b>
                  <Deadline date={f.deadline} label={f.deadline_label || f.deadline} today={today} />
                </div>
                {f.themes.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {f.themes.map((t) => (
                      <li key={t.code} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <b className="w-9 shrink-0 text-royal-700">{t.code}</b>
                        <span className="min-w-[11rem] flex-1 text-slate-700">{t.name}</span>
                        <PlanChip plan={t.plan} />
                      </li>
                    ))}
                  </ul>
                )}
                {f.brief && <p className="mt-2 text-[0.85rem] text-slate-600">{f.brief}</p>}
                {(f.minimum || f.how || f.period) && (
                  <p className="mt-2 text-[0.85rem] text-slate-600">
                    {f.minimum}
                    {f.minimum && (f.how || f.period) && <br />}
                    {[f.how, f.period].filter(Boolean).join(" · ")}
                  </p>
                )}
                <Source c={f} />
              </div>
            ))}

            <ul className="divide-y divide-slate-100">
              {others.map((c) => (
                <li key={c.name} className="py-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <b className="text-slate-800">{c.name}</b>
                    <Deadline date={c.deadline} label={c.deadline_label || c.deadline} today={today} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[0.85rem] text-slate-600">
                    <span className="min-w-[13rem] flex-1">{c.brief}</span>
                    {c.plan && <PlanChip plan={c.plan} />}
                  </div>
                  <Source c={c} />
                </li>
              ))}
              {shown.length === 0 && <li className="py-2 text-slate-500">ยังไม่มีทุนที่เปิดรับในตอนนี้</li>}
            </ul>
          </div>
        </div>

        {/* TCI */}
        <div className={card}>
          <h3 className={`${head} bg-emerald-700`}>
            📰 ตีพิมพ์วารสาร TCI
            <span className="block text-[0.8rem] font-normal text-white/90">ผลงานที่ตอบรับแล้ว และวารสารกลุ่ม 1 แยกตามสายงานใต้ร่ม</span>
          </h3>
          <div className="space-y-3 p-3.5 text-[0.9rem] leading-relaxed">
            <div className="rounded-lg bg-emerald-50 p-3 ring-1 ring-emerald-200">
              <div className="flex flex-wrap gap-1.5 text-[0.8rem]">
                <span className="rounded bg-emerald-700 px-1.5 py-0.5 font-semibold text-white">{tci.accepted.tier}</span>
                <span className="rounded bg-white px-1.5 py-0.5 text-emerald-800 ring-1 ring-emerald-200">
                  {tci.accepted.acceptedOn}
                </span>
              </div>
              <p className="mt-2 font-semibold text-slate-800">{tci.accepted.title}</p>
              <p className="mt-1 text-[0.85rem] text-slate-600">
                {tci.accepted.authors}
                <br />
                {tci.accepted.journal} {tci.accepted.issue}
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-800">
                วารสาร TCI กลุ่ม 1 ที่ตรวจค่าธรรมเนียมแล้ว {tciList.verified.length} ฉบับ
                <span className="font-normal text-slate-500"> (จากกลุ่ม 1 ทั้งหมด {tciList.tier1.length})</span>
              </p>
              <ul className="mt-1.5 space-y-2">
                {TCI_AREAS.map((area) => {
                  const js = tciList.verified.filter((j) => j.area === area);
                  const free = js.filter((j) => j.fee_thb === 0);
                  return (
                    <li key={area} className="rounded-lg bg-slate-50 px-2.5 py-2">
                      <div className="flex flex-wrap items-center justify-between gap-x-2">
                        <b className="text-slate-800">
                          {AREA_ICON[area]} {area}
                        </b>
                        <span className="text-[0.8rem] text-slate-500">
                          {js.length} ฉบับ · ไม่เก็บ {free.length}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[0.85rem] text-slate-600">
                        {(free.length ? free : js).slice(0, 2).map((j, i) => (
                          <span key={j.url}>
                            {i > 0 && " · "}
                            <a href={j.url} target="_blank" rel="noopener noreferrer" className="text-cyan-700 hover:underline">
                              {j.name}
                            </a>
                          </span>
                        ))}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <a
                href="/tci-journals"
                className="mt-2 block rounded-lg bg-emerald-700 py-2 text-center text-[0.9rem] font-semibold text-white hover:bg-emerald-800"
              >
                ดูวารสารทั้งหมด · กรองตามค่าธรรมเนียม · ค้น {tciList.tier1.length} ฉบับ →
              </a>
              <p className="mt-1 text-[0.8rem] text-slate-500">{tciList.disclaimer}</p>
            </div>
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-[0.85rem] text-amber-900">⚠️ {tci.caution}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
