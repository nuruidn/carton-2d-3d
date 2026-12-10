# Pustaka Aset Mandiri — `cartoon-2d-dunia-3d-video`

Pustaka aset **berdiri sendiri** (tidak terhubung dengan skill lain) dan **terpisah rapi antara wilayah Indonesia dan Luar Negeri** agar penyusunan cerita lebih mudah.

## 🇮🇩 Paket INDONESIA

- **Karakter Indonesia (`characters/indonesia.js` — 46 tokoh):**
  - **Stiman & Lokal Indonesia (16):** `stiman_polos`, `stiman_cewek`, `stiman_kacamata`, `stiman_topi`, `ojol`, `tukang_paket`, `penjual_warung`, `anak_kos`, `pelajar_sma`, `pak_rt`, `tukang_bakso`, `tukang_parkir`, `perawat_indo`, `montir`, `penjaga_warnet`, `satpam_komplek`
  - **Horor & Mistis Indonesia (30):** `pocong`, `kuntilanak`, `genderuwo`, `tuyul`, `wewe_gombel`, `suster_ngesot`, `leak`, `banaspati`, `dukun`, `ustadz`, `sundel_bolong`, `kuyang`, `buto_ijo`, `palasik`, `nyi_roro`, `jenglot`, `hantu_jeruk`, `hansip`, `kuntilanak_merah`, `pocong_hitam`, `penari_mistis`, `nenek_gayung`, `orang_bunian`, `babi_ngepet`, `siluman_ular`, `hantu_kolong`, `mbah_juru_kunci`, `pedagang_malam`, `pengantin_gaib`, `pendaki_gunung`
- **Lokasi TKP Indonesia (`LOCATION_IDS_INDO` — 36 lokasi):**
  - *Umum & Keseharian (Sawah, Pantai & Perahu, Minimarket, Sekolah, Stasiun, Pasar, Alun-alun, Rumah, Kafe):* `sawah_desa`, `pantai_perahu`, `perahu_tengah_laut`, `minimarket`, `halaman_sekolah`, `stasiun_krl`, `pasar_pagi`, `taman_alun`, `ruang_tamu_indo`, `kafe_kopi`
  - *Jalanan & Keseharian Malam (Ojol, Kurir, Anak Kos, Satpam, Montir, Warnet, Warkop):* `jalan_raya_malam`, `jalan_tol_sepi`, `komplek_perumahan`, `gang_kampung`, `kosan_malam`, `kamar_kos`, `warung_malam`, `bengkel_motor`, `warnet_malam`, `jalan_desa_gelap`, `lapangan`, `konstruksi`, `pantai_pulau`
  - *Tempat Angker & Mistis Indonesia (Pocong, Kuntilanak, Genderuwo, Nenek Gayung, Penari Mistis, Ratu Pantai Selatan, dll.):* `joglo_tua`, `kuburan`, `rumah_sakit`, `kebun_pisang`, `pos_ronda`, `sekolah_tua`, `jembatan_angker`, `kamar_mandi_tua`, `gunung_pendakian`, `pantai_selatan`, `pendopo_penari`, `sumur_angker`, `pasar_malam_sepi`
- **Properti TKP Indonesia (`PROP_IDS_INDO` — 38 properti):** `perahu_nelayan`, `joran_pancing`, `motor_ojol`, `tumpukan_paket`, `gerobak_warung`, `kasur_kos`, `tiang_listrik`, `gapura_kuburan`, `bak_mandi_tua`, `spanduk_warung`, `kemenyan`, `kain_kafan`, `payung_kuburan`, `lilin_pesugihan`, `kursi_roda_tua`, `gerobak_malam`, `gamelan_saron`, `gong_jawa`, `pohon_kamboja`, `bambu_kuning`, `ranjang_tua`, `lemari_antik`, `jam_bandul`, `tugu_desa`, `topeng_barong`, `tikar_gayung`, `nisan`, `keranda`, `sesajen`, `petromaks`, `kursi_goyang`, `kentongan`, `sumur_tua`, `keris_pajangan`, `papan_nama`, `obor`, `gerobak`, `pintu_berderit`
- **Audio Indonesia:** 8 SFX lokal (klakson & mesin motor, notif ojol, lakban paket, mangkuk bakso, peluit parkir, kipas kos, bedug) + 21 SFX horor Indo tegang + 4 loop musik (`santai_lokal`, `horor_indo_tegang`, `ritual_mistis`, `horor_nusantara`).

