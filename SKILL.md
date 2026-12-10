---
name: cartoon-2d-dunia-3d-video
description: >-
  Panduan terstruktur untuk membuat video Shorts/Reels storytelling (tema bebas) bergaya
  karakter kartun 2D "kepala bulat" yang hidup di dalam dunia 3D stylized: kamera sinematik
  terus bergerak, ekspresi wajah ganti-ganti, efek VFX, voice over naratif ekspresif,
  caption 1–2 kata di tengah layar, storyboard gabungan, dan rendering MP4 berkualitas tinggi.
  Gunakan skill ini setiap kali user meminta video animasi gaya "kartun 2D di dunia 3D",
  video cerita sejarah/fakta/cara kerja sesuatu dengan karakter kartun, atau menyebut
  gaya video seperti referensi Shorts ini.
---

# Cartoon 2D in 3D World — Story Video Workflow

Jalankan alur kerja **5 tahap berurutan** di bawah ini secara *to the point* dan terukur.
**ATURAN WAJIB:** Setiap tahap **HARUS dikonfirmasi dan disetujui user** sebelum lanjut ke tahap berikutnya. Jangan pernah melompat ke render sebelum user menyetujui *storyboard*.

---

## Tahap 1: Ide Konten (Singkat & Terukur)
Jika user belum menyebutkan detail dasar, tanyakan **hanya hal penting** secara ringkas (maksimal 4 poin):
1. **Topik & wilayah cerita** (mis. komedi/fakta unik, horor Indonesia, atau horor/thriller luar negeri — aset terpisah rapi `indonesia` vs `luar_negeri`)
2. **Bahasa & rasio video** (`id` Bahasa Indonesia atau `en` English untuk pasar internasional RPM tinggi; rasio `9:16` Vertikal — default — atau `16:9` Landscape)
3. **Target durasi** (mis. `45 detik` atau `60 detik`)
4. **Tokoh utama & gaya bahasa** (mis. Driver Ojol vs Pocong, Detektif vs Entitas Backrooms, Tukang polos vs Saingan sombong; narator santai/lucu/tegang/dramatis)

Setelah user menjawab, konfirmasi ringkasan konsep dalam 2–3 baris (tokoh, dunia/latar 3D, bahasa, alur cerita + *punchline*) dan minta persetujuan untuk lanjut ke **Tahap 2**.

---

## Tahap 2: Naskah Konten
Susun naskah **bercerita + dialog hidup** dengan komposisi alami **±60% suara narator dan ±40% suara tokoh** (kecuali user meminta khusus narator saja) dalam bahasa yang dipilih (`id` atau `en`), siap disuarakan.
- **Pola cerita & porsi suara:** pembuka langsung masuk konflik/keanehan dalam 1 kalimat narator → tokoh utama berbicara/merespons masalah → eskalasi rintangan & dialog ketegangan (tokoh vs lawan main / hantu) → twist tak terduga → penutup singkat yang lucu, menegangkan, atau "nendang". Kalimat pendek (6–14 kata), kata kerja aktif, penuh detail visual 3D.
- **Format dialog `[pembicara]` (Suara Unik & Sesuai Gender — Wajib):** awali setiap baris pergantian suara dengan tag `[narrator]`, `[nama_tokoh]`, atau `[nama_hantu]` agar mesin TTS otomatis memakai suara berbeda per tokoh dan *lip-sync* 3D hanya menggerakkan mulut tokoh yang sedang bicara. **Setiap tokoh wajib memakai suara yang berbeda dan sesuai gendernya (laki-laki vs perempuan, baik manusia maupun hantu — jangan sampai tertukar!):**
  - Gunakan nama tag yang jelas gendernya: mis. `[wanita]`, `[ibu]`, `[mbak]`, `[suster]`, `[kuntilanak]`, `[nenek_gayung]`, `[wewe_gombel]` untuk suara perempuan; `[pria]`, `[satpam]`, `[raka]`, `[andi]`, `[pocong]`, `[genderuwo]` untuk suara laki-laki.
  - Jika nama tokoh netral (mis. `[saksi]`, `[alex]`, `[korban]`), tambahkan baris komentar `# gender: nama_tokoh=female` atau `# gender: nama_tokoh=male` di bagian atas `script.txt` agar mesin TTS (`tts.js` / `gemini-tts.js`) tidak pernah salah memilih suara.
