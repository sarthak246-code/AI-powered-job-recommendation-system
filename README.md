# AI Powered Job Recommendation System

A React career dashboard for comparing a candidate’s skills with a target role, identifying skill gaps, planning learning steps, and exploring job listings. It uses Firebase Firestore for job data and can request optional Gemini guidance through the existing Firebase Cloud Function. If a cloud service is unavailable, local skill analysis and clearly labeled sample data keep the dashboard usable.

**GitHub repository:** [AI Powered Job Recommendation System](https://github.com/sarthak246-code/AI-powered-job-recommendation-system)

**Project walkthrough:** [PROJECT_UNDERSTANDING.md](./PROJECT_UNDERSTANDING.md) (beginner-friendly Hinglish)

**Live demo:** No public deployment URL has been verified.

## Project overview

The project helps job seekers compare their current skills against a role-specific checklist and decide what to learn next. Its match percentage is calculated from that checklist; it is an estimate, not a hiring score or job guarantee.

## Key features

- Role-based skill matching with common skill-name aliases.
- Matching skills, missing skills, a match percentage, and a compact preparation snapshot with the next skill to learn. This is checklist progress, not a hiring probability.
- A step-by-step learning roadmap with task checkboxes, progress counts, a progress bar, reset control, and separate saved progress for each role.
- Role-based interview preparation with beginner/intermediate/advanced filters, answer reveal, question navigation, and locally saved progress.
- Optional Gemini career guidance through the existing Firebase Cloud Function.
- Explicit **Live AI Mode** and **Demo Mode Active** status; local rule-based guidance is not described as AI-generated.
- Firestore job listings with sample/outdated labels and visible loading, empty, and error states.
- Client-side search and filters for job text, job type, location, and experience.
- Responsive dashboard with light/dark theme, reset controls, and a browser-printable analysis report.
- Rule-based Career Assistant chatbot with suggested questions and guidance about roles, DSA, resumes, interviews, and career roadmaps. It works locally without an API or backend.

## Architecture

```mermaid
flowchart LR
  Browser["React + Vite frontend"]
  Firestore[("Cloud Firestore: jobs collection")]
  Samples["Local sample listings"]
  Assistant["Rule-based Career Assistant"]
  Storage[("Browser localStorage")]
  Function["Existing Firebase Cloud Function"]
  Gemini["Gemini API"]
  Secret["Firebase Secret Manager"]

  Browser -->|"Read job listings"| Firestore
  Firestore -->|"Empty or unavailable"| Samples
  Browser -->|"Local skill analysis"| Browser
  Browser -->|"Question; local matching"| Assistant
  Assistant -->|"Predefined reply"| Browser
  Browser -->|"Save role-specific roadmap/interview progress"| Storage
  Browser -->|"Local interview question bank and readiness snapshot"| Browser
  Browser -->|"Optional recommendation request"| Function
  Function -->|"Read server-side API key"| Secret
  Function -->|"Generate career guidance"| Gemini
  Function -->|"Return response"| Browser
  Browser -->|"Function unavailable: local fallback"| Browser
```

The Firebase Function is already part of the repository; this project does not add an Express backend. The frontend can be hosted as a static site, while Firestore and the Function remain Firebase services.

## Main project files

```text
src/
├── App.jsx                         # page composition, jobs, filters, theme
├── AIRecommendation.jsx            # skill analysis, readiness, roadmap, optional guidance
├── roleData.js                     # role checklists and local matching algorithm
├── JobDummyData.js                 # labeled sample listings
├── careerAssistantData.js          # local chatbot rules and responses
└── components/
    ├── CareerAssistant/            # rule-based chat interface
    ├── InterviewPreparation/       # role/difficulty question practice
    ├── InterviewQuestion/          # question, answer and progress controls
    ├── InterviewProgress/          # current-filter progress summary
    ├── SearchBar/                  # controlled job filters
    └── JobCard/                    # listing card
```

`src/App.css` contains the responsive dashboard and component styling; `src/index.css` loads the existing Tailwind/PostCSS layers. Vite’s actual HTML entry is the repository-root `index.html`.

## Rule-based Career Assistant

The floating Career Assistant matches question keywords to built-in guidance in `src/careerAssistantData.js`. The React component in `src/components/CareerAssistant/index.jsx` manages the chat messages, input, typing indicator, and open/closed state. Its replies are predefined local guidance, not Gemini output; no request, API key, or backend is needed. Clear the conversation or choose a suggested question to try it.

## Interview preparation and roadmap progress

Interview practice uses a local question bank in `src/components/InterviewPreparation/InterviewPreparation.jsx`. Select a role and difficulty, reveal an answer, and move between questions. Interview progress is saved in browser localStorage. The existing learning roadmap also saves completed tasks separately for each role; this progress is independent from the skill-match percentage. The readiness snapshot uses the current checklist and roadmap state only—it does not predict hiring outcomes.

## Frontend concepts in this project

- **React props/state:** parent components pass listing or question data as props; `useState` keeps interactive values such as filters, selected role, answers and progress.
- **Effects and derived data:** `useEffect` loads Firestore/questions and handles persistence; `useMemo` derives filtered jobs without changing the source array.
- **Local-first behavior:** skill matching, the chatbot, interview question bank and roadmap progress work in the browser. Firestore failure selects labeled sample jobs; Gemini is optional.
- **Accessible UI:** labels connect inputs to text, buttons use native controls, and status/progress elements expose meaningful state to assistive technology.

## Project-based interview prompts

1. **How is the skill match calculated?** Normalize aliases, compare unique entered skills with the selected role checklist, then divide matched by required skills.
2. **How does the app remain useful when Firebase is unavailable?** It displays labeled sample jobs; matching, roadmap tracking, interview practice and chatbot rules are local.
3. **How is roadmap progress kept separate by role?** The checked task indexes are stored under the selected role in browser localStorage, independently from skill matching.
4. **Is the readiness percentage a hiring prediction?** No. It is a transparent checklist comparison and does not estimate hiring outcomes.
5. **How does interview practice work without a backend?** It filters a local JavaScript question bank by role and difficulty, then stores understood-question progress locally.
6. **How is the Gemini secret protected?** The browser calls the existing Firebase Function; the function reads the secret from Firebase Secret Manager.

## Technology stack

- **React and JavaScript/JSX:** dashboard interface and client-side behavior.
- **Vite:** local development and production builds.
- **CSS and Tailwind CSS configuration:** responsive styling; the dashboard’s main visual system is custom CSS.
- **Firebase JavaScript SDK and Cloud Firestore:** read job listings.
- **Firebase Cloud Functions v2 and `@google/genai`:** securely call Gemini from the existing server-side function.
- **Firebase Secret Manager:** keep the Gemini API key out of frontend code.
- **GitHub Actions and GitHub Pages workflow:** build and publish the static frontend when configured and triggered.

## Run locally

Requirements: a supported Node.js version, npm, and access to the configured Firebase project for Firestore data.

```powershell
npm ci
npm run dev
```

Vite prints a local URL. Open that URL in a browser. The dashboard can still show local skill analysis and sample listings if Firebase is unavailable.

## Secure Gemini setup (optional)

The Gemini key must stay server-side. Do not put it in `src/`, a `VITE_*` variable, GitHub Pages build variables, or a committed file.

For the Functions emulator, provide the secret locally in the ignored `functions/.secret.local` file:

```text
GEMINI_API_KEY=your-key-here
```

Then install the Functions dependencies and run the emulator from the repository root:

```powershell
npm ci --prefix functions
firebase emulators:start --only functions
```

The development app uses the local emulator URL by default. To use a different endpoint, set the non-secret `VITE_RECOMMENDATIONS_URL` value in an ignored root `.env.local` file. The production build defaults to the deployed `us-central1` Firebase Function URL. Without a running/deployed function, the interface reports Demo Mode and uses the local fallback.

For deployment, configure the key in Firebase Secret Manager and deploy the existing function:

```powershell
firebase functions:secrets:set GEMINI_API_KEY
firebase deploy --only functions:getJobRecommendations
```

The code binds `GEMINI_API_KEY` as a Cloud Functions secret. The configured model ID is `gemini-3.8-flash`; live Gemini success and model availability were not verified in this session. Confirm model access and project quota before relying on live AI. Never paste the key into a source file or share it in a public log.

## Build and checks

```powershell
npm run build
npm run lint
npm --prefix functions run lint
```

The current package manifests do not define an automated test script. Validate Firestore empty/failure behavior, filters and reset, skill aliases and percentage, Gemini success/failure, and narrow viewport layouts before release.

## Deployment

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. It builds the Vite app and deploys the complete `dist/` folder to GitHub Pages when the configured branch is updated. `vite.config.js` sets the intended repository subpath `/AI-powered-job-recommendation-system/`. The local Git remote still points to `sarthak246-code/online-job-portal`; it has not been changed. The intended repository's `main` is one commit ahead of local `HEAD` and descends directly from it. Aligning the remote and publishing changes still needs your approval.

GitHub Pages is suitable for the static frontend and matches the repository’s existing workflow. It does not host the Firebase Function: live Gemini requires that function to be deployed separately with its secret configured. Vercel is another frontend hosting option but does not remove that requirement. No public deployment has been verified, so add a live URL only after checking the deployed site.