## 🌍 Paket LUAR NEGERI

- **Karakter Luar Negeri (`characters/luar_negeri.js` — 77 tokoh + alias EN):**
  - **Umum, Profesi & Sejarah/Western (22):** `tukang`, `saingan`, `astronot`, `prajurit`, `ilmuwan`, `raja`, `warga`, `bos`, `koki`, `dokter`, `pilot`, `bajak_laut`, `ninja`, `robot`, `guru`, `pemadam`, `paramedic`, `samurai`, `warlord`, `miner`, `tycoon`, `prospector`
  - **Horor Luar Negeri (28):** `vampir`, `zombie`, `mumi`, `serigala`, `penyihir`, `badut`, `hantu_sprei`, `boneka`, `reaper`, `pastor`, `frankenstein`, `drakula_putri`, `biarawati_gelap`, `dokter_wabah`, `orang_sawah`, `slender`, `wendigo`, `mimic_gelap`, `gargoyle_hidup`, `boneka_ventriloquist`, `hantu_pelaut`, `sosok_senyum`, `krampus`, `poltergeist`, `zombie_dokter`, `hantu_pengantin_barat`, `shadow_man`, `mothman`
  - **Thriller Menyeramkan (27):** `detektif`, `polisi`, `pembunuh_topeng`, `agen`, `dokter_gila`, `jurnalis`, `saksi`, `sosok_hoodie`, `hacker`, `penjaga_malam`, `ilmuwan_hazmat`, `sheriff`, `tahanan`, `supir_taksi`, `pembunuh_gergaji`, `pemimpin_sekte`, `penjaga_mercusuar`, `peneliti_anomali`, `pasien_kamar_gelap`, `kolektor_topeng`, `operator_911`, `petualang_kabin`, `park_ranger`, `motel_clerk`, `fbi_director`, `camp_counselor`, `night_nurse`
  - **Alias ID Bahasa Inggris (`CHARACTER_ALIASES_EN`):** mendukung langsung ID Inggris seperti `detective`, `cop`, `agent`, `fbi_agent`, `witness`, `journalist`, `night_guard`, `hazmat_scientist`, `inmate`, `taxi_driver`, `cult_leader`, `lighthouse_keeper`, `anomaly_researcher`, `masked_killer`, `mad_doctor`, `hooded_figure`, `cabin_survivor`, `counselor`, `nurse`, `astronaut`, `scientist`, `soldier`, `king`, `chef`, `doctor`, `pirate`, `teacher`, `firefighter`, `vampire`, `werewolf`, `mummy`, `witch`, `clown`, `doll`, `priest`, `dark_nun`, `plague_doctor`, `scarecrow`, `ghost_sailor`, `smiling_entity`, `ghost_bride`, `man`, `woman`, `ghost`.
- **Lokasi TKP Luar Negeri (`LOCATION_IDS_LUAR` — 44 lokasi + alias EN):**
  - *Umum & Profesi:* `ruang_kontrol`, `luar_angkasa`, `kastil`, `kota`, `dapur`, `lab_sains`, `panggung_teater`, `ruang_kantor_malam`, `diner_amerika`, `supermarket`, `bandara_gate`, `perpustakaan`, `taman_hiburan`, `pabrik_mesin`, `museum_sejarah`, `stadion_olahraga`, `dermaga_pancing`, `teluk_yacht`, `war_camp_night`, `gold_mine`
  - *Horor & Thriller Luar Menyeramkan:* `mansion_gotik`, `hutan_kabin`, `gang_neon`, `ruang_interogasi`, `stasiun_bawah`, `motel_malam`, `loteng_gelap`, `ladang_jagung`, `mercusuar_badai`, `lab_bawah_tanah`, `backrooms`, `sirkus_angker`, `pom_bensin_gurun`, `kapal_hantu`, `gereja_tua`, `hutan_salju_wendigo`, `ruang_isolasi`, `ruang_sekte`, `dalam_lift`, `gerbong_kereta`, `kastil_drakula`, `jalanan_hutan_malam`, `ranger_tower`, `campground_night`
  - **Alias Lokasi Bahasa Inggris (`LOCATION_ALIASES_EN`):** `forest_cabin`, `night_motel`, `desert_gas_station`, `subway_station`, `interrogation_room`, `dark_attic`, `cornfield`, `storm_lighthouse`, `underground_lab`, `haunted_circus`, `ghost_ship`, `old_church`, `elevator`, `train_car`, `american_diner`, `night_office`, `police_precinct`, `library`, `airport_gate`, `outer_space`, `control_room`, `gothic_mansion`, dll.