- **Khusus Mode Bahasa Inggris (`en`):** gunakan bahasa Inggris kasual-sinematik yang natural untuk audiens internasional Shorts/Reels (*hook* langsung di 2 detik pertama, tanpa kaku seperti terjemahan). Di `shots.json` (`"lang": "en"`), bisa langsung memakai **ID karakter, lokasi, dan properti berbahasa Inggris** (`park_ranger`, `shadow_man`, `detective`, `operator_911`, `ranger_tower`, `campground_night`, `forest_cabin`, `night_office`, `missing_poster`, `neon_motel_sign`, `police_tape`, dll.) serta tag suara `[narrator]`, `[detective]`, `[sheriff]`, `[park_ranger]`, `[operator_911]`, `[witness]`, `[shadow_man]`, `[ghost_woman]`, `[ghost_man]`. Contoh referensi EN: `projects/watchtower-four-en/`.
- **Format Tampilan Wajib Clean:** Tampilkan **teks naskah & dialog saja** (boleh langsung memakai awalan `[narrator]` / `[tokoh]` tiap baris ganti suara) **tanpa** label adegan (`Adegan 1`, `Scene 1`), tanpa label struktur (`Hook:`, `Isi:`, `CTA:`), dan tanpa catatan kamera/visual.

Tampilkan naskah tersebut dan **minta persetujuan user** sebelum masuk ke **Tahap 3**.

---

## Tahap 3: Naskah ke Voice Over
1. Sajikan panduan suara siap-rekam dengan memisahkan **arahan ekspresi** dan **teks dialog/narasi** agar tidak salah baca saat ditempel manual ke TTS eksternal:
   - Tampilkan **arahan nada/ekspresi** & **pembagian karakter suara** secara ringkas di luar blok teks (mis. *Narator: berat & tegang; Raka: panik; Kuntilanak: bisikan dingin*).
   - Sajikan **teks Voice Over dalam code block (` ```text ... ``` `)** sehingga muncul tombol **Copy** sekali klik. Untuk pemakaian **otomatis (`gemini-tts.js` / `tts.js`)**, biarkan tag `[narrator]` / `[nama_tokoh]` di awal baris agar suara tiap tokoh berganti otomatis (~60% narator, ~40% tokoh) dan efek hantu aktif otomatis. *(Jika user menempel manual ke UI web ElevenLabs/AI Studio, beri catatan singkat untuk memilih suara per baris tanpa membaca `[tag]`.)*
