# QuizMe AI

Expo Router UI preview for iOS, Android and web. All content is local. No account, API key or server is required.

| Home | Material | Practice |
| --- | --- | --- |
| ![Dashboard](docs/home390.png) | ![Material](docs/material390.png) | ![Quiz](docs/quiz390.png) |

## Run locally

From this directory, run `npm ci` and then `npm start`. Press **i** for iOS Simulator, **a** for Android or **w** for web. Use `npm run web` to launch the browser directly.

Open Biology from Home and select Quiz or Exam. Choose topics and start. Practice gives immediate feedback. Exam lets you change your current selection until you advance and shows answers after submission. Results and review live only in the current session. Home and Progress show fixed example statistics.

## Structure

The UI uses NativeWind 4 and Tailwind CSS 3. See the [styling guide](AGENTS.md#nativewind-styling) for component conventions. Restart Metro with `npx expo start --clear` after updating the styling configuration.

- `src/app/(tabs)` contains Home, Library, Create, Progress and Profile.
- `src/app` contains the root stack, material details, configuration and quiz session.
- `src/components` contains shared UI primitives, material rows and results.
- `src/theme/colors.json` supplies the palette to Tailwind and native components.
- `src/data` contains sample content and route selection logic.

## Checks

Run `npm run typecheck`, `npm run lint` and `npx expo export --platform all`. Native exports check bundling only. Test safe areas, scrolling and touch targets on devices before release.

This preview omits onboarding, authentication, uploads, generation, storage and billing. Summary and Flashcards are marked as upcoming. The UI includes answer keys for local examples only.
