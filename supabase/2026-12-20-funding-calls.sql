-- ============================================================================
-- ตารางแหล่งทุนต่อยอด (หน้าแรก · แถบ "ต่อยอดจาก ง.8" และการ์ด "ทุนต่อยอด")
-- สร้าง 20 ธันวาคม 2569 · รันใน Supabase SQL Editor
-- ============================================================================
--
-- ปัญหา
--   รายการทุนอยู่ในไฟล์ src/data/pathways-2570.json ต้องแก้โค้ดและ push ทุกครั้งที่มีทุนใหม่
--
-- สิ่งที่ทำ
--   1. rpf_funding_calls  — ทุนหนึ่งรอบต่อหนึ่งแถว สถานะ draft (ร่าง) / published (เผยแพร่) / closed (ปิด)
--   2. rpf_admin_keys     — เก็บ SHA-256 ของรหัสแอดมิน (ไม่มี policy ใด ๆ → anon อ่านไม่ได้)
--   3. ฟังก์ชัน SECURITY DEFINER สำหรับแอดมิน: ดูทั้งหมด · บันทึก · เปลี่ยนสถานะ
--      ทุกฟังก์ชันตรวจรหัสกับ rpf_admin_keys ก่อน
--   4. seed ทุน 4 รอบที่หน้าแรกแสดงอยู่ตอนนี้ (สถานะ published)
--
-- ความปลอดภัย
--   anon อ่านได้เฉพาะแถว published · anon เขียนตารางตรงไม่ได้ (ไม่มี policy INSERT/UPDATE/DELETE)
--   การเขียนทำผ่านฟังก์ชันที่ต้องมีรหัสเท่านั้น · ไม่มีการลบแถว (เปลี่ยนเป็น closed แทน)
--
-- หลังรันไฟล์นี้ ต้องทำอีกหนึ่งขั้น (คนรันพิมพ์รหัสเองใน SQL Editor ห้ามใส่รหัสในไฟล์นี้)
--   ใช้ค่าเดียวกับ ADMIN_PASSWORD ใน Vercel:
--
--   INSERT INTO rpf_admin_keys (scope, key_hash)
--   VALUES ('funding', encode(extensions.digest('<รหัสแอดมิน>', 'sha256'), 'hex'))
--   ON CONFLICT (scope) DO UPDATE SET key_hash = EXCLUDED.key_hash;
--
-- รันซ้ำได้ (idempotent) · ทั้งไฟล์อยู่ใน BEGIN/COMMIT
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ---------------------------------------------------------------------------
-- 1. ตารางทุน
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rpf_funding_calls (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,                 -- ชื่อทุน/ประกาศ
  agency         TEXT,                          -- หน่วยให้ทุน เช่น วช. บพท. สป.อว.
  deadline       DATE NOT NULL,                 -- วันปิดรับ (ใช้นับวันที่เหลือ)
  deadline_label TEXT,                          -- ข้อความวันปิดรับที่แสดง เช่น "22 ธ.ค. 2569 16.30 น."
  brief          TEXT,                          -- วงเงิน ระยะเวลา เงื่อนไขหลัก (บรรทัดเดียว)
  plan           TEXT CHECK (plan IN ('ผลักดันเทคโนโลยี','พัฒนากำลังคน','ขับเคลื่อนองค์ความรู้')),
  themes         JSONB NOT NULL DEFAULT '[]',   -- ประเด็นย่อย [{code,name,plan}] เช่น SF1–SF4
  how            TEXT,                          -- วิธียื่น
  period         TEXT,                          -- ช่วงดำเนินงาน/รายงาน
  minimum        TEXT,                          -- ผลผลิตขั้นต่ำ
  featured       BOOLEAN NOT NULL DEFAULT false,-- แสดงเป็นกล่องใหญ่ด้านบนของการ์ด
  source_url     TEXT,                          -- ลิงก์ประกาศต้นทาง
  source_note    TEXT,                          -- ที่มาเมื่อไม่มีลิงก์ เช่น "หนังสือ อว 0407/ว 13968"
  status         TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','closed')),
  origin         TEXT NOT NULL DEFAULT 'manual' CHECK (origin IN ('manual','cron','agent')),
  verified_at    DATE,                          -- วันที่คนตรวจกับประกาศจริงแล้วกดเผยแพร่
  verified_by    TEXT,
  notes          TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, deadline)
);

CREATE INDEX IF NOT EXISTS rpf_funding_calls_status_deadline ON rpf_funding_calls (status, deadline);

ALTER TABLE rpf_funding_calls ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "public read published funding calls" ON rpf_funding_calls
    FOR SELECT USING (status = 'published');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------------------
