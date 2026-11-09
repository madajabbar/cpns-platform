# SPESIFIKASI ASET ILUSTRASI — Cpns Platform (Game Assets)

Status: Tool gambar image_generate gagal total (DashScope HTTP 403, provider error — blocker eksternal/auth). Aset dirancang sebagai **spesifikasi produksi** siap pakai oleh tool gambar lain (Midjourney / Stable Diffusion / DALL-E / etc.)

## GAYA KONSISTEN (prefiks WAJIB di SEMUA prompt)

`flat storybook illustration, warm palette, JRPG adventure style, plain cream background, clean sharp edges, soft shadows`

- Palet hangat: krem, oranye lembut, sienna
- Latar polos krem lembut (#F5E6C8 / #EAE0C8) → mudah dipotong (cutout) ke PNG transparan
- Tanpa latar kompleks, tepi tegas, bayangan lembut

---

## 1. heroine.png — Pemain Perempuan (full body, pose 3/4 menghadap kanan)

**Aspect:** portrait | **Format:** PNG, latar krem polos (cutout-ready)

```
A young Indonesian woman full body in 3/4 pose facing right, wearing a cream white hijab and a navy blue blazer, holding a glowing fountain pen with sparkles, warm flat storybook illustration, warm cream and soft orange and sienna palette, JRPG adventure style, plain soft cream background, clean sharp edges, soft shadows
```

---

## 2. kak_nara.png — NPC Pemandu (setengah badan / half body)

**Aspect:** portrait | **Format:** PNG, latar krem polos

```
A kind Indonesian woman guide NPC half body portrait, wearing a cream white hijab and a sage green blazer, holding an open book, warm flat storybook illustration, warm cream and soft orange and sienna palette, JRPG adventure style, plain soft cream background, clean sharp edges, soft shadows
```

---

## 3. musuh_penjaga_arsip.png — Ksatria Batu TWK (ornamen Garuda, membawa arsip)

**Aspect:** square | **Format:** PNG, latar krem polos

```
A stone knight monster enemy with geometric carved armor decorated with Garuda ornaments, holding archive documents and files, anthropomorphic statue character, warm flat storybook illustration, warm cream and soft orange and sienna palette, JRPG adventure style, plain soft cream background, clean sharp edges, soft shadows
```

---

## 4. musuh_cermin_watak.png — Makhluk Cermin Humanoid TKP (permukaan cermin, pantulan)

**Aspect:** square | **Format:** PNG, latar krem polos

```
A humanoid mirror creature enemy with polished reflective silver mirror surface, showing faint distorted reflections on its body, mirror golem monster, warm flat storybook illustration, warm cream and soft orange and sienna palette, JRPG adventure style, plain soft cream background, clean sharp edges, soft shadows
```

---

## 5. musuh_golem_figural.png — Golem Balok Geometris TIU (kubus / bentuk 3D)

**Aspect:** square | **Format:** PNG, latar krem polos

```
A golem enemy made of stacked geometric blocks, cubes and 3D shapes forming a humanoid stone figure, magical elemental construct monster, warm flat storybook illustration, warm cream and soft orange and sienna palette, JRPG adventure style, plain soft cream background, clean sharp edges, soft shadows
```

---

## CATATAN PRODUKSI

1. Hasilkan dengan aspect ratio sesuai (portrait / square).
2. Jika tool mendukung alpha, minta latar polos; setelah itu potong (cutout) via remove.bg atau editor agar latar krem menjadi transparan.
3. Output akhir: PNG di `design/assets/` dengan nama file persis di atas.
4. Verifikasi visual per aset: hijab krem, warna blazer (navy / sage), pose, latar krem polos, gaya flat konsisten.
