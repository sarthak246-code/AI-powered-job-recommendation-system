# AI Powered Job Recommendation System

A React career dashboard for comparing a candidate’s skills with a target role, identifying skill gaps, planning learning steps, and exploring job listings. It uses Firebase Firestore for job data and can request optional Gemini guidance through the existing Firebase Cloud Function. If a cloud service is unavailable, local skill analysis and clearly labeled sample data keep the dashboard usable.

**GitHub repository:** [AI Powered Job Recommendation System](https://github.com/sarthak246-code/AI-powered-job-recommendation-system)

**Project walkthrough:** [PROJECT_UNDERSTANDING.md](./PROJECT_UNDERSTANDING.md) (beginner-friendly Hinglish)

**Live demo:** No public deployment URL has been verified.

## Project overview

The project helps job seekers compare their current skills against a role-specific checklist and decide what to learn next. Its match percentage is calculated from that checklist; it is an estimate, not a hiring score or job guarantee.

## Key features

- Role-based skill matching with common skill-name aliases.
- Matching skills, missing skills, a match percentage, and a step-by-step learning roadmap.
- Optional Gemini career guidance through the existing Firebase Cloud Function.
- Explicit **Live AI Mode** and **Demo Mode Active** status; local rule-based guidance is not described as AI-generated.
- Firestore job listings with sample/outdated labels and visible loading, empty, and error states.
- Client-side search and filters for job text, job type, location, and experience.
- Responsive dashboard with light/dark theme, reset controls, and a browser-printable analysis report.

## Architecture

```mermaid
flowchart LR
  Browser["React + Vite frontend"]
  Firestore[("Cloud Firestore: jobs collection")]
  Samples["Local sample listings"]
  Function["Existing Firebase Cloud Function"]
  Gemini["Gemini API"]
  Secret["Firebase Secret Manager"]

  Browser -->|"Read job listings"| Firestore
  Firestore -->|"Empty or unavailable"| Samples
  Browser -->|"Local skill analysis"| Browser
  Browser -->|"Optional recommendation request"| Function
  Function -->|"Read server-side API key"| Secret
  Function -->|"Generate career guidance"| Gemini
  Function -->|"Return response"| Browser
  Browser -->|"Function unavailable: local fallback"| Browser
```

The Firebase Function is already part of the repository; this project does not add an Express backend. The frontend can be hosted as a static site, while Firestore and the Function remain Firebase services.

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