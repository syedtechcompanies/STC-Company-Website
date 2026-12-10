# STC Admin: kya mila aur kya fix hua

Verified: `npm test` 10/10 pass, `npm run build` clean (koi chunk warning nahi), har route desktop + mobile par kholi (koi JS error, koi horizontal scroll nahi).
Verify NAHI hua: asal Firebase par login, rules deploy, Cloudinary upload (is environment mein keys/network nahi). Deploy ke baad README ka checklist chalao.

## Security
| # | Masla | Fix |
|---|---|---|
| 1 | Rules sab ke liye khuli (5 Jan 2027 tak) | Naye `firestore.rules`: public sirf 7 content collections read, write sirf admin, messages validated create, activity append-only, baqi sab band |
| 2 | Admin login nahi | Firebase Auth (`auth.jsx`, `Login.jsx`), logout, password reset, optional `VITE_ADMIN_EMAILS` |
| 3 | Upload checks sirf client, SVG allowed | Type/size/zero-byte check, SVG band (preset script se bhi), retry + chunk progress; chunk response ka `secure_url` sirf last chunk par check |
| 4 | `javascript:` / ghalat URLs save ho sakte the | Har URL/email/phone/maps field validate, list mein `safeUrl()` |
| 5 | Security headers nahi | `vercel.json`: CSP, HSTS, no-frame, no-referrer, nosniff, cache headers |

## Data / flow bugs
| # | Masla | Fix |
|---|---|---|
| 6 | `orderBy("order")` un services/categories ko chhupa deta tha jin mein order nahi | Sab fetch, client par `sortRows` (blank order last) |
| 7 | Blank "Order" `""` save hota aur sort bigarta | `normalizeOrder` -> null |
| 8 | Load fail = khali list/form; save karne par data overwrite ho sakta tha | Alag error state + Retry; Home/About/Contact load fail par form hi nahi khulta |
| 9 | Save ke baad toast gum (navigate se) | Toast router state se pass hota hai |
| 10 | Category delete par block sirf toast se batata tha (dialog khula rehta) | Server se linked services check pehle se tha; ab dialog khud "delete nahi ho sakti" dikhata hai aur Delete button hata deta hai |
| 11 | Service ki category save se pehle check nahi hoti thi | Category zaroori + maujood honi chahiye |
| 12 | Edit form ka load fail hone par error state nahi tha | `/:id` load error par Retry card, not-found par list par wapas + toast |
| 13 | Dashboard har load par 7 collections poori fetch | Ab sirf aaj ke `activity` rows (limit 50); delete history bhi dikhti hai |
| 14 | Upload ke dauran save/leave | Save block, unsaved changes warning (tab close, in-app links, logout) |
| 15 | Upload ke baad stale value (purani value par overwrite) | `latest` ref se commit |
| 16 | Inbox panel nahi tha | `InboxAdmin` (read/unread, reply, delete) + website `sendMessage` |
| 17 | Duplicate slug, empty repeater rows, spaces | Slug check, `cleanValue` trim + khali rows hata deta hai |
| 18 | Firebase error raw text | `friendlyError` (Urdu/Roman messages) |

## UI / UX / accessibility
- Delete confirm: focus trap, Esc, `role=alertdialog` (browser `confirm()` hata).
- Har field ka real `<label>`, required `*`, character counter, repeater reorder, search input label.
- Contrast fix (`#647d89` -> `#4f6977`), `min-h-dvh`, skip link, `aria-current` nav, tabs ke `role=tab`, toast `aria-live`.
- Splash ek dafa per session, `prefers-reduced-motion` respect.
- Cloudinary thumbnails/video posters list mein (bhari original images load nahi hoti), lazy loading.
- Page title har route par, bundle 577 KB -> vendor chunks + lazy pages (500 KB warning khatam).

## Code quality
- Duplicate code hata: `SectionedEditor`, `useSingleDoc`, `ui.jsx`, `nav.js`, `lib/utils.js` (+ 10 unit tests).
- `.env.example` add (zip mein missing tha), `setup-cloudinary` ab missing `.env` par saaf error deta hai.

## Abhi bhi aap ko karna hai
1. Rules mein admin emails badlo, Auth user banao, sign-up band karo (README).
2. Cloudinary preset par max file size Console se set karo (unsigned preset code se enforce nahi hota).
3. Cloudinary files admin se delete nahi hoti (API secret server par chahiye).
4. Firebase Console par API key ko HTTP referrer se restrict karo.
