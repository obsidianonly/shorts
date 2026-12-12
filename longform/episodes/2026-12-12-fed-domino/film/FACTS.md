# FACTS: what each on-screen claim rests on

Every reading and every number in the narration is a fact in `../data.json` (validated by `validate_long.py`, listed in
`../ที่มา.md`). This file covers what appears only in the picture.

| On screen | Basis |
|---|---|
| "อาคารสำนักงานใหญ่ Fed", 38.893°N 77.046°W | Marriner S. Eccles Federal Reserve Board Building, 20th St & Constitution Ave NW, Washington DC (Federal Reserve Board, "Board Building" location). The NAIP 2025 frame shows it under renovation; the film does not mention the renovation. |
| "หมู่บ้านจัดสรร ชานเมืองฟีนิกซ์", 33.215°N 111.594°W | Residential subdivision in Queen Creek, Arizona (Phoenix metro), as seen in USGS NAIP 2025. The film states only that homes like these are bought with long loans; it does not claim the imagery shows a rate effect. |
| "ซิลิคอนแวลลีย์", office parks near 37.41°N 121.98°W | Santa Clara / Sunnyvale, California (NAIP 2024). |
| "ซานตาคลารา · ลูกค้าของ SVB ส่วนใหญ่: บริษัทเทคและสตาร์ทอัพ" | Fed SVB review (2023-04-28): SVBFG "provided financial services predominantly to companies in the technology and life sciences sectors". |
| "ย่านการเงิน แมนฮัตตันตอนล่าง", 40.707°N 74.009°W | Wall Street area, New York (NAIP 2024/2025). |
| "“Inflation remains elevated.”" | FOMC statement, 2026-12-09 (data.json fed_dec2026). |
| Rate, mortgage, yield and index traces | FRED month-end values in series.json. |
| Discount bars (1% → 5%, "ตัวอย่างสมมติ") and the loan/deposit spread bars ("ภาพประกอบกลไก") | Illustrations, labelled as such on screen; not data. |
| "ประกาศผลราวตีสอง เวลาไทย" | FOMC statements are released at 2:00 p.m. ET (data.json fomc_8). |
