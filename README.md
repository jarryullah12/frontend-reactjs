# وکالت اشاعت — ایشاعت ڈیٹا ہب (React + Tailwind + Supabase)

Purani Laravel (Blade) app ko React SPA mein convert kiya gaya hai. Backend ab Supabase hai:
auth (email + password), Postgres tables aur Storage bucket.

## Stack

- React 19 + Vite 6
- Tailwind CSS v3 (PostCSS + autoprefixer)
- react-router-dom 7 (SPA routes)
- @supabase/supabase-js (auth, database, storage)
- UI Urdu RTL (`dir="rtl"`), **Jameel Noori Nastaliq** font (self-hosted: `public/fonts/`)
- AI search — Gemini API (`VITE_GEMINI_API_KEY`)

## Setup (5 steps)

1. **Supabase project banayein** — https://supabase.com par naya project.
2. **Schema run karein** — Dashboard → SQL Editor → `supabase/schema.sql` ka pura content paste karke Run.
   Agar "permission denied for table daak_amads" jaisa error aaye to `supabase/fix-permissions.sql` bhi ek baar run karein (GRANT + policies).
   Isse 4 tables (`profiles`, `daak_amads`, `daak_rawangis`, `daftr_files`), RLS policies,
   naya user trigger aur `ishaat` storage bucket ban jate hain.
3. **Env set karein** — `.env.example` ko `.env` bana kar values bharein:
   ```
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon public key>
   VITE_GEMINI_API_KEY=<gemini api key>
   ```
   (Supabase: Project Settings → API; Gemini key: aistudio.google.com se.)
   Gemini key sirf AI search ke liye hai; na ho to normal search chalta rehta hai.
4. **Install + run**
   ```
   npm install
   npm run dev
   ```
5. **Account banayein** — `/signup` par jayein. Sign up ke baad seedha login ho jata hai.
   Bina email confirmation ke signup ke liye `supabase/auth-fixes.sql` bhi ek baar run karein
   (ye email ko khud confirm karta hai aur bina email link ke password reset ka function deta hai).
   Agar signup par "کچھ غلط ہو گیا" / "Database error saving new user" aaye to `supabase/fix-signup.sql`
   chalayein — ye profiles table mein password column add karta hai aur trigger ko safe banata hai.
   Forgot password (email likho -> password dikhe) ke liye `supabase/show-password.sql` chalayein —
   ye `get_password(email)` function banata hai.
   Signup par agar "بہت زیادہ کوششیں ہو گئیں" (email rate limit) aaye to `supabase/signup-without-email.sql`
   chalayein — ye `create_account()` function banata hai jo bina koi email bheje account bana deta hai.

## Demo mode

Agar `.env` mein Supabase URL/key nahi hain to app **demo mode** mein chalti hai:
data browser ke `localStorage` mein rehta hai, koi network call nahi hoti.
Login: `demo@ishaat.local` / `demo123`.

## Pages / routes

| Route | Kaam |
| --- | --- |
| `/signin`, `/signup` | Login / register (Supabase Auth) |
| `/forgot-password` | Email + naya password — seedha password badal jata hai (koi email link nahi) |
| `/reset-password` | Purane email link wale flow ke liye |
| `/` | Dashboard (7 cards) |
| `/amad/add`, `/amad/list`, `/amad/edit/:id` | Daak Amad (incoming) CRUD |
| `/rawangi/add`, `/rawangi/list`, `/rawangi/edit/:id` | Daak Rawangi (outgoing) CRUD |
| `/file/add`, `/file/list`, `/file/edit/:id` | Daftar file CRUD |
| `/settings`, `/settings/edit` | Profile dekhna / naam, email, password badalna |

## Purani Laravel app se mapping

| Laravel | React app |
| --- | --- |
| `routes/web.php` | `src/App.jsx` |
| `resources/views/*.blade.php` | `src/pages/*.jsx` |
| `app/Http/Controllers/*` | `src/lib/api.js` (Supabase queries) |
| `database/migrations/*` | `supabase/schema.sql` |
| `public/storage/*` files | Supabase Storage bucket `ishaat` |
| Session auth (`SessionAuth` middleware) | `ProtectedRoute.jsx` + Supabase Auth |
| DataTables (jQuery) | `DataTable.jsx` (search + total count) |
| Bootstrap 4 RTL CDN + custom CSS | Tailwind CSS utilities |

## Deploy

`npm run build` → `dist/` folder. Vercel / Netlify / Cloudflare Pages par `dist` publish karein.
SPA fallback (rewrite all to `/index.html`) on karein, warna `/amad/list` refresh par 404 aayega.
Supabase Dashboard → Authentication → URL Configuration mein apna site URL + `/reset-password`
redirect URL zaroor add karein.
