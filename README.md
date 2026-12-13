# TadkaBudget (Rasoi)

A warm, pastel-kitchen Indian budget meal planner, pantry manager, and nutrition tracker built for Google Play Store with React Native, Expo, and TypeScript.

## Features & Tech Stack

- **Framework:** React Native + Expo SDK 58 (TypeScript) + Expo Router
- **Styling:** NativeWind (Tailwind CSS) with a warm cream (`#FFFDF7`), sage green (`#7FB069`), turmeric (`#F4C430`), and terracotta (`#E07A5F`) Bento aesthetic
- **State & Offline Storage:** Zustand + `AsyncStorage` (offline-first pantry, meal plan, streaks, and subscription state)
- **Backend & AI:** Supabase PostgreSQL (RLS enabled) + Deno Edge Function (`generate-meal-plan`) calling Gemini with strict JSON `responseSchema` (plus deterministic offline Indian meal & grocery fallback)
- **Monetization & Compliance:** RevenueCat (`react-native-purchases`) configured for a **3-day free trial → ₹99/month** India subscription, in-app Privacy Policy & Terms, Medical Disclaimer, and 2-step Account & Data Deletion

---

## 1. Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Create local env file from template (NEVER commit .env)
cp .env.example .env

# 3. Start Expo dev server
npx expo start
```

- When `EXPO_PUBLIC_SUPABASE_URL` or `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` are omitted (or running inside Expo Go), TadkaBudget safely falls back to its local deterministic Indian meal generator and mock subscription mode (toggleable in **Profile**).

### Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm test
```

---

## 2. Supabase Schema & Gemini Edge Function Deployment

1. Link your Supabase project and push the database migration (enables Row Level Security on all 6 user tables):

```bash
supabase login
supabase link --project-ref <YOUR_PROJECT_REF>
supabase db push
```

2. Set your server-side Gemini API key in Supabase secrets (never prefix with `EXPO_PUBLIC_`):

```bash
supabase secrets set GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
```

3. Deploy the Edge Function:

```bash
supabase functions deploy generate-meal-plan
```

4. Copy your project's URL and **anon** public key into `.env` as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`.

---

## 3. Google Play Console + RevenueCat Setup (₹99/month)

1. **Google Play Console:**
   - Create app `TadkaBudget` with package name `com.rasoi.tadkabudget`.
   - Under **Monetize → Products → Subscriptions**, create a monthly subscription product (base plan `₹99/month` for India) with a **3-day free trial** offer.
   - Connect a Google Cloud service account with Play Android Developer API access to RevenueCat.
2. **RevenueCat Dashboard:**
   - Add an Android app (`com.rasoi.tadkabudget`) and paste your Play service account credentials.
   - Create an entitlement named `pro` and attach the monthly subscription package inside the `default` offering.
   - Copy your RevenueCat Android public SDK key (`goog_...`) into `.env` / EAS environment variables as `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`.

---

## 4. Building for Android & Play Store (EAS Build)

Install and log in to EAS CLI:

```bash
npm install -g eas-cli
eas login
```

### Internal Testing APK (`preview` profile)

```bash
eas build --platform android --profile preview
```

### Play Store Release `.aab` (`production` profile)

```bash
eas build --platform android --profile production
```

Download the generated `.aab` from Expo EAS (or run `eas submit --platform android`) and upload it to Google Play Console → **Production** (or **Closed Testing**) alongside your Data Safety declaration and Privacy Policy link.
