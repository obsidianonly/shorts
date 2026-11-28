# คู่มือตั้งค่าครั้งแรก (ทำครั้งเดียว ~45 นาที)

ระบบนี้ทำ YouTube Shorts ช่อง **"หุ้นอเมริกา"** วันละ 1 คลิปโดยอัตโนมัติ คุณต้องทำ 7 ขั้นตอนด้านล่างครั้งเดียว
ติดตรงไหน แคปหน้าจอส่งให้ Claude ได้เลย

> 🔒 รหัสทุกตัวในคู่มือนี้ **ห้ามแปะในแชทหรือในไฟล์** ให้ใส่ใน GitHub Secrets (ขั้นที่ 5) เท่านั้น
> ระหว่างทำ ให้จดรหัสไว้ใน Notepad ชั่วคราว ใส่ครบแล้วค่อยลบทิ้ง

---

## ภาพรวม: ทุกคืนระบบทำอะไร

| เวลาไทย | ใครทำ | ทำอะไร |
|---|---|---|
| 04:30 | GitHub (ขั้นที่ 1) | ดึงข้อมูลหุ้น งบการเงิน ข่าว และตรวจตัวเลขจาก 2 แหล่ง |
| 05:00 | Claude (งานตั้งเวลา) | อ่านข้อมูล หาเหตุผลเบื้องหลัง และเขียนบทภาษาไทย |
| ~05:15 | GitHub (ขั้นที่ 2) | สร้างเสียง (Gemini) ประกอบวิดีโอกระดาษตัดแปะ แล้วอัปขึ้น YouTube แบบ **ส่วนตัว** |
| 06:45 | GitHub (ขั้นที่ 3) | ตรวจว่าวันนี้มีคลิปแล้ว ถ้าไม่มี **ส่งอีเมลแจ้งคุณ** |
| ตื่นนอน | คุณ | เปิด YouTube Studio ดูคลิป แล้วเปลี่ยนเป็น **สาธารณะ** |

---

## ขั้นที่ 1: สมัคร Gemini API key (ฟรี) สำหรับเสียงพากย์

1. เข้า https://aistudio.google.com/apikey แล้วล็อกอินด้วยบัญชี Google
2. กด **Create API key**
3. คัดลอกรหัส (ขึ้นต้นด้วย `AIza...`) จดไว้ในชื่อ **GEMINI_API_KEY**

## ขั้นที่ 2: สมัคร Finnhub API key (ฟรี) สำหรับข้อมูลงบและข่าว

1. เข้า https://finnhub.io/register แล้วสมัครด้วยอีเมล
2. หน้า Dashboard จะแสดง **API Key**
3. คัดลอกไว้ในชื่อ **FINNHUB_API_KEY**

## ขั้นที่ 3: ขอสิทธิ์ให้ระบบอัปโหลดเข้าช่อง YouTube

ขั้นนี้ยาวที่สุด ค่อย ๆ ทำทีละข้อ **ใช้บัญชี Google เดียวกับที่เป็นเจ้าของช่อง YouTube**

**3.1 สร้างโปรเจกต์**
1. เข้า https://console.cloud.google.com
2. กดชื่อโปรเจกต์ที่แถบบนสุด → **New Project** → ตั้งชื่อ `hun-america-shorts` → **Create**
3. รอสักครู่ แล้วเลือกโปรเจกต์นี้ที่แถบบนสุด

**3.2 เปิด YouTube API**
1. ช่องค้นหาด้านบน พิมพ์ `YouTube Data API v3` → กดผลลัพธ์ → **Enable**

**3.3 ตั้งค่าหน้าขออนุญาต (OAuth consent screen)**
1. เมนูซ้าย ☰ → **APIs & Services** → **OAuth consent screen** (หรือ **Google Auth Platform**) → **Get started**
2. App name: `Hun America Shorts`, User support email: อีเมลของคุณ → Next
3. Audience: เลือก **External** → Next
4. Contact information: ใส่อีเมลของคุณ → Next → ติ๊กยอมรับ → **Create**
5. ไปที่เมนู **Audience** → ใต้ "Publishing status" กด **Publish app** → **Confirm**
   (สำคัญ ถ้าไม่ทำ สิทธิ์จะหมดอายุทุก 7 วัน)

**3.4 สร้างกุญแจ (Client)**
1. ไปที่เมนู **Clients** → **Create client**
2. Application type: **Web application**, Name: `shorts`
3. ใต้ **Authorized redirect URIs** กด **Add URI** แล้วใส่:
   `https://developers.google.com/oauthplayground`
4. กด **Create** หน้าจอจะแสดง **Client ID** และ **Client secret**
   คัดลอกไว้ในชื่อ **YT_CLIENT_ID** และ **YT_CLIENT_SECRET**

