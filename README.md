# หุ้นอเมริกา: YouTube Shorts อัตโนมัติ

ทำคลิป Shorts ภาษาไทย 60–90 วินาที สไตล์กระดาษตัดแปะ เกี่ยวกับหุ้นอเมริกา วันละ 1 คลิป อัตโนมัติ

- **เริ่มต้นใช้งาน:** อ่าน [SETUP.md](SETUP.md)
- **ขั้นตอนทุกคืน:**
  1. GitHub ดึงข้อมูล (`.github/workflows/fetch-data.yml`, `pipeline/fetch_data.py`)
  2. Claude เขียนบท (`automation/ROUTINE.md`)
  3. GitHub ทำเสียง ประกอบวิดีโอ และอัปโหลด (`make-video.yml`, `pipeline/make_video.py`, `render/`, `pipeline/upload_youtube.py`)
- **ตัวอย่างบท:** `episodes/_sample/script.json`

ฟอนต์ Mitr / Itim ใช้สัญญาอนุญาต SIL OFL (`assets/fonts/OFL.txt`) โลโก้บริษัทเป็นเครื่องหมายการค้าของเจ้าของแต่ละราย ใช้เพื่อระบุบริษัทในการรายงานข่าวเท่านั้น
