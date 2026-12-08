# STC Admin Panel: Flow

Website (`src/`) aur Admin (`admin/`) **do alag apps** hain. Dono ek hi Firebase project ka data share karti hain.

---

## 1. Bara Nazar (Big Picture)

```mermaid
flowchart LR
    A[Admin Panel<br/>admin/ folder] -->|Login| B[Firebase Auth]
    A -->|CRUD| C[(Firestore<br/>free Spark plan)]
    A -->|Image upload<br/>unsigned preset| D[Cloudinary]
    D -->|secure_url| A
    A -->|URL save| C
    E[Website<br/>src/ folder] -->|Public read| C
    E -->|Images load| D
    F[Visitor] --> E
    F -->|Contact form| C
```

| Cheez | Kaam | Cost |
|---|---|---|
| Login | **Abhi nahi hai** (baad mein Firebase Auth) | n/a |
| Firestore | Sara text data (team, projects...) | Free (Spark plan) |
| Cloudinary | Sirf images | Free tier |
| Firebase Storage | **Use nahi hota** (Blaze plan maangta hai) | n/a |

---

## 2. Folder Structure

```
project/
├── src/                      <- Website (reference + frontend)
│   └── lib/useCollection.js  <- website-snippet se copy hoga
└── admin/                    <- Admin panel (alag Vite app)
    ├── .env                  <- Firebase + Cloudinary keys
    ├── firestore.rules       <- Security rules
    ├── scripts/setup-cloudinary.mjs <- preset auto-create
    ├── website-snippet/
    │   └── useCollection.js
    └── src/
        ├── main.jsx          <- entry
        ├── App.jsx           <- sidebar + hash route + Setup screen
        ├── Dashboard.jsx     <- KPI cards, grouped sections, recent activity
        ├── schema.js         <- SAB sections yahan define hain
        ├── Manager.jsx       <- generic CRUD (list / add / edit / delete)
        ├── Field.jsx         <- input types (text, image, repeater...)
        ├── firebase.js       <- Firebase init
        ├── cloudinary.js     <- image + video upload (chunked)
        └── styles.css
```

---

## 3. Pehli Dafa Setup Flow

```mermaid
flowchart TD
    S1[Firebase project banao] --> S4[Firestore Database create karo]
    S4 --> S5[firestore.rules (test rules) paste karo > Publish]
    S5 --> S6[Cloudinary: Upload preset<br/>Signing mode = Unsigned]
    S6 --> S7[admin/.env bharo]
    S7 --> S8[npm install && npm run dev]
    S8 --> S9[localhost:5174 par Dashboard]
```

`.env` keys:

```
VITE_FB_API_KEY=
VITE_FB_AUTH_DOMAIN=
VITE_FB_PROJECT_ID=
VITE_FB_APP_ID=
VITE_CLOUDINARY_CLOUD=dzo12ba3f
VITE_CLOUDINARY_PRESET=
```

---

## 4. Dashboard aur Login

- Abhi **login nahi hai**: `localhost:5174` kholte hi seedha Dashboard khulta hai.
- Dashboard: 4 KPI cards, groups ke hisab se sections (+ button se seedha "Add new" form), aur Recent activity.
- Agar `.env` mein Firebase keys khali hon to blank page ki jagah "Setup baqi hai" screen aati hai, jo bata deti hai kaun si key missing hai.
- Navigation hash se hoti hai: `/#/team`, `/#/projects`, `/#/faqs`...
- Login baad mein Firebase Auth se wapas jod sakte hain.

---

## 5. CRUD Flow (har section ka same)

`schema.js` ki ek entry se `Manager.jsx` khud list + form banata hai.

```mermaid
flowchart TD
    L[Sidebar se section chuno] --> G[getDocs collection]
    G --> LIST[List: order se sorted]
    LIST -->|+ Add new| FORM[Form khali]
    LIST -->|Edit| FORM2[Form purane data ke sath]
    LIST -->|Delete| CONF{Confirm?}
    CONF -->|Haan| DEL[deleteDoc] --> G
    FORM --> SAVE[Save]
    FORM2 --> SAVE
    SAVE -->|naya| ADD[addDoc + createdAt]
    SAVE -->|purana| SET[setDoc merge + updatedAt]
    ADD --> G
    SET --> G
```

Special cases:
- **Site Settings** (`single: true`): list nahi hoti, sirf ek document `settings/main`.
- **Inbox** (`noEdit: true`): sirf dekho aur delete karo.

---

## 6. Image + Video Upload Flow

```mermaid
sequenceDiagram
    participant U as Admin
    participant F as Field.jsx
    participant C as Cloudinary
    participant DB as Firestore
    U->>F: Image/Video chuno ya drag-drop
    F->>F: Type + size check
    alt file <= 20MB
        F->>C: ek request (progress bar)
    else bada video
        F->>C: 20MB ke chunks (Content-Range)
    end
    C-->>F: secure_url
    F->>F: image: f_auto,q_auto | video: q_auto
    F-->>U: Preview (img / video player)
    U->>DB: Save (sirf URL save hota hai)
```

