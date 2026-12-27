# QuizMe AI frontend guide

QuizMe AI is an Android and iOS study app. The core journey is to bring in notes, choose topics, practice, review mistakes and study weak areas. The tagline is “Turn your notes into knowledge.”

## How to handle a prompt

1. Identify the screen, action and expected outcome. Inspect the relevant routes, shared components and current Git changes. Preserve unrelated work.
2. For a small request, follow existing patterns and make the change directly. For a larger feature, outline the steps and work in testable increments. Ask only when a missing decision materially changes the outcome.
3. Keep the current **frontend-only** scope unless the user explicitly expands it. Use local state and clearly labeled sample content. Leave the sibling backend folder alone. Avoid adding services, credentials or infrastructure for UI requests.
4. Follow the latest user request when it changes a default in this guide. For review or planning requests, provide the requested analysis without assuming permission to implement the feature.
5. Verify the affected flow. Report what changed, how to reach it, checks run and remaining limitations. Distinguish preview behavior from live integrations.

## Automated tests

For UI or logic changes, add or update relevant tests in `tests/` outside the Expo Router tree. Use Jest with `jest-expo` and React Native Testing Library. Await renders and interactions. Prefer assertions about visible behavior and state transitions. Mock external boundaries such as navigation when needed.

Run `npm run lint`, `npm run typecheck` and `npm run test:ci` before handing off changes. Report exact commands, failures and skipped checks. Component tests do not verify visual layout or real devices. See [the testing guide](README.md#checks).

## Current project map

Use strict TypeScript, React Native, Expo Router, Inter and Lucide icons. Check `package.json` for installed versions. Paths below are relative to this frontend repository.

| Work area | Start here |
| --- | --- |
| Splash screen and first-run tour | `src/components/onboarding/` and `assets/onboarding/` |
| Welcome, login, registration and recovery previews | `src/app/index.tsx`, `src/app/auth/` and `src/components/auth/` |
| Font loading and root stack | `src/app/_layout.tsx` |
| Home, Library, Create, Progress and Profile | `src/app/(tabs)/` and its `_layout.tsx` |
| Local profile and study preferences | `src/app/(tabs)/profile.tsx`, `src/app/settings.tsx`, `src/data/profile.tsx`, `src/components/Avatar.tsx` and `tests/profile.test.tsx` |
| Source selection, review and preparation | `src/app/(tabs)/create.tsx`, `src/app/review.tsx` and `src/components/creation/` |
| Material details and quiz setup | `src/app/material.tsx`, `src/components/MaterialDetails.tsx`, `src/app/configure.tsx` |
| Quiz settings and sample selection | `src/components/quiz/Settings.tsx`, `src/data/quizPlan.ts` |
| Active quiz and answer review | `src/app/quiz.tsx`, `src/components/Results.tsx` |
| Home statistics | `src/app/(tabs)/home.tsx`, `src/data/analytics.ts` and `src/data/useHistory.ts` |
| Progress dashboard | `src/components/ProgressOverview.tsx`, `src/data/progress.ts` and `src/data/useToday.ts` |
| Study recommendations | `src/components/StudySuggestion.tsx` and `src/data/recommendations.ts` |
| Local attempt history | `src/data/history.ts`, `src/components/quiz/History.tsx`, `src/app/(tabs)/progress.tsx` and `src/app/attempt.tsx` |
| Exam navigation, flagging and submission | `src/components/quiz/Exam.tsx` and `src/app/quiz.tsx` |
| Bookmark collections | `src/app/collections.tsx`, `src/data/bookmarkStore.ts`, `src/components/SavedChoice.tsx` and `tests/collections.test.tsx` |
| Saved practice and session decoding | `src/app/saved-practice.tsx`, `src/data/sessionPlan.ts` and `src/data/savedQuestions.ts` |
| Study tools | `src/app/summary.tsx`, `src/app/flashcards.tsx`, `src/components/FlashcardReview.tsx`, `src/data/flashcards.ts` and `tests/study.test.tsx` |
| Saved Questions | `src/components/SavedQuestions.tsx`, `src/data/savedQuestions.ts` and `tests/library.test.tsx` |
| Practice, skipped review and local bookmarks | `src/components/quiz/Practice.tsx`, `src/components/quiz/Bookmarks.tsx` and `src/app/(tabs)/library.tsx` |
| Shared visuals and material rows | `src/components/ui.tsx`, `src/components/Materials.tsx` |
| Local examples and route selection | `src/data/materials.ts`, `src/data/useMaterial.ts` |

Keep route files focused on screen composition. Extract reusable controls and logic when needed. Prefer existing dependencies and local state for isolated interactions.

## NativeWind styling

- Use NativeWind 4 with Tailwind CSS 3 for all screens and shared components. Apply utilities through `className` and use `contentContainerClassName` for scroll content. Forward classes from reusable controls to their native elements.
- Keep the palette in `src/theme/colors.json`. Use named utilities such as `bg-mint`, `text-ink` and `rounded-card`. Extend typography and radii in `tailwind.config.js`. Use the same colors via `c` for Lucide and navigation props.
- Use complete class strings for state variants, for example `selected ? "bg-mint" : "bg-white"`. Tailwind scans source text and cannot discover class names assembled from fragments.
- Reserve inline styles for values calculated at runtime, such as progress width, and APIs that require style objects. Avoid new `StyleSheet.create` blocks for static layouts.
- Keep the single `global.css` import in `src/app/_layout.tsx`. Metro uses a 16 px rem so `p-4` is 16 px and `min-h-11` is 44 px. Restart with `npx expo start --clear` after changing the styling configuration.

## Visual direction

Inspect the closest preview before changing a layout. See [Home](docs/home390.png), [Material details](docs/material390.png) and [Practice](docs/quiz390.png). If the user provides a new reference, follow it for the requested change.

- Reuse `Page`, `Label`, `Tap`, `IconButton`, `Button`, `Back` and `Bar` from `src/components/ui.tsx`. Use the `tone` and `size` props on `Label` for consistent typography.
- Keep the warm off-white background, white surfaces, dark text and pastel groups. Follow Mint Minimal with forest green for branding, primary actions and progress. Use the book and sprout illustration on Home and sage panels for study tools. Reserve orange for prominent learning actions such as Next Question.
- Follow the 8-point spacing rhythm, 20–24 px card corners and 14–18 px button corners. Use 24–28 px page titles, 18–20 px section headings and 14–16 px body text.
- Keep touch targets at least 44 px. Label icon buttons, pair color feedback with text or icons and support larger text. Check wrapping, keyboard overlap, scrolling and safe areas on small phones.
- Keep the five tabs on main screens. Put focused study sessions on the root stack with tabs hidden. Keep the main action reachable without covering content.

## Preview behavior to preserve

- First launch shows the illustrated splash and a three-page tour. Skip and Get Started both save completion locally. Returning users bypass the tour. Home uses the saved first name and avatar, with Daniel as the default. Library separates Materials and Saved Questions. Keep bookmark IDs and newest-first storage order stable. Search, filtering and sorting only change the visible list. Reopen one saved question in its original format and confirm removal from Library. Create supports local sources and a sample Library shortcut. Keep draft text and file URIs out of route params. Label preparation as a demo and identify the sample question source. Home and Progress use saved local attempts. Keep date filters scoped to analytics and keep the complete history accessible.
- Store the shared demo profile and study preferences under `quizme.profile.v1`. Apply defaults when opening new material quiz, exam or flashcard setup. Preserve saved practice order and retry plans. Confirm profile resets and leave all study data intact. Keep credentials out of profile storage.
- Summaries and flashcards use authored sample content. Disclose the source for drafts. Store only the latest confidence per card in AsyncStorage under `quizme.flashcards.v1.<materialId>`. Preserve material and question indices or migrate the storage key when reordering. Keep ratings separate from quiz history and analytics.
- Tapping a material topic opens practice setup with that topic selected. Topic selection controls the question count. An empty selection should prevent starting a quiz.
- Mixed difficulty targets 30% easy, 50% medium and 20% hard. Keep questions unique, respect topic filters and show actual counts before starting. Pass only local question indices, formats and settings to the quiz route. Retry preserves the plan and restarts the optional session timer.
- Read legacy bookmark ID arrays. Store collection names and membership IDs with the ordered bookmarks in one write. Deleting a collection preserves bookmarks. Removing a bookmark clears its membership everywhere. Keep completed attempts independent of both actions.
- Saved practice uses the filtered Library order and preserves each material, question and format ID. For `material: "saved"`, store the ordered bookmark IDs in the plan and resolve them independently of current bookmarks. Keep numeric single-material plans readable. Attribute each outcome to its original material for recommendations.
- Practice locks each submitted answer, opens explanations on mistakes and preserves skipped drafts by original question position. Keep the countdown running during review. Bookmarks store only sample question identifiers, never answers or drafts. Keep practice bookmarks separate from temporary exam flags.
- Exam allows unanswered navigation and revisions across all questions. Preserve later answers when clearing earlier text. Keep the session timer running through navigation and confirmation. Reveal feedback only after confirmed submission or timeout. Reset flags on retry.
- Keep score (all questions) separate from accuracy (answered only) in `src/data/results.ts`. Retry incorrect excludes blanks. Try Again restores the original plan. Preserve bookmark identifiers across filtering and retries. Retry clears previous answers. Save each finished attempt once, including timeouts and retries. Store sample plan IDs, timing, mode and outcomes only. Never save raw answers or drafts. Reopening history must not create a new attempt. Clear only the history key after confirmation. Local answer keys are for sample questions only.
- Count all saved attempts on Home. Accuracy pools correct answers over all submitted answers, excluding blanks. Count each local date with at least one answer once for the streak. Keep yesterday’s streak active until today ends.
- Use the selected Progress range for recommendations. Keep each topic tied to its material. Flag topics below 70% with at least three submitted answers. Exclude blanks from accuracy. Open the existing setup flow with the suggested topic and mode selected.
- Keep actions functional. Label unavailable tools clearly. Never simulate successful uploads, AI processing, payments or authentication. Show relevant empty, loading and failure states when implementing those flows.

## Authentication UI scope

Use email and password for login and registration. Keep email verification and password recovery in scope. Defer OAuth until explicitly requested. Omit Google and Apple sign-in buttons, social sign-in dividers and provider SDKs, even where earlier mockups show them. Keep dashboard shortcuts off Welcome and authentication screens. Only the public demo credentials in README.md should open Home from login. This is local navigation without a session. Welcome lives at `/` and the sample dashboard lives at `/home`. Use React Hook Form and Zod for local validation. Never store form credentials or include them in route params. Sample codes only demonstrate the UI and must never authorize access.

## Roadmap context

Backend authentication, uploads and real generation are pending. The intended MVP connects private materials to source-based quizzes, results, saved questions and progress. Spaced repetition, planning and gamification come later. These are future directions, not tasks to start automatically.

When integration is requested, keep secrets and official scoring server-side, respect material ownership and withhold answer keys until disclosure is allowed. Never log private notes or credentials. Deployment and paid operations require explicit authorization.

## Development workflow

Before editing, read the repository conventions, inspect the relevant code and its callers, and follow existing patterns. Check `git status -sb` and preserve unrelated changes. Use a working branch and bring changes to `main` through a GitHub pull request.

After each change, run relevant automated tests and the available lint and typecheck scripts. Report the exact commands and observed outcomes, including failures. Identify checks that were skipped, unavailable or blocked and explain why. Never infer a pass from an unrun check.

When asked for a PR summary, inspect the actual diff against the intended base and follow [the PR format](docs/reference/merge-request-format.md). Return a copyable title and complete Markdown description with only verified results.

Do not commit, push, open a PR or publish anything unless the user requests that action. A summary request authorizes drafting only.

## Verification

Run `npm run typecheck` and `npm run lint` from the frontend repository. Check `package.json` for available test scripts. Use `npm run web` for browser checks and `npx expo export --platform all` for cross-platform bundle checks when relevant. Report native device testing separately from exports.

For quiz or navigation changes, try Home → Biology → Quiz → answer → explanation → results → retry. Also try Exam with a single topic and a wrong answer. Check that feedback stays hidden until submission and that returning Home works. For layout changes, inspect narrow and typical phone widths such as 320 and 390 px.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

For documentation-only changes, verify referenced paths, commands and links against the repository.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
