# Tech Source CRM

Tech Source Logistics ke liye CRM: deals pipeline, follow-ups, customers, shipments aur billing (GST invoice, payment tracking).

Ye ek simple web app hai. Koi build step nahi hai: `index.html`, `styles.css`, `app.js`. Login aur database ke liye [Supabase](https://supabase.com) use hota hai, aur hosting kisi bhi static host (Vercel, Netlify, Cloudflare Pages) par ho sakti hai.

## Kya-kya hai

| Hissa | Kaam |
|---|---|
| Dashboard | Follow-ups due, open deals, active/delayed shipments, billing pending, outstanding payment |
| Deals | Pipeline board (drag karke stage badlein) aur list view |
| Follow-ups | Aaj ke aur aane wale follow-ups |
| Customers | Contact, GSTIN, payment terms, total billed aur outstanding |
| Detail page | Deal ya customer kholne par: stage bar, tags, calls / tasks / meetings ki timeline, notes, us company ke shipments aur invoices |
| Shipments | LR no., vehicle, driver, ETA, status. "Invoice banao" se seedha bill |
| Billing | Invoice no. auto, GST (0/5/12/18%, CGST+SGST ya IGST), payment received, Print / PDF |
| Team | Owner naye staff ko approve/block karta hai (sirf owner ko dikhta hai) |

## Demo mode

`config.js` khaali ho to app demo mode mein chalta hai: example data ke saath, aur sab kuch sirf usi browser mein save hota hai. Dekhne ke liye:

```bash
python3 -m http.server 8000
# phir browser mein http://localhost:8000
```

## Setup (ek baar)

### Step 1: Supabase project
1. https://supabase.com par free account banayein aur **New project** banayein (region: Mumbai).
2. Left menu mein **SQL Editor** kholein, `supabase/schema.sql` ka poora text paste karein aur **Run** dabayein.

### Step 2: config.js
Supabase mein **Project Settings > API** (ya **API Keys**) se do cheezein copy karke `config.js` mein daalein:
- **Project URL** → `supabaseUrl`
- **anon / publishable key** → `supabaseAnonKey`

`service_role` / secret key yahan kabhi na daalein.

### Step 3: Hosting
Vercel (ya Netlify) par is GitHub repo ko **Import** karein. Framework "Other", build command khaali, output directory `.` (root).

Deploy ke baad Supabase mein **Authentication > URL Configuration > Site URL** mein apni site ka address daal dein.

### Step 4: Pehla login
1. Site kholein aur **Create account** se apna account banayein. **Sabse pehla account apne aap Owner ban jaata hai.**
2. Staff apna account khud **Create account** se banata hai. Phir Owner **Team** page par **Approve** dabata hai. Approve hone tak staff ko koi data nahi dikhta.
3. **Company details** mein GSTIN, address aur bank details bharein. Ye har invoice par chhapte hain.

## Kaun kya kar sakta hai

| | Owner | Staff |
|---|---|---|
| Deals, customers, shipments dekhna / badalna | Haan | Haan |
| Invoice banana aur payment daalna | Haan | Haan |
| Invoice delete karna | Haan | Nahi |
| Company details badalna | Haan | Nahi |
| Team approve / block karna | Haan | Nahi |

Ye rules database ke andar (Row Level Security) lage hain, sirf screen par chhupaye nahi gaye.

## Dhyan rakhein
- GST rate aur invoice format apne CA se confirm kar lein. Transport (GTA) par GST aapke registration aur RCM/forward charge ke chunav par depend karta hai.
- Supabase ke free plan par kuch din tak koi use na ho to project pause ho sakta hai. Roz use hone par dikkat nahi aati.

## Files

```
index.html          page ka dhaancha
styles.css          design
app.js              poora app (UI + data layer)
config.js           Supabase URL aur key
vendor/supabase.js  Supabase client library (v2.120.0)
supabase/schema.sql database tables aur access rules
```