-- 2. รหัสแอดมิน (เก็บแค่ hash · ไม่มี policy → anon/authenticated อ่านไม่ได้)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rpf_admin_keys (
  scope    TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL
);
ALTER TABLE rpf_admin_keys ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION rpf_check_admin_key(p_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT EXISTS (
    SELECT 1 FROM rpf_admin_keys
    WHERE scope = 'funding'
      AND key_hash = encode(extensions.digest(coalesce(p_key, ''), 'sha256'), 'hex')
  );
$$;

-- ---------------------------------------------------------------------------
-- 3. ฟังก์ชันแอดมิน
-- ---------------------------------------------------------------------------

-- ดูทุกแถว (รวมร่างและปิดแล้ว)
CREATE OR REPLACE FUNCTION rpf_funding_calls_admin_list(p_key TEXT)
RETURNS SETOF rpf_funding_calls
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = public, extensions
AS $$
BEGIN
  IF NOT rpf_check_admin_key(p_key) THEN
    RAISE EXCEPTION 'รหัสแอดมินไม่ถูกต้อง' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT * FROM rpf_funding_calls ORDER BY
    CASE status WHEN 'draft' THEN 0 WHEN 'published' THEN 1 ELSE 2 END, deadline;
END $$;

-- เพิ่ม (ไม่มี id) หรือแก้ (มี id) · บันทึกเป็นร่างเสมอ ยกเว้นแถวที่เผยแพร่อยู่แล้ว
CREATE OR REPLACE FUNCTION rpf_funding_call_save(p_key TEXT, p JSONB)
RETURNS rpf_funding_calls
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE r rpf_funding_calls;
BEGIN
  IF NOT rpf_check_admin_key(p_key) THEN
    RAISE EXCEPTION 'รหัสแอดมินไม่ถูกต้อง' USING ERRCODE = '42501';
  END IF;
  IF coalesce(trim(p->>'name'), '') = '' OR (p->>'deadline') IS NULL THEN
    RAISE EXCEPTION 'ต้องมีชื่อทุนและวันปิดรับ';
  END IF;

  IF (p->>'id') IS NULL THEN
    INSERT INTO rpf_funding_calls (name, agency, deadline, deadline_label, brief, plan, themes, how, period,
                                   minimum, featured, source_url, source_note, origin, notes)
    VALUES (trim(p->>'name'), p->>'agency', (p->>'deadline')::date, p->>'deadline_label', p->>'brief',
            nullif(p->>'plan', ''), coalesce(p->'themes', '[]'::jsonb), p->>'how', p->>'period',
            p->>'minimum', coalesce((p->>'featured')::boolean, false), nullif(p->>'source_url', ''),
            nullif(p->>'source_note', ''), coalesce(nullif(p->>'origin', ''), 'manual'), p->>'notes')
    RETURNING * INTO r;
  ELSE
    UPDATE rpf_funding_calls SET
      name = trim(p->>'name'), agency = p->>'agency', deadline = (p->>'deadline')::date,
      deadline_label = p->>'deadline_label', brief = p->>'brief', plan = nullif(p->>'plan', ''),
      themes = coalesce(p->'themes', '[]'::jsonb), how = p->>'how', period = p->>'period',
      minimum = p->>'minimum', featured = coalesce((p->>'featured')::boolean, false),
      source_url = nullif(p->>'source_url', ''), source_note = nullif(p->>'source_note', ''),
      notes = p->>'notes', updated_at = now()
    WHERE id = (p->>'id')::uuid
    RETURNING * INTO r;
    IF r.id IS NULL THEN RAISE EXCEPTION 'ไม่พบทุนที่จะแก้'; END IF;
  END IF;
  RETURN r;
END $$;

-- เปลี่ยนสถานะ · เผยแพร่ได้เมื่อมีที่มา (ลิงก์หรือหมายเหตุ) และต้องระบุผู้ตรวจ
CREATE OR REPLACE FUNCTION rpf_funding_call_set_status(p_key TEXT, p_id UUID, p_status TEXT, p_by TEXT DEFAULT NULL)
RETURNS rpf_funding_calls
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE r rpf_funding_calls;
BEGIN
  IF NOT rpf_check_admin_key(p_key) THEN
    RAISE EXCEPTION 'รหัสแอดมินไม่ถูกต้อง' USING ERRCODE = '42501';
  END IF;
  IF p_status NOT IN ('draft','published','closed') THEN
    RAISE EXCEPTION 'สถานะไม่ถูกต้อง';
  END IF;
  SELECT * INTO r FROM rpf_funding_calls WHERE id = p_id;
  IF r.id IS NULL THEN RAISE EXCEPTION 'ไม่พบทุน'; END IF;
  IF p_status = 'published' THEN
    IF coalesce(r.source_url, r.source_note, '') = '' THEN
      RAISE EXCEPTION 'ต้องใส่ลิงก์หรือที่มาของประกาศก่อนเผยแพร่';
    END IF;
    IF coalesce(trim(p_by), '') = '' THEN
      RAISE EXCEPTION 'ต้องระบุชื่อผู้ตรวจก่อนเผยแพร่';
    END IF;
  END IF;
  UPDATE rpf_funding_calls SET
    status = p_status,
    verified_at = CASE WHEN p_status = 'published' THEN current_date ELSE verified_at END,
    verified_by = CASE WHEN p_status = 'published' THEN trim(p_by) ELSE verified_by END,
    updated_at = now()
  WHERE id = p_id RETURNING * INTO r;
  RETURN r;
END $$;

REVOKE ALL ON FUNCTION rpf_check_admin_key(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION rpf_funding_calls_admin_list(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION rpf_funding_call_save(TEXT, JSONB) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION rpf_funding_call_set_status(TEXT, UUID, TEXT, TEXT) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. seed — ทุน 4 รอบที่หน้าแรกแสดงอยู่ (ตรวจกับประกาศ 21 พ.ย.–20 ธ.ค. 2569)
-- ---------------------------------------------------------------------------
INSERT INTO rpf_funding_calls
  (name, agency, deadline, deadline_label, brief, plan, themes, how, period, minimum, featured,
   source_url, source_note, status, origin, verified_at, verified_by)
VALUES
  ('สป.อว. ถ่ายทอดองค์ความรู้และเทคโนโลยีจากสถาบันอุดมศึกษา (ภาคเหนือ)', 'สป.อว.', '2026-12-30', '30 ธ.ค. 2569',
   NULL, 'ผลักดันเทคโนโลยี',
   '[{"code":"SF1","name":"จากทุนอัตลักษณ์สู่เศรษฐกิจมูลค่าสูง","plan":"ขับเคลื่อนองค์ความรู้"},
     {"code":"SF2","name":"ลดการเผาและปรับตัวต่อภูมิอากาศจากฐานชุมชน","plan":"ผลักดันเทคโนโลยี"},
     {"code":"SF3","name":"ครัวเรือนมั่นคง สังคมสูงวัยมีรายได้","plan":"พัฒนากำลังคน"},
     {"code":"SF4","name":"เกษตรผลิตภาพสูงด้วยนวัตกรรม","plan":"ผลักดันเทคโนโลยี"}]'::jsonb,
   'Full Proposal ลงนามแล้ว ส่ง Word + PDF ผ่าน Google Form โครงการละ 1 แบบฟอร์ม · แจ้งผลทางอีเมล ม.ค. 2570',
   'ดำเนินงาน ม.ค.–พ.ค. 2570 · รายงานฉบับสมบูรณ์ภายใน 14 พ.ค. 2570',
   'ขั้นต่ำต่อโครงการ 200 คนไม่นับซ้ำ · 1 หลักสูตร · 1 รายการนำไปใช้จริง · 1 จังหวัด · ระบุ TRL/SRL และ SROI',
   true, 'https://forms.gle/3aHMtQocCaZfbwji8', 'โปสเตอร์และคู่มือ สป.อว. ภาคเหนือ ปีงบ 2569 (ประสานงาน ม.เชียงใหม่)',
   'published', 'manual', '2026-12-16', 'ทีมกลาง'),
  ('วช. แผนงานวิจัยเพื่อท้องถิ่น ทรัพยากรธรรมชาติและสิ่งแวดล้อมในชุมชน 2570', 'วช.', '2026-12-22', '22 ธ.ค. 2569 16.30 น.',
   '≤ 1.5 ล้านบาท · 12 เดือน · อาสาสิ่งแวดล้อม ≥ 150 คน · รับเฉพาะนวัตกรรมที่เสร็จแล้วพร้อมใช้', 'ขับเคลื่อนองค์ความรู้',
   '[]'::jsonb, NULL, NULL, NULL, false,
   NULL, 'หนังสือ วช. อว 0407/ว 13968 และประกาศ 5 พ.ย. 2569',
   'published', 'manual', '2026-11-25', 'ทีมกลาง'),
  ('บพท. Local Enterprises 2570', 'บพท.', '2027-01-07', '7 ม.ค. 2570 17.00 น. (NRIIS)',
   'ประเภท 1.1/1.2 ≤ 4 ล้านบาท · ประเภท 2 ≤ 2 ล้านบาท · 12 เดือน · ต้องมีธุรกิจชุมชนจริง', 'ขับเคลื่อนองค์ความรู้',
   '[]'::jsonb, NULL, NULL, NULL, false,
   'https://pmua.or.th/33415/', NULL,
   'published', 'manual', '2026-12-14', 'ทีมกลาง'),
  ('สวก. คืนป่า ทำยาจากพืช 2570', 'สวก.', '2027-01-15', '15 ม.ค. 2570 23.59 น. (NRIIS)',
   'TRL 3 ขึ้นไป · 4 กรอบ 18 ประเด็น', 'ผลักดันเทคโนโลยี',
   '[]'::jsonb, NULL, NULL, NULL, false,
   'https://www.arda.or.th/research_fund', 'โปสเตอร์ประกาศ สวก. (ยังไม่มีประกาศฉบับเต็ม)',
   'published', 'manual', '2026-12-17', 'ทีมกลาง')
ON CONFLICT (name, deadline) DO NOTHING;

COMMIT;

-- ตรวจหลังรัน
--   SELECT status, count(*) FROM rpf_funding_calls GROUP BY status;     -- published 4
--   SELECT count(*) FROM rpf_admin_keys;                               -- 1 (หลังใส่รหัส)