2. Tawarkan **3 opsi pembuatan Voice Over** (mendukung penuh `id` dan `en` serta multi-suara):
   - **Sistem (`edge-tts` lewat `assets-lib/tools/tts.js`):** Gratis, otomatis, dilengkapi multi-suara `[pembicara]`, *word-boundary* presisi & *30fps RMS lip-sync*:
     - Preset **Indonesia (`--lang id`)**: `id-ID-ArdiNeural` (pria/narator), `id-ID-GadisNeural` (wanita).
     - Preset **English (`--lang en`)**: `en-US-BrianMultilingualNeural` (thriller/storyteller), `en-US-AndrewMultilingualNeural` (komedi/enerjik), `en-GB-RyanNeural` (horor Gotik British), `en-US-AvaMultilingualNeural` / `en-US-EmmaMultilingualNeural` (wanita / saksi / 911).
   - **Google AI Studio (`gemini-2.5-flash-preview-tts` lewat `assets-lib/tools/gemini-tts.js`):** Suara multi-tokoh super natural & ekspresif (`Charon` narator, `Puck`/`Orus` tokoh pria, `Zephyr` wanita, `Aoede`/`Fenrir` + efek gema hantu).
   - **ElevenLabs:** Suara ultra-natural (`id` maupun `en`).
   - **Jika user memilih Google AI Studio atau ElevenLabs (Buat Semudah Kirim Chat):**
     - **Langsung buatkan file `.env`** di folder proyek dengan template siap isi (`GEMINI_API_KEY=TEMPEL_DISINI` atau `ELEVENLABS_API_KEY=TEMPEL_DISINI` + `ELEVENLABS_VOICE_ID=TEMPEL_DISINI`).
     - **Langsung berikan link file `.env` yang bisa diklik** di chat agar terbuka otomatis di editor Antigravity (`[.env](file:///.../proyek/.env)`), lalu beri instruksi super singkat: *"Klik file `.env` di atas untuk menempelkan API Key lalu tekan `Ctrl+S`, **atau** cukup kirim API Key-nya langsung di chat ini nanti saya yang masukkan."*
     - Sertakan 1 baris cara ambil API Key: Google AI Studio (`aistudio.google.com` → **Get API Key**) / ElevenLabs (`elevenlabs.io` → **Profile → API Key**). *(User juga boleh langsung kirim file `.wav/.mp3` jika sudah generate manual).*
3. Setelah user memilih dan audio selesai dibuat:
   - Untuk video *short-form* ber-retensi tinggi, rapikan jeda kosong (`silenceremove`) dan percepat tempo bila perlu (`atempo=1.15–1.25`) tanpa mengubah *pitch*.
   - Ekstrak `timeline.json` (durasi, *30fps RMS envelope* untuk *lip-sync*, dan *word timestamps* untuk *auto-caption* & pemicu animasi/kamera per kata).
   - **Minta persetujuan user** atas hasil voice over sebelum masuk ke **Tahap 4**.

---

## Tahap 4: Still Frame Storyboard (Gabungan)
> **Hemat token:** JANGAN menulis renderer baru. Gunakan mesin siap pakai `assets-lib/engine/` + dashboard `assets-lib/dashboard/`. Tugas AI hanya menulis data `assets-lib/projects/<slug>/shots.json` (+ `vo.wav` & `timeline.json` dari `tools/tts.js`). **Referensi utama gaya gerak, kamera & VFX:** `projects/aturan-kos-bu-romlah/shots.json` (dan `projects/contoh-tukang-kuburan/shots.json`).
1. Buat `projects/<slug>/shots.json` (field per shot: `start,end,location,mood,transition(cut|fade|flash|whip),camera{from{pos,target},to{pos,target},shake{at,amp,decay}},props[],characters[{id,speaker,pos,to,facing,clip,expr,timeline[{at,clip,expr}]}],vfx[],sfx[]`; `music{id,volume}`; `ratio` `9:16`/`16:9`; `lang`). Isi `"speaker"` sesuai tag `[pembicara]` agar *lip-sync* otomatis hanya menggerakkan mulut tokoh yang sedang berbicara, dan ikuti standar **Referensi Gaya `aturan-kos-bu-romlah`** di bawah (wajib pakai `timeline` karakter, kamera `from` → `to` + `shake`, transisi `whip`/`cut`/`fade`, dan VFX non-blocking). ID aset ada di `assets-lib/README.md`.
2. Render storyboard TANPA AI: arahkan user klik **🖼 Storyboard** di dashboard (`cd assets-lib && npm run dashboard` → `http://localhost:4173`) atau jalankan `node engine/render-project.js <slug> --storyboard` → `projects/<slug>/out/storyboard.png` (1 gambar per shot).
3. Periksa `storyboard.png` secara visual, kirimkan ke user, dan **minta persetujuan** (atau revisi `shots.json`) sebelum masuk ke **Tahap 5**.

---

