/**
 * คอลัมน์กลางหน้าแรก — แผนรับข้อเสนอ ง.9 ปี 2570 (ตามประกาศ ลว. 23 พ.ย. 2569)
 * จำนวนช่องรายแผนงานคำนวณจาก g9-2570-topics.json · จำนวนที่ยื่นจาก fy2570-status.json
 */
import Link from "next/link";
import topics from "@/data/g9-2570-topics.json";
import status from "@/data/fy2570-status.json";

type Topic = { plan: string; slots: number; budgetEach: number };

const mb = (n: number) => (n / 1_000_000).toFixed(2);

export default function G9Intake() {
  const list = (topics as unknown as { topicsList: Topic[] }).topicsList;
  const slots = list.reduce((s, t) => s + t.slots, 0);
  const money = list.reduce((s, t) => s + t.slots * t.budgetEach, 0);
  const { intake } = status;

  return (
    <section id="g9-intake" className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <h2 className="bg-royal-600 px-4 py-2.5 text-[0.95rem] font-bold text-white">
        📢 แผนรับข้อเสนอ ง.9 ปี 2570
        <span className="block text-[0.8rem] font-normal text-white/85">ตามประกาศ ลว. 23 พ.ย. 2569</span>
      </h2>
      <div className="space-y-3 p-3.5">
        <div className="grid grid-cols-3 gap-2">
          {[
            [String(slots), "โครงการที่เปิดรับ"],
            [mb(money), "ล้านบาท"],
            [String(intake.submitted), "ข้อเสนอที่ยื่นแล้ว"],
          ].map(([v, k]) => (
            <div key={k} className="rounded-lg bg-slate-50 px-2 py-2 text-center">
              <b className="block text-xl tabular-nums text-royal-700">{v}</b>
              <span className="text-[0.8rem] text-slate-500">{k}</span>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          {intake.byPlan.map((p) => {
            const open = list.filter((t) => t.plan === p.plan).reduce((s, t) => s + t.slots, 0) || p.slots;
            const pct = Math.min(100, Math.round((p.submitted / open) * 100));
            return (
              <div key={p.plan}>
                <div className="flex justify-between gap-2 text-[0.85rem]">
                  <b className="text-slate-800">
                    แผนงาน {p.plan} {p.name}
                  </b>
                  <span className="shrink-0 tabular-nums text-slate-600">
                    ยื่น {p.submitted} / เปิด {open}
                  </span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-royal-400" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-lg px-3 py-2 ring-1 ring-slate-200">
          <h3 className="text-[0.9rem] font-bold text-slate-800">การ์ดที่มีผู้ยื่นเกินจำนวน</h3>
          <ul className="text-[0.85rem] text-slate-600">
            {intake.oversubscribed.map((o) => (
              <li key={o.card}>
                {o.card} {o.name} — ยื่น {o.submitted} ต่อ {o.slots} ช่อง
              </li>
            ))}
          </ul>
        </div>

        <Link href="/g9-2570" className="block text-right text-[0.85rem] font-medium text-cyan-700 hover:underline">
          ดูการ์ดหัวข้อทั้ง {slots} โครงการ และกติกาการรับ →
        </Link>
      </div>
    </section>
  );
}
