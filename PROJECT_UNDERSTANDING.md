# PROJECT UNDERSTANDING — AI Powered Job Recommendation System

> **Learning note (Hinglish):** Yeh document current repository ke code ko explain karta hai. Live public deployment ya live Gemini response ko yahan verified nahi maana gaya hai.

## 1. Project overview aur problem statement

**AI Powered Job Recommendation System** ek career dashboard hai. Candidate ek target role choose karta hai aur apne skills enter karta hai. App role ke fixed skill checklist ke saath comparison karke:

- match percentage dikhata hai;
- matching aur missing skills batata hai;
- role ke liye step-by-step learning roadmap dikhata hai;
- Firestore job listings search/filter karne deta hai;
- optional Gemini recommendation try karta hai.

Problem: job descriptions dekhkar candidate ko aksar samajh nahi aata ki kaunse skills already match hain aur pehle kya seekhna chahiye. Yeh dashboard us comparison ko simple banata hai. Match percentage sirf checklist estimate hai—yeh hiring score, interview result, ya job guarantee nahi hai.

## 2. Actual architecture

```mermaid
flowchart LR
  Browser[React + Vite frontend]
  Firestore[(Cloud Firestore: jobs collection)]
  Samples[Local sample listings]
  Function[Existing Firebase Cloud Function]
  Gemini[Gemini API]
  Secret[Firebase Secret Manager: GEMINI_API_KEY]

  Browser -->|Read jobs| Firestore
  Firestore -->|Empty or unavailable| Samples
  Browser -->|Local checklist analysis| Browser
  Browser -->|POST skills, role, description| Function
  Function -->|Secret stays server-side| Secret
  Function -->|Generate recommendation| Gemini
  Function -->|Success or error response| Browser
  Browser -->|Function unavailable: rule-based guidance| Browser
```

Simple flow: browser Firestore se jobs laata hai. Skill checklist browser mein hi calculate hoti hai. Gemini request existing Firebase Function ko jaati hai; Gemini key frontend mein nahi bheji jaati. Firestore ya Function fail ho jaaye toh local sample/skill-based fallback UI visible rehta hai.

Yeh project **frontend-focused** hai, lekin live Gemini call ke liye repository mein pehle se Firebase Cloud Function hai. Yeh Express server nahi hai; Firebase is Node.js function ko host karta hai.

## 3. Complete working process

1. `index.html` React root element deta hai; `src/main.jsx` `App` ko us root mein mount karta hai.
2. `App.jsx` Firestore ke `jobs` collection ko read karta hai aur listings sort karta hai.
3. Firestore empty ho ya request fail ho, local `JobDummyData.js` entries **Sample** label ke saath dikhte hain. Current Firestore records jo bundled sample records se match karte hain woh bhi sample label paate hain.
4. Search form typed text, job type, location aur experience ke basis par loaded records ko client-side filter karta hai.
5. Candidate target role aur comma-separated skills choose karta hai.
6. `roleData.js` ke role checklist ko `analyzeSkills` compare karta hai. Yeh calculation local hai; Gemini ki zaroorat nahi.
7. “Get career guidance” button optional Firebase Function ko request bhejta hai.
8. Function available, configured, aur Gemini response valid ho toh UI **Live AI Mode** dikhata hai.
9. Network, function, secret, quota, ya invalid response error par UI **Demo Mode Active** dikhata hai aur local rule-based text deta hai. Demo response ko Gemini-generated nahi bataya jaata.
10. Print button browser print dialog kholta hai. Print styles analysis ko report-friendly layout dete hain.

## 4. Technologies aur unka purpose

| Technology | Is project mein purpose |
|---|---|
| HTML5 | `index.html` document, metadata, favicon aur React mount point. |
| CSS | Custom responsive layout, colors, cards, focus states, dark theme aur print report. |
| JavaScript / JSX | UI behavior, role data, Firestore requests, matching logic aur fallback handling. |
| React 19 | Components, state, controlled inputs, effects aur rendering. |
| Vite 8 | Local development server aur production bundling. |
| Tailwind CSS | Tailwind directives `src/index.css` mein hain; current dashboard ki visual styling primarily `src/App.css` ke custom CSS se hai. |
| Firebase JavaScript SDK | Browser se Firestore `jobs` collection read karta hai. |
| Cloud Firestore | Job listing documents ka remote data store. |
| Firebase Cloud Functions v2 | Gemini ko call karne wala existing server-side HTTP endpoint. |
| `@google/genai` | Function se Gemini model request karne ka SDK. |
| Firebase Secret Manager | `GEMINI_API_KEY` ko server side par rakhne ka secure configuration. |
| GitHub Actions / GitHub Pages | Existing workflow Vite build ko `dist/` se static site ke roop mein publish karta hai. Deployment abhi verify nahi hua. |
| ESLint | Frontend aur Functions JavaScript lint checks. |