## Tahap 5: Render Video Final
1. **Jangan render lewat AI.** Arahkan user klik **▶ Render Video** di dashboard (opsional centang *Pakai GPU* agar jauh lebih cepat) atau jalankan `node engine/render-project.js <slug>` (`RENDER_GPU=1` untuk GPU). Mesin merender deterministik (`t = frame/30`), mencampur VO + SFX + musik (ducking otomatis), encode `libx264 yuv420p crf 17 + aac 192k +faststart`, lalu memverifikasi via `ffprobe`.
2. Hasil `projects/<slug>/out/video.mp4`, frame kunci, dan status/log tampil di dashboard (tab **Hasil & Monitoring**). Cek beberapa frame kunci secara visual bila perlu.
3. Berikan tautan file `.mp4` final kepada user.

---

## Standar Visual, Animasi & Teknis (Wajib Rapi)

### 1. Karakter Kartun 2D (Gaya "Kepala Bulat")
- **Anatomi:** Kepala **bulat/oval putih besar** (`#FFFFFF`, sedikit *shading* abu tipis di bawah) dengan *outline* gelap tipis rata (`#1A1A1A`, `4–6px`). Badan **bentuk kacang/kapsul** berwarna solid sesuai peran (merah, kuning, biru, ungu, hijau) dengan detail pakaian sederhana (kancing, *badge*, tali overall, rompi, baju zirah bertitik). **Tangan & kaki berupa garis hitam tipis** (*stick limbs*) dengan ujung membulat, kaki menapak di lantai.
- **Wajah minimalis:** mata titik/oval kecil atau mata bulat besar (kaget), alis tebal ekspresif, mulut garis. Pipi tanpa warna. Tanpa hidung (atau hidung garis kecil).
- **Aksesori identitas:** topi/helm/headset/rambut berwarna (topi baseball merah, helm prajurit dengan jambul, sanggul, rambut cokelat), agar tiap tokoh mudah dikenali dari jauh.
- **Set ekspresi wajib (swap per kalimat/kata kunci):** `netral`, `sombong/smug` (mata setengah tertutup, senyum miring), `kaget` (mata bulat besar, mulut "O"), `ngakak/menyipit` (mata `> <`, gigi terlihat), `marah` (alis turun tajam), `cemas` (tetes keringat), `senang`.
- **Gerakan & `timeline` karakter (Pola `aturan-kos-bu-romlah`):** Hindari pose statis sepanjang shot untuk karakter utama/lawan main yang bereaksi. Gunakan `timeline: [{ at, clip, expr }, ...]` agar klip gerak dan ekspresi berubah di tengah shot mengikuti timing VO:
  - Contoh transisi gerak & ekspresi: `point` (`netral`) → `talk` (`seram`), `idle` (`senang`) → `idle` (`cemas`), `talk` (`marah`) → `run` (`marah`), `idle` (`netral`) → `peek` (`menyeringai`), `wave` (`kaget`) → `run` (`teror`), `float` (`seram`) → `laugh` (`smug`), `walk` (`senang`) → `idle` (`netral`).
  - Manfaatkan variasi klip sesuai konteks adegan: `handsHips`, `point`, `talk`, `idle`, `twitch`, `sneak`, `peek`, `scared`, `wave`, `run`, `walk`, `float`, `laugh`.
- **Lip-sync & gestur:** saat tokoh "berbicara"/bereaksi, gunakan **5+ bentuk mulut** (`closed`, `small_open`, `mid_open`, `wide_open`, `round_o`, `smile_e`) berbasis *RMS amplitude* audio; selain itu mulut mengikuti ekspresi. Tambahkan *breathing bob*, kedipan mata, *squash & stretch* kecil saat melompat/kaget, dan gestur tangan (menunjuk, memukul palu, menekan tombol, melambai).
- **Integrasi 3D:** karakter adalah *plane* 2D yang **menghadap kamera (billboard sumbu-Y)**, memakai `alphaTest` sehingga **memberi bayangan nyata di lantai 3D**, dan bisa tertutup objek di depannya (depth benar). Gunakan *rim/outline* putih tipis agar tetap kontras di latar gelap.
- **Figuran:** kerumunan/pasukan = salinan karakter yang sama dengan variasi warna & aksesori, diberi sedikit *offset* animasi agar tidak seragam.