- Field types: `image`, `images`, `video`, `videos`. Folders: `stc/images`, `stc/videos`.
- Limits (free plan): image 10MB, video 100MB (`LIMITS`, `cloudinary.js`).
- Preset `stc_unsigned` ek command se banta hai: `npm run setup:cloudinary`.
- Admin se record delete karne par Cloudinary file delete **nahi** hoti (secret chahiye).

---

## 7. Website Data Flow

```mermaid
flowchart LR
    V[Visitor] --> P[Page load]
    P --> H["useCollection('team', TeamData.Members)"]
    H -->|pehle| FB[Purana constants data]
    H -->|Firestore se aya| NEW[Naya data]
    NEW --> R[Render]
    FB --> R
```

Fallback ki wajah se Firestore khali ho ya error aaye to website purane constants se chalti rehti hai.

Mapping (admin section -> website ka purana data):

| Admin section | Firestore collection | Website mein abhi kahan hai |
|---|---|---|
| Site Settings | `settings/main` | `HeroData`, `AboutData`, `CTAData`, `footerData`, `socialLinks` |
| Team | `team` | `TeamData.Members` (HomeData.js) |
| Projects | `projects` | `ProjectsFullData` (Projectsdata.js) |
| Home Services | `services` | `ServicesData.ServicesList` (HomeData.js) |
| Service Categories | `serviceCategories` | `demoServices` (demoData.js) |
| Service Details | `serviceDetails` | `demoServiceDetails` (demoData.js) |
| Testimonials | `testimonials` | `testimonials` (aboutdata.js) |
| Client Logos | `clients` | `ClientLogos` (Clients.js) |
| FAQ | `faqs` | `FAQData.items` |
| Success Stories | `stories` | `successStoryData.list` |
| Pricing | `pricing` | `PricingData.plans` |
| Values | `values` | `cardsData` (aboutdata.js) |
| Inbox | `messages` | Contact form (abhi sirf WhatsApp kholta hai) |

Ek baat: `demoServiceDetails` object hai jisme key slug hai, jabke Firestore se array aata hai. Website mein array ko slug ke hisab se object bana lena:
`Object.fromEntries(rows.map(r => [r.slug, r]))`

---

## 8. Security Flow (login wapas aane par)

> **Abhi:** `firestore.rules` test mode mein hain (5 Jan 2027 tak sab read/write allowed). Isliye admin sirf localhost par chalao, online deploy mat karo. Neeche wala flow production rules ka hai (rules file mein comment mein rakha hai).

```mermaid
flowchart TD
    R[Firestore request] --> Q{Kaun si collection?}
    Q -->|messages| M{Operation?}
    M -->|create| M1[Koi bhi, lekin sirf name, email, message,<br/>createdAt aur message 3000 chars se kam]
    M -->|read/update/delete| M2[Sirf admin email]
    Q -->|baqi sab| O{Operation?}
    O -->|read| O1[Public]
    O -->|write| O2[Sirf admin email]
```

- `firestore.rules` mein `YOUR_ADMIN_EMAIL@gmail.com` apni email se badlo. Ye na karo to koi bhi Firebase API se account bana kar data badal sakta hai.
- Cloudinary preset **Unsigned** rakho. API secret kabhi frontend ya `.env` mein mat daalo.
- `index.html` mein `noindex` laga hai, Google admin page index nahi karega.

---

## 9. Naya Section Add Karna

`admin/src/schema.js` mein ek entry:

```js
branches: { label: "Branches", title: "city", sub: "phone", fields: [
  T("city", "City"), T("phone", "Phone"), img("photo", "Photo"), order,
] },
```

Sidebar, list aur form khud ban jate hain. Website mein `useCollection("branches")` se parh lo.

Field types: `text`, `textarea`, `number`, `image`, `images`, `tags`, `repeater`.

---

## 10. Deploy Flow

```mermaid
flowchart LR
    A[admin/ mein npm run build] --> B[dist/ folder]
    B --> C[Alag host / subdomain<br/>admin.tumhari-site.com]
    W[Website build] --> D[Apna normal host]
```

Dono ko alag deploy karo taake admin ka code website ke bundle mein na jaye.

---

## 11. Known Limitations

1. Cloudinary se image delete admin se nahi hoti.
2. Firestore free quota (Spark) ke andar rehna hai. Chhoti website ke liye kaafi hai.
3. Purana constants data Firestore mein khud nahi jata. Seed script alag se banani hogi.
4. Tumhare 3 Cloudinary accounts hain. Admin sirf `.env` wale ek ko use karega, purane URLs chalte rahenge.
5. Admin app abhi real Firebase ke sath test nahi hui, pehle run par koi chhota fix lag sakta hai.