- **Properti TKP Luar Negeri (`PROP_IDS_LUAR` — 57 properti + alias EN):** termasuk `iron_bomb`, `gold_pan`, `newspaper_prop`, `missing_poster`, `neon_motel_sign`, `perahu_dayung`, `perahu_motor`, `pompa_bensin`, `kotak_telepon`, `kapsul_anomali`, `papan_ouija`, `balon_merah`, `jeruji_penjara`, `mesin_arcade_rusak`, `tanda_bahaya_bio`, dan 42 properti lainnya (mendukung alias EN seperti `police_tape`, `evidence_board`, `warning_sign`, `gas_pump`, `phone_booth`, `ouija_board`, `red_balloon`, `campfire`, `tombstone`, `coffin`, dll.).
- **Audio Luar Negeri & Umum:** 35 SFX horor/thriller luar (termasuk Backrooms hum, sirine anomali, balon meletus, tawa badut, gergaji, lonceng kapal hantu, 911 putus, `dispatch_radio`, `amber_alert`, `motion_sensor`, `cabin_door_slam`, `elevator_ding`, `police_radio_chatter`) + 26 SFX umum + 12 loop musik (`horor_anomali_luar`, `true_crime_en`, `cabin_dread_en`, `horor_barat`, `thriller`, `misteri_detektif`, `tegang_kejar`, `lucu`, `petualangan`, `dramatis`, `sci_fi`, `sedih_haru`).

## 🎬 Dashboard & Mesin Render (tanpa AI / tanpa token)
- Jalankan: `npm run dashboard` → buka http://localhost:4173 (atau klik `buka-dashboard.bat` di Windows).
- Fitur: daftar proyek + status, **▶ Render Video**, **🖼 Storyboard**, **■ Stop**, progress bar + ETA, pemutar video, info `ffprobe` (resolusi/durasi/ukuran/audio), frame kunci, riwayat & log render, editor `shots.json`, pembuat Voice Over gratis (`edge-tts`), katalog lembar kontak aset, centang **Pakai GPU**.
- CLI setara: `node engine/render-project.js <slug> [--storyboard]` (`RENDER_GPU=1` untuk GPU).
- Struktur proyek: `projects/<slug>/shots.json` (+ `vo.wav`, `timeline.json`, `script.txt`) → hasil di `projects/<slug>/out/` (`video.mp4`, `storyboard.png`, `thumbs/`). Contoh: `projects/contoh-tukang-kuburan/`.
- Catatan kecepatan: mode default (software GL) ≈ 70 detik render per 1 detik video; dengan GPU jauh lebih cepat.

## Total Koleksi
- **123 Tokoh** (`46` Indonesia + `77` Luar Negeri + alias EN) + **26 Klip Rig Natural** + **10 Ekspresi** + **6 Viseme**
- **80 Lokasi 3D** (`36` Indonesia + `44` Luar Negeri + alias EN)
- **95 Properti 3D** (`38` Indonesia + `57` Luar Negeri + alias EN)
- **15 VFX 3D Deterministik**
- **90 SFX + 16 Loop Musik Stereo WAV** (bebas lisensi, bebas clipping)

## Mode Dwibahasa (`id` & `en`)
- **Voice Over & Lip-Sync otomatis (`tools/tts.js`):**
  ```bash
  node tools/tts.js --lang en --preset thriller --text "Never open door 217." --out ./out
  node tools/tts.js --lang id --preset horror --text "Jangan pernah menoleh ke belakang." --out ./out
  ```
- **Preset suara EN (`tools/i18n.js`):** `story` (Brian US), `comedy` (Andrew US), `horror` (Brian US dark), `thriller` (Brian US tense), `gothic` (Ryan UK), `female` (Ava US), `whisper` (Emma US).
- **Teks Properti & Lokasi 3D:** kirim `{ lang: 'en' }` pada `createProp(...)` atau `createLocation(...)` agar pita polisi (`POLICE LINE • DO NOT CROSS`), papan bukti (`CASE #1`), papan tulis (`DON'T LOOK BACK...`), dan rambu otomatis berbahasa Inggris.
