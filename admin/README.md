# STC Admin Panel (website `src/` se alag app)

Sirf 3 kaam:
1. `cp .env.example .env` aur Firebase values bharo (Firebase Console > Project settings > Your apps > Web)
2. `npm install`
3. `npm run dev` -> http://localhost:5174

Ek dafa ka setup:
- Firebase Console > Firestore Database banao > Rules mein `firestore.rules` paste karo > Publish
- Cloudinary preset: `.env` mein CLOUDINARY_API_KEY/SECRET bharo, `npm run setup:cloudinary` chalao
  (ye "stc_unsigned" preset image + video dono ke liye khud bana deta hai). Baad mein SECRET wali lines mita do.

Abhi login nahi hai aur rules test mode mein hain: admin sirf localhost par chalao, online deploy mat karo.
Naya section chahiye to `src/schema.js` mein ek entry add karo.