`package.json` mein `dayjs` dependency abhi bhi maujood hai, lekin redesigned job card native `Date` methods use karta hai. Koi framework migration ya new frontend dependency nahi ki gayi.

## 5. Actual folder structure

```text
online-job-portal/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── functions/
│   ├── .gitignore
│   ├── index.js
│   ├── package.json
│   └── package-lock.json
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── Header/index.jsx
│   │   ├── JobCard/index.jsx
│   │   ├── Navbar/index.jsx
│   │   └── SearchBar/index.jsx
│   ├── AIRecommendation.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── firebase.config.js
│   ├── firebase.client.js
│   ├── index.css
│   ├── JobDummyData.js
│   ├── main.jsx
│   └── roleData.js
├── .firebaserc
├── .gitignore
├── eslint.config.js
├── firebase.json
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── README.md
└── PROJECT_UNDERSTANDING.md
```

`node_modules/`, `functions/node_modules/`, aur `dist/` generated/install folders hain; unhe source files ke roop mein edit nahi karna. `.agents/` aur `.claude/` repository tooling/skills ke folders hain, runtime app ka part nahi.

## 6. Important files aur programming concepts

| File | Purpose / concepts |
|---|---|
| `index.html` | Page title, SEO description, browser color, favicon aur app mount root. |
| `src/main.jsx` | React `createRoot` aur `StrictMode` se app bootstrap. |
| `src/App.jsx` | Parent component; `useState`, `useEffect`, `useMemo`, async Firestore read, normalized documents, empty/error fallback aur client-side filters. |
| `src/AIRecommendation.jsx` | Controlled form, role selection, `fetch`, request timeout, validation, Live/Demo states, skill summary, roadmap aur print action. |
| `src/roleData.js` | Role objects, arrays, alias normalization, `Set`, filtering, pure skill-match calculation aur percentage. |
| `src/JobDummyData.js` | Clearly labeled demo listing records; real vacancies ka source nahi. |
| `src/firebase.config.js` | Firebase web configuration only; Firebase web config browser app ke liye hota hai, yahan Gemini secret nahi rakhna. |
| `src/firebase.client.js` | Firebase app/Firestore initialization. `App.jsx` ise lazily import karta hai, taaki initial UI load par poora Firestore SDK block na kare. |
| `src/components/Navbar/index.jsx` | Branding, in-page navigation, GitHub link aur theme toggle; props parent se aate hain. |
| `src/components/Header/index.jsx` | Hero content aur analysis section ka CTA. |
| `src/components/SearchBar/index.jsx` | Accessible controlled search/select fields; current filters parent state mein hain. |
| `src/components/JobCard/index.jsx` | Listing props render, date formatting, sample/stale badges aur safe HTTP(S) apply link. |
| `src/App.css` | CSS variables, grid/flexbox, cards, theme, breakpoints, reduced-motion aur print rules. |
| `src/index.css` | Tailwind/PostCSS layer directives. |
| `firebase.json` | Existing Functions codebase aur emulator ports; Firebase Hosting rewrite configured nahi hai. |
| `.firebaserc` | Current Firebase project alias. |
| `functions/index.js` | HTTP Cloud Function, request validation, Secret Manager binding, Gemini request/retry aur HTTP error responses. |
| `functions/package.json` | Function runtime, `firebase-functions` aur Google GenAI SDK dependencies/scripts. |
| `vite.config.js` | React plugin aur intended GitHub Pages repository base path `/AI-powered-job-recommendation-system/`. |
| `tailwind.config.js` / `postcss.config.js` | Tailwind content scanning aur CSS processing configuration. |
| `eslint.config.js` | Shared frontend lint rules aur Functions ke Node.js globals. |
| `.github/workflows/deploy.yml` | `main` branch/workflow dispatch par build, artifact upload aur GitHub Pages deploy steps. |
| `.gitignore` / `functions/.gitignore` | Dependencies, build output aur local environment/secret files ko Git se exclude karte hain. |

