# STC Admin Panel (website `src/` se alag app)

Production-ready admin: Firebase Auth login, locked Firestore rules, Cloudinary uploads.

## Local chalana
1. `cp .env.example .env` aur Firebase + Cloudinary values bharo
2. `npm install`
3. `npm run dev` -> http://localhost:5174
4. `npm run check` (unit tests + production build)

Dashboard par **Import existing content** ka button sirf tab aata hai jab content collections khali hon. Isay ek dafa chala kar website ke current projects, team, service categories/services aur homepage text Firestore mein la sakte hain. Existing documents overwrite nahi hote.

## Production se pehle (ek dafa, is order mein)
1. **Firebase Console > Authentication** > Sign-in method: Email/Password on karo.
2. **Users > Add user**: admin ka email + strong password banao.
3. **Authentication > Settings > User actions**: "Enable create (sign-up)" band karo.
4. `firestore.rules` mein `YOUR_ADMIN_EMAIL@gmail.com` aur `SECOND_ADMIN_EMAIL@gmail.com` apni asal emails se badlo (ya extra hata do).
5. Rules deploy karo: Console > Firestore > Rules > paste > Publish (ya `firebase deploy --only firestore:rules`).
6. `.env` / Vercel env mein `VITE_ADMIN_EMAILS` (optional) wahi emails rakho.
7. Cloudinary preset: `.env` mein `CLOUDINARY_API_KEY/SECRET` daal kar `npm run setup:cloudinary`, phir dono lines `.env` se mita do.
   Cloudinary Console > Settings > Upload > preset `stc_unsigned` mein max file size bhi set karo (unsigned preset code se limit nahi lagta).
8. Firebase Console > Authentication > Settings > Authorized domains mein sirf apna admin domain rakho.
9. Firebase Console > Project settings > API key restrictions (Google Cloud Console > Credentials): HTTP referrer sirf apne domains.
10. Deploy: `vercel.json` security headers (CSP, HSTS, no-frame) already shamil hain.

## Ye file kya karti hain
| File | Kaam |
|---|---|
| `src/auth.jsx`, `src/Login.jsx` | Firebase Auth login, logout, password reset, optional email allowlist |
| `firestore.rules` | Public sirf content read; write/inbox/activity sirf admin; messages create validate hota hai |
| `src/lib/utils.js` + `tests/` | Validation, sorting, URL safety (unit-tested) |
| `src/useSingleDoc.js` | Home/About/Contact ka load-edit-save (load fail par form nahi khulta) |
| `src/guard.js` | Unsaved changes warning, upload chal raha ho to save block |
| `src/activity.js` | Har save/delete "activity" collection mein, dashboard wahi dikhata hai |
| `src/cloudinary.js` | Type/size/zero-byte check, chunked upload, retry, progress |

Naya section chahiye to `src/schema.js` mein ek entry add karo (Team/Projects jaise).
Website side: `website-snippet/useCollection.js` (data parhna + contact form `sendMessage`).