### 2. Dunia 3D Stylized & Pencahayaan
- **Gaya lingkungan:** 3D *semi-realistic stylized* seperti game modern — tekstur sederhana namun rapi (rumput, kayu, batu bata, logam panel, lantai kotak-kotak), proporsi sedikit kartun, objek properti cerita dibuat jelas dan besar (mesin, tombol, wahana, senjata, kendaraan).
- **Variasi lokasi:** 3–5 lokasi sesuai cerita (mis. ruang kontrol → kamar mandi pesawat → luar angkasa; lapangan siang → malam bulan purnama → hari peresmian). Perubahan waktu (siang/senja/malam/hujan) dipakai untuk menandai lompatan waktu cerita.
- **Pencahayaan sinematik:** `DirectionalLight` + bayangan lembut (`PCFSoftShadowMap`), `HemisphereLight` untuk langit, lampu aksen berwarna (neon, obor, lampu panggung), *tone mapping* `ACESFilmic`, *bloom* (`UnrealBloomPass`) untuk lampu/ledakan, sinar volumetrik/kabut tipis (`FogExp2`) untuk kedalaman, dan *depth of field* ringan (`BokehPass`) pada shot close-up.
- **Langit:** gradasi biru cerah dengan awan *low-poly* putih, atau langit malam berbintang dengan bulan bercahaya.

### 3. Kamera, Shot & Transisi (Kunci Gaya `aturan-kos-bu-romlah`)
- **Kamera selalu bergerak (`from` → `to`):** setiap shot wajib menganimasikan `pos` dan `target` (`camera.from` → `camera.to`) — gunakan *push-in/dolly-in* perlahan untuk membangun tegang, *sweep/pan* dari properti ke karakter, atau *pull-back* untuk melepas ketegangan/aksi lari.
- **Camera Shake terarah:** tambahkan `camera.shake` (`{ at, amp, decay }`, mis. `amp: 0.14–0.20`, `decay: 5–6`) tepat pada momen kaget, kemunculan entitas, atau adegan kejaran.
- **Ganti shot & transisi cepat:** shot baru mengikuti segmen narasi/dialog (ideal **1,5–3 detik per shot** untuk gaya edukasi sejarah/fakta unik). Kombinasikan `fade` (pembuka/penutup/lompatan waktu), `cut` (dialog cepat), dan **`whip`** (perpindahan lokasi cepat atau momen kejar-kejaran/tegang).
- **Sudut dramatis, macro & depth layering:**
  - **0–2 detik Hook Aksi/Objek:** buka langsung dengan *macro/close-up* objek ikonik (`iron_bomb`, `gold_pan`, `newspaper_prop`, `papan_nama`) atau aksi dramatis.
  - **Kontras skala & kedalaman:** letakkan tokoh dominan/marah di *foreground* (lebih besar/dekat kamera) sementara tokoh yang tertekan berada di *midground/background*, untuk memunculkan komposisi sinematik 3D yang kuat.
  - **Pencahayaan kontras hangat-dingin:** padukan cahaya hangat (api unggun, lentera tambang, obor) dengan latar malam biru tua atau ruang tertutup (`war_camp_night`, `gold_mine`).

### 4. VFX & Detail Aksi (Kunci Gaya `aturan-kos-bu-romlah`)
- **VFX 3D terarah & tidak menutupi wajah:**
  - `ikon` (`opts: { kind: "question" | "exclaim" }`, opsional `until`) di atas kepala karakter saat bingung, curiga, atau kaget/marah.
  - `kabut_tanah` (`pos: [0, 0.05, -2]`) untuk atmosfer malam/angker.
  - `asap` & `aura_gelap` saat kemunculan hantu/entitas — **posisikan agak ke samping atau di belakang karakter** (`scale: ~0.65–1.0`) agar wajah dan ekspresi karakter tetap terlihat jelas.