`src/assets/hero.png`, `react.svg`, `vite.svg`, aur `public/icons.svg` abhi current dashboard code se render nahi hote; hero visual CSS se bana hai.

## 7. HTML, CSS aur JavaScript concepts

- **Semantic HTML:** `header`, `nav`, `main`, `section`, `article`, `form`, `label`, `button` aur `footer` content ko meaningful structure dete hain.
- **Accessibility:** labels form controls se linked hain; errors `role="alert"`; status updates `role="status"`/`aria-live`; match ring `progressbar` ARIA values; keyboard focus ke liye visible outline.
- **Responsive CSS:** CSS Grid/Flexbox desktop layout banate hain; media queries tablet/mobile par columns stack karti hain.
- **CSS custom properties:** theme palette `--surface`, `--text`, `--blue` jaise variables se control hoti hai.
- **Print CSS:** `@media print` navigation, hero, job cards aur edit form chhupata hai; report ke analysis sections ko printable banata hai.
- **React props:** child components ko data/callback parent se milte hain.
- **Controlled forms:** field ka `value` React state se aata hai; `onChange` state update karta hai.
- **Async/await:** Firestore aur Function calls ke response ka wait karte hain; `try/catch/finally` errors aur loading state handle karte hain.
- **Derived state:** `useMemo` visible job list ko loaded jobs + filters se nikalta hai; skill percentage role checklist se calculate hota hai.

## 8. Firebase Firestore integration

`src/firebase.config.js` Firebase web config export karta hai; `src/firebase.client.js` Firebase app initialize karke Firestore handle deta hai. `App.jsx` SDK ko lazy-load karta hai aur `collection(db, "jobs")` + `getDocsFromServer` se server se job records fetch karta hai, taaki network/rules failure ko empty local cache samajhkar chupaya na jaaye. Firestore Timestamp ke `toDate()` output ko `Date` mein normalize kiya jaata hai; unknown/invalid date ho toh date missing rehti hai, poora UI crash nahi hota. Read 12 seconds tak resolve na ho toh timeout ke baad fallback aata hai.

Browser verification ke waqt current app ne Firestore se chaar records render kiye the. Woh bundled demo records se match karte hain, isliye ab **Sample** mark kiye jaate hain. Baaki Firestore listings 30 din se purani hon toh **May be outdated** mark hoti hain. Rules/permissions/network/empty collection issue par local sample data aur visible notice aata hai. Search loaded records ko browser mein filter karta hai; yeh Firestore query nahi hai.

Firestore security rules is code mein nahi hain. Project owner ko Firebase Console mein rules ko intended read access ke mutabik verify karna chahiye; client config ko data authorization na samjhein.

## 9. Gemini API integration

Frontend ka request body: `skills`, `jobRole`, `jobDescription`. Frontend URL:

- Vite development: local Functions emulator (`127.0.0.1:5001`).
- Production build: project ke `us-central1` deployed Firebase Function URL.
- Optional override: non-secret `VITE_RECOMMENDATIONS_URL`.

`functions/index.js` request validate karta hai, `GEMINI_API_KEY` ko Firebase `defineSecret` se read karta hai, aur `@google/genai` ke through configured model ID `gemini-3.8-flash` call karta hai. Is session mein live Gemini response/model availability verify nahi hui. Retry temporary unavailability/quota errors par hota hai.

**Key safety:** browser bundle mein Gemini key nahi honi chahiye. Local emulator ke liye key ko ignored `functions/.secret.local` mein configure karein; deployed Function ke liye Firebase Secret Manager use karein. Pehle `functions/.env` use kiya ho toh us secret ko locally emulator ke supported secret file mein configure karein; source control mein copy na karein. API key value, `.env`, `.secret.local` contents kabhi commit/share na karein.

Function call CORS enabled hai. Production ko public usage se bachane ke liye Firebase App Check, quotas, monitoring aur appropriate CORS/domain policy alag se configure karni chahiye. Live mode tabhi show hota hai jab function success response mein non-empty recommendation deta hai.

