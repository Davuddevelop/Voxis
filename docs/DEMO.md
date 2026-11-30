# TV demo: two screens

**HR tablet** = the store's HR account. **Applicant phone** = a person looking for work.
The story: the store posts a job, the applicant sees it appear on their phone, applies by voice, and HR sees them ranked.

## Addresses (production: voxis-eight.vercel.app)
| Screen | Address |
|---|---|
| Applicant phone | `https://voxis-eight.vercel.app/vakansiyalar` (refreshes itself every 4 s) |
| HR tablet | `https://voxis-eight.vercel.app/hr/giris` (email `hr@voxis.demo`) or the private one-tap link `/hr/demo?k=<KEY>` |
| Is everything working? | `https://voxis-eight.vercel.app/api/health` must say `"ok": true` and `"database": "ok"` |

## The day before
1. **Wake the database.** The free Supabase plan pauses the project after 7 days without traffic, and then nothing works.
   Open `/api/health`; if it does not say `"database": "ok"`, open supabase.com -> project `voxis` -> Restore, and wait ~5 min.
2. **Close the test jobs.** Every ACTIVE job appears on the applicant's list. On the HR tablet, open each test job and press
   "Bağla" (or "Dayandır"). Leave the list empty or with one tidy example.
3. Rehearse the full flow once on the real tablet and phone, on the network you will have in the studio.

## On air (about 90 seconds)
| Time | HR tablet | Applicant phone |
|---|---|---|
| 0:00 | Already on "Vakansiyalar" | Already on `/vakansiyalar` (empty or one job) |
| 0:10 | "Yeni vakansiya": title "Kassir", company, location; 2-3 criteria with priorities; **Dərc et** | |
| 0:30 | Lands on the job page (QR + empty list) | Within ~4 s the job appears with a **Yeni** pill |
| 0:35 | | Tap it -> "Səslə müraciət et" -> consent -> microphone |
| 0:45 | | Wait for **"Danışın, sizi dinləyirik"**, then speak. Tap stop after the last word |
| 1:10 | | Check "Sizi belə başa düşdük", name + phone, **Təsdiqlə və göndər** |
| 1:15 | Within ~4 s the applicant appears, ranked, with ✓ / ✗ per criterion. Tap -> quotes. "Müsahibəyə dəvət et" | |

## If something goes wrong
- **Applicant list says "Bağlantı yoxdur":** the database is paused or unreachable. Use `/api/health` (see above).
- **Microphone refused or silent:** "Yazılı cavab verin" and type the answer. Same pipeline.
- **"Cavablarınızı emal edə bilmədik":** Gemini is busy. "Yenidən cəhd et" tries other models.