- Efek partikel tambahan untuk momen aksi: **ledakan bola api** (`ledakan`), percikan api (`sparks` / `percikan`), kilau emas/*glitter* (`gold_sparkle` / `glitter`), debu (`debu`), serpihan terbang, salju/hujan, jejak cahaya (*light trail*).
- **Properti In-World Storytelling:** gunakan `newspaper_prop` (koran headline), `iron_bomb`, `gold_pan`, `papan_nama`, `papan_bukti`, dan `missing_poster` agar seluruh informasi cerita tampil di dalam dunia 3D.
- Objek mekanis wajib bergerak (roda berputar, tuas ditarik, layar UI menyala "GO/NO GO", angka berjalan).
- UI di dalam dunia (layar monitor, papan nama, spanduk, pita polisi, papan bukti, papan tulis) dibuat sebagai tekstur kanvas di permukaan 3D — **bukan** kartu yang menempel di layar — dan otomatis mengikuti bahasa video (`lang: "id"` atau `lang: "en"`).
- **Tanpa judul besar menempel di layar, tanpa kartu UI overlay, tanpa progress bar.** Semua informasi visual ada *di dalam* dunia 3D.

### 5. Auto-Caption & Safezone
- **Auto-Caption gaya pendek:** **1–2 kata per tampilan** (maks 3 kata bila sangat pendek), berganti tepat mengikuti *word timestamps*.
- **Tipografi caption:** font sans tebal statis `.ttf` (**Montserrat `800ExtraBold`** atau Nunito `900Black` sebagai cadangan), ukuran besar (`64–80px` untuk `1080×1920`), **putih** (`#FFFFFF`), *outline stroke* hitam tebal (`#000000`, `6–8px`, `paint-order="stroke"`) + *drop shadow* lembut. **Tanpa pill/kotak latar.** Huruf mengikuti ejaan asli (kapital hanya di awal kalimat).
- **Animasi caption:** *pop-in* cepat (scale `0.85 → 1.0`, 80–120 ms) setiap kata baru; tanpa highlight warna.
- **Posisi caption:** **di tengah horizontal**, sedikit di bawah tengah layar (untuk `1080×1920` di kisaran `y: 1320–1380`), selalu di atas lapisan 3D (overlay 2D terakhir).
- **Safezone:** Semua elemen penting berada dalam margin aman (`80px` kiri/kanan, `110px` atas, `>350px` ruang aman bawah pada `9:16`). Wajah tokoh utama diatur agar tidak tertutup caption (komposisi wajah di sepertiga atas–tengah).

### 6. Audio
- Voice over naratif sebagai lapisan utama (normalisasi ke `-14 LUFS`).
- Tambahkan **SFX** pendek tersinkron aksi (whoosh di setiap whip-pan, pop untuk ekspresi kaget, klik tombol, ledakan, sorakan kerumunan) dan **musik latar** ringan bernuansa sesuai cerita di volume rendah (`-24` s/d `-20 dB` di bawah VO, *ducking* saat VO bicara). Gunakan hanya aset audio bebas lisensi atau yang dibuat sendiri.

### 7. Catatan Teknis
- **Stack:** Node.js + `three` + `puppeteer` (Chrome headless, flag `--use-gl=angle` atau `--enable-gpu`; fallback `--use-angle=swiftshader`) + `@resvg/resvg-js` untuk tekstur karakter/caption + FFmpeg.
- Render tiap frame dengan memanggil fungsi `renderFrame(frameIndex)` di halaman lalu ambil hasil kanvas (`canvas.toDataURL`/`readPixels`) — jangan merekam layar secara real-time.
- Simpan semua parameter shot di satu file `shots.json` agar revisi storyboard cukup mengubah data, tanpa menulis ulang renderer.
- Gunakan font statis `.ttf` (bukan variabel/`.woff`) untuk teks yang dirender lewat `@resvg/resvg-js`.
- Batasi jumlah bayangan dinamis & partikel agar render tetap stabil; *bake* ulang tekstur karakter hanya saat ekspresi/mulut berubah (cache per kombinasi).