## 10. Skill matching algorithm

Har role ke `skills` array mein required checklist hoti hai. User comma-separated input ko trim/lowercase/normalize kiya jaata hai; alias map `JS` ko `JavaScript`, `React JS` ko `React`, aur `Responsive Web Design` ko `Responsive Design` se match kar sakta hai. User skills `Set` mein rakhe jaate hain, isliye duplicate entries percentage inflate nahi karti.

```text
matched = required skills jo normalized user set mein hain
missing = required skills jo user set mein nahi hain
match % = round(matched count / total required count * 100)
```

**Example — Frontend Developer:**

- Required: HTML, CSS, JavaScript, React, Git, Responsive Design, REST API (7).
- User: HTML, CSS, JS, React JS.
- `JS` → JavaScript, `React JS` → React.
- Matched: 4; missing: Git, Responsive Design, REST API.
- `round(4 / 7 * 100) = 57%`.

Yeh deterministic checklist calculation hai. Job description text ko edit karne se Gemini prompt badalta hai, lekin checklist percentage `roleData.js` ke required list par based rehti hai.

## 11. Fallback recommendation logic

Fallback mein model/API call nahi hota. Browser local `analyzeSkills` ka output use karke selected role, percentage, matching/missing skills aur existing roadmap ko plain-text guidance mein dikhata hai. Label **LOCAL RULE-BASED CAREER GUIDANCE** aur **Demo Mode Active** user ko batate hain ki yeh Gemini response nahi hai. Fallback independent hai, isliye Gemini off hone par bhi match analysis aur roadmap chal sakte hain.

## 12. Error handling aur debugging

| Situation | Expected UI behavior |
|---|---|
| Firestore loading | Loading indicator. |
| Firestore empty/failed/timeout | Notice + labeled sample listings. Error console mein log hota hai. |
| No job matches current filters | Empty-state panel + clear-filters button. |
| No skill text | Inline form error; request nahi bheji jaati. |
| Function unreachable / timeout / HTTP error / bad response | Demo Mode badge, clear reason, local recommendation. |
| Function success with text | Live AI Mode badge + Gemini output; checklist score ko local estimate bataya jaata hai. |
| Bad/missing secret or Gemini error | Function log + error response; frontend rule-based fallback. Secret value response mein nahi aata. |

Debug order: browser Network tab mein request URL/status dekhein; local run mein Functions emulator `5001` active hai ya nahi check karein; deployed build mein function URL/release verify karein; Function logs, secret binding, model access aur quota dekhein; Firestore ke liye Console rules, `jobs` collection aur browser errors dekhein. Gemini key ko browser console/network, screenshot, README ya GitHub par kabhi paste na karein.

## 13. UI/UX improvements

- Blue/purple hero, clear project branding aur keyboard-accessible nav.
- Responsive dashboard cards with consistent spacing and semantic sections.
- Animated/conic skill-match ring + accessible numeric progress.
- Green matched-skill tags, orange missing-skill tags, total/matched/to-learn cards.
- Numbered learning roadmap timeline.
- Firestore job cards with sample/staleness badges and validated external links.
- Text search and type/location/experience filters; explicit empty state and reset.
- Loading spinner, Firestore warning, recommendation status and local fallback.
- Light/dark theme toggle (preference saved locally).
- Print-specific report layout via browser print; no export library added.
- Reduced-motion CSS preference and visible focus indicators.

## 14. Commands ka meaning

### Terminal / npm / Firebase

| Command | Meaning |
|---|---|
| `npm ci` | `package-lock.json` ke exact frontend dependencies install karta hai. |
| `npm run dev` | Vite local development server start karta hai. |
| `npm run build` | Production frontend ko `dist/` mein bundle karta hai. |
| `npm run preview` | Built `dist/` ko local preview server se serve karta hai. |
| `npm run lint` | Root ESLint checks chalata hai (frontend aur Functions code). |
| `npm ci --prefix functions` | `functions/package-lock.json` se Cloud Function dependencies install karta hai. |
| `npm --prefix functions run lint` | Functions package ke lint script ko chalata hai. |
| `firebase emulators:start --only functions` | Existing local Firebase Functions emulator (port 5001) start karta hai. |
| `firebase functions:secrets:set GEMINI_API_KEY` | Secret ko interactive tareeke se Firebase Secret Manager mein save karta hai; key ko command text mein na likhein. |
| `firebase deploy --only functions:getJobRecommendations` | Sirf existing recommendation function ko deploy karta hai. Is project session mein deploy nahi kiya gaya. |

