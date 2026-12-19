/**
 * คอลัมน์ขวาหน้าแรก — รายงานผลปีงบประมาณ 2570 ณ วันนี้
 * ไทม์ไลน์ตามประกาศ · เส้นทางเงิน · การปล่อย งปม. รายหน่วยงาน
 * ข้อมูลจาก fy2570-status.json (ทีมกลางอัปเดตเป็นงวด) · ขั้นปัจจุบันคำนวณจากวันที่วันนี้
 */
import status from "@/data/fy2570-status.json";

type Step = { label: string; when: string; start: string; end: string };

const baht = (n: number) => n.toLocaleString("th-TH");
const mb = (n: number | null) => (n === null ? "–" : (n / 1_000_000).toFixed(2));

/** done = จบแล้ว · cur = อยู่ในช่วง หรือขั้นถัดไปที่กำลังรอ */
function stepState(steps: Step[], today: string) {
  const curIdx = steps.findIndex((s) => today <= s.end);
  return steps.map((s, i) => {
    if (today > s.end) return "done";
    if (i === curIdx) return today >= s.start ? "cur" : "next";
    return "todo";
  });
}

export default function Report2570({ today }: { today: string }) {
  const steps = status.steps as Step[];
  const states = stepState(steps, today);
  const { money, byUnit } = status;
  const tot = byUnit.reduce(
    (a, u) => ({ count: a.count + u.count, requested: a.requested + u.requested, transferred: a.transferred + u.transferred }),
    { count: 0, requested: 0, transferred: 0 },
  );

  const flow: [string, number | null][] = [
    ["ง.8 ปี 2570", money.g8],
    ["เปิดรับ ง.9", money.g9Open],
    ["ยื่นขอ", money.requested],
    ["อนุมัติ", money.approved],
    ["โอนแล้ว", money.transferred],
  ];

  return (
    <section id="report-2570" className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <h2 className="bg-teal-700 px-4 py-2.5 text-[0.95rem] font-bold text-white">
        📊 รายงานผลปี 2570 ณ วันนี้
        <span className="block text-[0.8rem] font-normal text-white/85">
          1 ต.ค. 2569 – 30 ก.ย. 2570 · ข้อมูล ณ{" "}
          {new Date(status.asOf).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </h2>
      <div className="space-y-3 p-3.5">
        <ul>
          {steps.map((s, i) => {
            const st = states[i];
            return (
              <li
                key={s.label}
                className={`grid grid-cols-[14px_1fr_auto] items-start gap-2 border-b border-dashed border-slate-100 px-1 py-1 text-[0.85rem] ${
                  st === "cur" || st === "next" ? "rounded bg-amber-50 font-bold" : ""
                }`}
              >
                <span
                  className={`mt-1.5 h-3 w-3 rounded-full ${
                    st === "done" ? "bg-green-600" : st === "cur" ? "bg-gold-500 ring-4 ring-gold-300/50" : st === "next" ? "bg-gold-300" : "bg-slate-300"
                  }`}
                />
                <span className={st === "done" ? "text-slate-500" : "text-slate-800"}>
                  {s.label}
                  {st === "cur" && " ◀ วันนี้"}
                  {st === "next" && " ◀ ถัดไป"}
                </span>
                <span className="whitespace-nowrap text-[0.8rem] font-normal text-slate-500">{s.when}</span>
              </li>
            );
          })}
        </ul>

        <div>
          <h3 className="text-[0.9rem] font-bold text-slate-800">เส้นทางเงิน (ล้านบาท)</h3>
          <div className="mt-1 grid grid-cols-5 gap-1">
            {flow.map(([k, v]) => (
              <div key={k} className="rounded-md bg-slate-50 px-1 py-1.5 text-center">
                <b className={`block tabular-nums ${v ? "text-teal-700" : "text-slate-400"}`}>{mb(v)}</b>
                <span className="text-[0.8rem] leading-tight text-slate-500">{k}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-[0.9rem] font-bold text-slate-800">การปล่อย งปม. รายหน่วยงาน (บาท)</h3>
          <div className="overflow-x-auto">
            <table className="mt-1 w-full text-[0.85rem]">
              <thead>
                <tr className="text-[0.8rem] text-slate-500">
                  <th className="py-1 text-left font-medium">เขตพื้นที่/หน่วยงาน</th>
                  <th className="text-right font-medium">เรื่อง</th>
                  <th className="text-right font-medium">ยื่นขอ</th>
                  <th className="text-right font-medium">อนุมัติ</th>
                  <th className="text-right font-medium">โอนแล้ว</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {byUnit.map((u) => (
                  <tr key={u.unit} className="border-t border-slate-100">
                    <td className="py-1">{u.unit}</td>
                    <td className="text-right">{u.count}</td>
                    <td className="text-right">{baht(u.requested)}</td>
                    <td className="text-right">{u.approved === null ? "–" : baht(u.approved)}</td>
                    <td className="text-right">{baht(u.transferred)}</td>
                  </tr>
                ))}
                <tr className="border-t border-slate-300 font-bold">
                  <td className="py-1">รวม</td>
                  <td className="text-right">{tot.count}</td>
                  <td className="text-right">{baht(tot.requested)}</td>
                  <td className="text-right">–</td>
                  <td className="text-right">{baht(tot.transferred)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-1 text-[0.8rem] text-slate-500">
            ยอดยื่นขอยังไม่ผ่านคณะกรรมการ · หลังโอนงวดแรก ตารางนี้จะแสดงร้อยละเบิกจ่ายรายหน่วยงาน
          </p>
        </div>
      </div>
    </section>
  );
}