**3.5 ขอ Refresh token** (รหัสที่ทำให้ระบบอัปโหลดได้เรื่อย ๆ)
1. เข้า https://developers.google.com/oauthplayground
2. กดรูป **⚙️ (เฟือง)** มุมขวาบน → ติ๊ก **Use your own OAuth credentials** → ใส่ Client ID และ Client secret จากข้อ 3.4 → ปิดหน้าต่าง
3. ช่องด้านซ้าย "Input your own scopes" ใส่: `https://www.googleapis.com/auth/youtube.upload` → กด **Authorize APIs**
4. เลือกบัญชี Google ของช่อง
   - ถ้าขึ้น "Google hasn't verified this app" ให้กด **Advanced** → **Go to Hun America Shorts (unsafe)** (ปลอดภัย เพราะเป็นแอปของคุณเอง)
   - กด **Continue** / **Allow**
5. กลับมาที่ Playground กด **Exchange authorization code for tokens**
6. คัดลอก **Refresh token** (ขึ้นต้นด้วย `1//...`) ไว้ในชื่อ **YT_REFRESH_TOKEN**

## ขั้นที่ 4: ตั้ง repo ให้พร้อม

1. เข้า https://github.com/obsidianonly/shorts → **Settings**
2. **General** → เลื่อนลงล่างสุด "Danger Zone" → **Change visibility** → **Public**
   (ทำให้ GitHub Actions ใช้ฟรีไม่จำกัด รหัสใน Secrets ยังไม่มีใครเห็น)
3. **Actions → General** → ส่วน "Workflow permissions" เลือก **Read and write permissions** → **Save**

## ขั้นที่ 5: ใส่รหัสใน GitHub Secrets

1. repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**
2. เพิ่มทีละตัว (ช่อง Name พิมพ์ตามนี้เป๊ะ ช่อง Secret วางรหัส):

| Name | ได้มาจาก |
|---|---|
| `GEMINI_API_KEY` | ขั้นที่ 1 |
| `FINNHUB_API_KEY` | ขั้นที่ 2 |
| `YT_CLIENT_ID` | ขั้นที่ 3.4 |
| `YT_CLIENT_SECRET` | ขั้นที่ 3.4 |
| `YT_REFRESH_TOKEN` | ขั้นที่ 3.5 |
| `SEC_USER_AGENT` | พิมพ์ `HunAmericaShorts อีเมลของคุณ` (หน่วยงาน SEC ของสหรัฐฯ ขอให้ระบุผู้ติดต่อ) |

## ขั้นที่ 6: เพลงประกอบและรูปช่อง

1. **เพลง:** เข้า YouTube Studio → **Audio Library** (คลังเสียง) → เลือกเพลงสบาย ๆ 3–5 เพลง (แนว Ambient/Cinematic ที่ "ไม่ต้องให้เครดิต") → ดาวน์โหลด
2. ใน GitHub เปิดโฟลเดอร์ `assets/music` → **Add file → Upload files** → ลากไฟล์ .mp3 มาวาง → **Commit changes**
3. **รูปช่อง:** อัปโหลดเข้า `assets/` แบบเดียวกัน แล้ว **ตั้งชื่อไฟล์ว่า `channel.png`** (รูปสี่เหลี่ยมจัตุรัส)
   หรือส่งรูปให้ Claude ใส่ให้ก็ได้

## ขั้นที่ 7: ทดสอบ

1. repo → แท็บ **Actions** → เลือก **2 - Make video and upload** → **Run workflow**
   - episode: `_sample`, Upload to YouTube: ✅ ติ๊ก → **Run workflow**
2. รอ ~10 นาที จนขึ้นเครื่องหมาย ✅ สีเขียว
3. เปิด YouTube Studio → **Content** จะเห็นคลิปตัวอย่างแบบส่วนตัว (ดูเสร็จลบทิ้งได้)
4. ถ้าขึ้น ❌ สีแดง กดเข้าไปดู แล้วแคปหน้าจอส่งให้ Claude

---

## ใช้งานประจำวัน

- **ทุกเช้า:** YouTube Studio → Content → คลิปใหม่ (ส่วนตัว) → ดูความถูกต้อง → เปลี่ยน Visibility เป็น **Public**
- **ถ้าได้อีเมลจาก GitHub ว่า "Morning check failed"** แปลว่าวันนี้ไม่มีคลิป ส่งข้อความในอีเมลให้ Claude ช่วยดูได้
- **ดูคลิปก่อนอัป/โหลดเก็บ:** Actions → รายการล่าสุดของ "2 - Make video" → ส่วน Artifacts → `video` (เก็บไว้ 7 วัน)

## ข้อจำกัดของบริการฟรีที่ควรรู้

- **Gemini ฟรี:** วันละประมาณ 15 ครั้ง ระบบใช้วันละ 1 ครั้ง และข้อความที่ส่งเข้าแบบฟรี Google อาจนำไปพัฒนา AI ได้ (บทข่าวหุ้นไม่ใช่ข้อมูลลับ)
- **Claude Pro:** งานตั้งเวลารันได้ 5 ครั้ง/วัน ระบบใช้ 1 ครั้ง และใช้โควตาการใช้งานปกติของคุณด้วย
- **YouTube:** อัปโหลดผ่าน API ได้ 100 คลิป/วัน ระบบใช้ 1