### Git / GitHub / deployment

| Command/action | Meaning |
|---|---|
| `git status --short` | Modified/untracked files ka short summary. |
| `git diff` | Current local edits ka review. |
| `git add <file>` | Selected changes ko next commit ke liye stage karta hai. |
| `git commit -m "message"` | Staged changes ka local repository checkpoint banata hai. |
| `git push` | Local commit ko remote GitHub branch par bhejta hai. Approval ke bina nahi chalana. |
| GitHub Actions `workflow_dispatch` | Existing Pages build/deploy workflow ko manually start karne ka option. |
| GitHub Pages | Static `dist/` frontend host karta hai; Firebase Function ko host nahi karta. |
| Vercel | Alternative static frontend host; current Firebase Gemini Function phir bhi alag deployed rehna chahiye. |

**Deployment recommendation:** existing GitHub Pages workflow static frontend ke liye sabse seedha option hai; Firebase Function ko Firebase par alag deploy karna hota hai. Repository source link verified hai, lekin live demo URL abhi verify nahi hua. Public deployment URL tabhi resume mein add karein jab GitHub Pages deployment successful ho aur browser se actual URL khul kar verify ho.

## 15. Testing aur current verification notes

- `npm run lint`: pass.
- `npm --prefix functions run lint`: pass.
- `npm run build`: pass. Vite ne Firebase SDK ke `index.esm` chunk (606.89 kB minified) ke liye >500 kB warning di; build fail nahi hua.
- Development aur production preview dono par page title, hero, career analysis, roadmap, filters aur job cards render hue.
- Default Frontend Developer analysis: 4/7 required skills = 57%.
- Alias check: `HTML, CSS, JS, React JS, Git, Responsive Web Design, REST APIs` = 7/7 (100%).
- Job search check: `Facebook` se ek listing; Clear filters ke baad chaar listings.
- Gemini emulator check: local Functions emulator nahi chal raha tha; request ne `ERR_CONNECTION_REFUSED` diya. UI ne Demo Mode aur local rule-based text dikhaya. Live Gemini response test nahi hua.
- Firestore failure check: browser test mein Firestore requests abort kiye; visible error notice ke saath chaar Sample listings render hui.
- Responsive check: production preview mein desktop (1280 CSS px) aur narrow mobile viewport (260 CSS px; browser screen 390 px at DPR 1.5) par document width viewport se zyada nahi thi.
- GitHub Pages public deployment verify nahi hua. Current `origin` abhi `sarthak246-code/online-job-portal` hai; intended repository ka `main` local `HEAD` ke direct child commit par hai. Remote change/push/deploy nahi kiya gaya.
- Package manifests mein automated test script nahi hai; browser checks manual the.

## 16. Twenty project-based interview questions

1. **Project kis problem ko solve karta hai?**

   Candidate ke skills ko target-role checklist se compare karke gaps aur next learning steps dikhata hai.

2. **Frontend stack kya hai?**

   React 19, JavaScript/JSX, Vite, custom CSS, Firebase JavaScript SDK.

3. **Match percentage ka formula?**

   Matched required skills ÷ total required skills × 100, rounded to integer.

4. **Skill aliases kyun normalize karte hain?**

   `JS` aur `JavaScript` jaise equivalent labels ko consistent match karne ke liye.

5. **Duplicate user skills ka percentage par kya asar hai?**

   `Set` duplicates remove karta hai; ek skill do baar likhne se score increase nahi hota.

6. **Missing skills kaise milte hain?**

   Required checklist se woh skills filter hote hain jo normalized user set mein nahi hain.

7. **Gemini fail ho toh kya hota hai?**

   Clear Demo Mode state ke saath local rule-based recommendation dikhayi jaati hai.

8. **Fallback ko AI kyun nahi kehte?**

   Woh local checklist aur fixed roadmap use karta hai; Gemini call se generate nahi hota.

