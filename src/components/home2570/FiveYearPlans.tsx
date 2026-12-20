/**
 * คอลัมน์ซ้ายหน้าแรก — แผน 5 ปี (2571–2575) ที่แผนงานต้องเดินตาม
 * ปี 2570 คือปีเตรียมตัว · ข้อความถอดจากโน้ต vault งบประมาณ2571 (ทุกแผนยังเป็นฉบับร่าง)
 */
import Link from "next/link";

const ROAD = [
  { y: "2570", t: "เตรียม", now: true },
  { y: "2571", t: "ซ่อม" },
  { y: "2572–73", t: "เสริม" },
  { y: "2574–75", t: "สร้าง" },
];

const PLANS = [
  {
    h: "แผนพัฒนาฯ ฉบับที่ 14 (ร่าง)",
    p: "เสาหลัก TRUST — แผนงานตอบเสาหลักที่ 3 ยกระดับทุนมนุษย์ · 4 ทรัพยากรและสิ่งแวดล้อม · 5 วิจัยและนวัตกรรม",
  },
  {
    h: "แผน อว. ด้านการอุดมศึกษา 2571–2575 (ร่าง)",
    p: "กำลังคนทักษะสูง · การเรียนรู้ตลอดชีวิต (Lifelong Learning) · พลิกโฉมมหาวิทยาลัย",
  },
  {
    h: "กรอบยุทธศาสตร์ มทร.ล้านนา 2571–2575 (ร่าง)",
    p: "3 มิติ: การเรียนการสอน · วิจัยและบริการวิชาการ · บริหารจัดการ — เรือธง Lifelong Learning & Reskilling Hub · Clean Energy & Climate Resilience",
  },
  {
    h: "สวพส. แผนพัฒนาพื้นที่สูงอย่างยั่งยืน 2571–2575 (ร่าง)",
    p: "811 แห่ง 3,912 กลุ่มบ้าน · แผนงาน 1.4 สังคมแห่งการเรียนรู้ · 1.5 พลังงานทางเลือก · 3.6 และ 3.8 พัฒนาบุคลากร",
  },
  {
    h: "มูลนิธิโครงการหลวง แผนพัฒนาพื้นที่ 2571–2575 (ร่าง)",
    p: "วิจัยปรับปรุงพันธุ์ · หัตถกรรมร่วมสมัย · พลังงานทางเลือก · ฐานข้อมูล",
  },
];

// ตาม ง.8 ปี 2571 ข้อ 8 (plans.py: P1 ผลักดัน · P2 พัฒนากำลังคน · P3 ขับเคลื่อน)
const MAP = ["ผลักดันเทคโนโลยี → เสาหลัก 4, 5", "พัฒนากำลังคน → เสาหลัก 3", "ขับเคลื่อนองค์ความรู้ → เสาหลัก 3, 5"];

export default function FiveYearPlans() {
  return (
    <section id="five-year" className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
      <h2 className="bg-slate-600 px-4 py-2.5 text-[0.95rem] font-bold text-white">
        🧭 แผน 5 ปีที่ต้องเดินตาม
        <span className="block text-[0.8rem] font-normal text-white/85">
          2571–2575 · ปี 2570 คือปีเตรียมตัว
        </span>
      </h2>
      <div className="space-y-2.5 p-3.5">
        <div className="grid grid-cols-4 gap-1">
          {ROAD.map((r) => (
            <div
              key={r.y}
              className={`rounded-md px-1 py-1.5 text-center text-[0.8rem] ${
                r.now ? "bg-gold-300 font-bold text-slate-900" : "bg-slate-100 text-slate-600"
              }`}
            >
              {r.y}
              <br />
              {r.t}
            </div>
          ))}
        </div>

        {PLANS.map((x) => (
          <div key={x.h} className="rounded-lg px-3 py-2 ring-1 ring-slate-200">
            <h3 className="text-[0.9rem] font-bold text-slate-800">{x.h}</h3>
            <p className="text-[0.85rem] leading-snug text-slate-600">{x.p}</p>
          </div>
        ))}

        <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
          <h3 className="text-[0.9rem] font-bold text-slate-800">การปรับตัวของแผนงาน</h3>
          <p className="text-[0.85rem] leading-snug text-slate-600">
            ง.8 ปี 2571 ส่งแล้ว 18 ธ.ค. 2569 (3 แผนงาน 8 ล้านบาท) · จากทุนตั้งต้นสู่การต่อยอดทุน ·
            ผูกรายวิชาและนักวิจัยรายใหม่
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {MAP.map((m) => (
              <span key={m} className="rounded-full bg-royal-50 px-2 py-0.5 text-[0.8rem] text-royal-700">
                {m}
              </span>
            ))}
          </div>
        </div>
        <Link href="/foundation" className="block text-right text-[0.85rem] font-medium text-cyan-700 hover:underline">
          ที่มาและแผนงาน →
        </Link>
      </div>
    </section>
  );
}