9. **Gemini key browser mein kyun nahi?**

   Browser bundle public hota hai; key server-side Firebase Secret Manager mein rakhni chahiye.

10. **Firebase Function ka role kya hai?**

    Browser request receive karke server-side Gemini API call karna aur result return karna.

11. **Firestore kaunse data ke liye hai?**

    Job listing records `jobs` collection se read hote hain.

12. **Firestore unavailable ho toh UX kya hai?**

    Visible notice aur labeled local sample job cards aate hain; UI blank nahi hota.

13. **Search filters kaise apply hote hain?**

    Loaded listings par `useMemo` se query text, type, location aur experience filter hote hain.

14. **React controlled input kya hai?**

    Input ka `value` React state se aata hai aur `onChange` state update karta hai.

15. **`useEffect` kahan use hua hai?**

    Initial Firestore fetch aur theme preference persistence ke liye.

16. **`useMemo` kyun use hua hai?**

    Jobs aur filters se visible list derive karne ke liye; source data mutate nahi hota.

17. **CORS error aur connection-refused mein farq?**

    CORS browser policy response ko block karti hai; connection-refused tab hota hai jab target host/port par service sun nahi rahi. Is project mein observed error doosra tha.

18. **GitHub Pages is architecture ke liye enough hai?**

    Static frontend ke liye haan; Firebase Function aur Firestore alag cloud services hain.

19. **Print report kaise banta hai?**

    Browser `window.print()` aur CSS `@media print` ke through; extra PDF library nahi.

20. **Score hiring decision kyun nahi hai?**

    Yeh fixed role checklist ka match hai; experience, portfolio, interviews ya employer criteria evaluate nahi karta.

## 17. Three ATS-friendly resume bullets

- Built a responsive React career dashboard that calculates role-based skill matches, highlights missing competencies, and presents a structured learning roadmap.
- Integrated Firebase Firestore job listings with client-side search/filtering, loading and empty states, stale/sample labels, and local fallback data.
- Implemented an optional Gemini recommendation flow through Firebase Cloud Functions with server-side secret handling and explicitly labeled rule-based fallback guidance.

Deployment claims add na karein jab tak real public URL verify nahi hota; Gemini response ko production-tested na likhein jab tak live function success confirm nahi hota.

## 18. 60-second English explanation

“I built the AI Powered Job Recommendation System to help job seekers understand how their current skills compare with a target role. The frontend is built with React and Vite. Each role has a required-skill checklist, and the app normalizes common aliases, calculates a transparent match percentage, highlights missing skills, and shows a learning roadmap. Job listings are loaded from Firebase Firestore and can be filtered by role-related text, job type, location, and experience. For optional generative guidance, the browser calls an existing Firebase Cloud Function, which keeps the Gemini API key on the server. If Firestore or Gemini is unavailable, the app shows a clear state and uses labeled sample listings or local rule-based guidance instead. The score is a checklist estimate, not a hiring prediction. The repository has a GitHub Pages workflow for the static frontend; a public deployment still needs to be deployed and verified.”

## 19. One-page diary-style revision notes

**Aaj revise kiya:** App ka data flow browser se Firestore, aur optional Gemini ke liye Firebase Function tak jaata hai. Function ke bina client mein secret key rakhna safe nahi, isliye key Firebase Secret Manager mein rahegi.

**Algorithm yaad rakho:** role ke required skills → user input normalize → `Set` → matched/missing arrays → `round(matched / required * 100)`. Frontend sample: 4/7 = 57%.

**Reliability:** Firestore fail/empty → sample data + notice. Gemini fail/timeout → Demo Mode + local rule-based recommendation. Gemini response success → Live AI Mode. Dono flows mein blank screen nahi honi chahiye.

**UI:** semantic headings/labels; visible focus; mobile breakpoints; green = matched; orange = skills to learn; print-only CSS; dark/light theme.

**Deployment:** GitHub Pages `dist/` serve karta hai aur Vite `base` repo subpath set karta hai. Pages Firebase Function deploy nahi karta. Function ke liye secret set + Firebase deploy alag hai.

**Interview honesty:** checklist score hiring score nahi; demo mode AI-generated nahi; public URL ya live Gemini success tabhi mention karna jab actual verify kiya ho.
