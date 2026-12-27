# QuizMe AI

Mint Minimal · Expo Router UI preview for iOS, Android and web. All content is local. No account, API key or server is required.

| Splash | Notes | Study modes | Progress |
| --- | --- | --- | --- |
| ![Splash](docs/onboard-splash.png) | ![Notes](docs/onboard-notes.png) | ![Study modes](docs/onboard-study.png) | ![Progress](docs/onboard-results.png) |

| Home | Material | Practice |
| --- | --- | --- |
| ![Dashboard](docs/home390.png) | ![Material](docs/material390.png) | ![Quiz](docs/quiz390.png) |

## Run locally

From this directory, run `npm ci` and then `npm start`. Press **i** for iOS Simulator, **a** for Android or **w** for web. Use `npm run web` to launch the browser directly.

On first launch, swipe through the three welcome pages or tap **Next**. **Skip** and **Get Started** both open Welcome and save a local completion flag. To replay on web, remove only `quizme.onboarding.completed.v1` from the app origin’s local storage and reload. If storage is unavailable, the app remains usable and the tour may appear on the next launch.

Welcome offers **Log In** and **Create Account**. For development, open the sample dashboard directly at `/home` on web.

## Email-only UI preview

| Welcome | Login | Registration |
| --- | --- | --- |
| ![Welcome](docs/auth-welcome.png) | ![Login](docs/auth-login.png) | ![Registration](docs/auth-register.png) |

| Recovery | Sample code | Reset | Completion |
| --- | --- | --- | --- |
| ![Recovery](docs/auth-forgot.png) | ![Code](docs/auth-verify.png) | ![Reset](docs/auth-reset.png) | ![Completion](docs/auth-complete.png) |

Use sample values only. The forms validate input locally with React Hook Form and Zod. The app does not send email, store credentials, create accounts, change passwords or start sessions.

- **Log In** opens the sample dashboard with `demo@example.com` and `QuizMe123!`. Choose **Profile → Exit preview** to return to Welcome. These public demo values only control local navigation.
- **Create Account** opens a sample code screen after validation. Enter the displayed six digits to finish the registration preview.
- **Forgot password?** opens recovery. Choose **Preview Code**, enter the displayed code, and try the reset form. **New sample code** switches the example and clears the input.

## Profile and settings

Open **Profile** from the tab bar or tap your avatar on Home. Use sample details because everyone using this demo on the device shares one local profile.

| Profile | Edit profile | Study preferences |
| --- | --- | --- |
| ![Learner profile](docs/profile.png) | ![Profile editor](docs/edit-profile.png) | ![Study preferences](docs/study-preferences.png) |

- **Edit profile** lets you pick one of four illustrations and enter your name, education level, subjects and learning goal. Home uses your first name and avatar.
- **Study preferences** sets the question count, difficulty, shuffle and 10-minute timer defaults for new material quizzes and exams. Short topics use the available count. You can still adjust each session. Flashcards have a separate shuffle preference.
- Choose **Save changes** to apply edits or go back to discard them. **Restore study defaults** takes effect when saved.
- **Reset profile** asks for confirmation before restoring Daniel and the original preferences. History, bookmarks, collections and flashcard ratings stay intact. **Exit preview** returns to Welcome and keeps local data.

## Add study material

| Add material | Review | Preparation demo | Study tools |
| --- | --- | --- | --- |
| ![Sources](docs/create-sources.png) | ![Editor](docs/create-review.png) | ![Progress](docs/create-progress.png) | ![Tools](docs/create-details.png) |

Open **Create** or choose **Create Quiz** on Home. Select a PDF or an image, photograph notes with **Scan notes**, paste clipboard text, or write notes. If clipboard access is unavailable, paste directly into the editor. **Use a sample material** opens the Library.

Review the title and subject, edit notes or replace the file, then tap **Prepare material**. PDF viewing uses the browser on web and the device share menu on mobile. **Cancel** returns to the draft. Leaving the review flow discards the draft. Files may remain in the device picker cache.

The progress animation is a demo. QuizMe AI does not upload files, perform OCR, generate questions, or add drafts to the Library. The study tools use the existing Biology sample. To use camera and picker changes in a custom native build, rebuild it after installing dependencies.

## Study preview

| Mode and topics | Settings | Preparation demo | Ready |
| --- | --- | --- | --- |
| ![Topics](docs/quiz-mode.png) | ![Settings](docs/quiz-settings.png) | ![Preparation](docs/quiz-preparing.png) | ![Ready](docs/quiz-ready.png) |

1. Open Biology or Philippine History. Choose **Quiz** or **Exam**, or tap a topic to preselect it for practice.
2. Choose topics and tap **Continue**. Each material has 20 local questions. Choose 5, 10, 15, 20 or a custom count up to the available number. Narrowing the topic or difficulty can reduce the count.
3. **Mixed** targets 30% easy, 50% medium and 20% hard. Ten questions from a full bank give 3 easy, 5 medium and 2 hard. Smaller sets use whole questions and redistribute unavailable levels. Review the actual counts before starting.
4. Select one or more formats. Questions rotate through the chosen formats, one format per question. Typed answers use exact wording or listed alternatives, ignoring case, accents and extra spaces.
5. Shuffle defaults to on. The optional timer accepts 1–180 minutes for the entire session and starts when you begin answering the quiz. Expiry submits recorded answers and gives no credit for unanswered questions.
6. Tap **Generate quiz** or **Generate exam** to preview selection from the local bank. Cancel to keep editing, or review the summary and start. The animation is simulated.

Practice gives feedback after each choice or **Check answer**. Exam lets you revise any answer and withholds feedback until submission. Completed attempts appear in **Progress → Quiz history**. Home and Progress both use saved attempts on this device.

## Results and answer review

| Results | Filtered review |
| --- | --- |
| ![Score and topic performance](docs/results.png) | ![Incorrect answers and bookmarks](docs/answer-review.png) |

- Score counts correct answers out of all questions. Accuracy uses only submitted answers and shows a dash when none were submitted. Time stops at completion or the time limit.
- Review your topic scores and a suggested topic to revisit. Filter answers by outcome, read explanations and bookmark questions for the Library. Exam flags stay separate.
- **Retry incorrect** repeats only wrong answers in their original order and format. It excludes blanks. **Try Again** restores the full original set. Both restart the timer in the same study mode.

## Study summaries and flashcards

Open a material in **Library** and choose **Summary** to expand key concepts. Choose **Review this topic** to focus on one topic, or open **Flashcards** from the material to build a deck across topics. Drafts use the displayed sample material, so reviewing a draft updates that sample’s ratings.

| Summary | Deck setup |
| --- | --- |
| ![Topic and key concepts](docs/summary.png) | ![Topics and card filters](docs/flashcards.png) |

1. Select topics, choose **All cards**, **New** or **Needs review**, and optionally shuffle.
2. Recall the answer, tap **Show answer**, then rate yourself **Again**, **Learning** or **Got it**.
3. At the end, repeat the deck or choose **Review again** to revisit cards rated **Again** or **Learning**.

| Prompt | Answer | Round results |
| --- | --- | --- |
| ![Flashcard prompt](docs/flashcard-question.png) | ![Answer and confidence options](docs/flashcard-answer.png) | ![Round results](docs/flashcard-complete.png) |

Each rating replaces the previous rating for that card on this device. **New** shows unrated cards. **Needs review** includes **Again** and **Learning**. Reviews leave quiz accuracy, history and streaks unchanged.

## Home statistics

Home refreshes from local history when you return to the tab. Clearing history resets the three cards.

- **Attempts** counts completed practice quizzes, exams, timeouts and retries.
- **Accuracy** divides correct answers by all answered questions across attempts. For example, 1/1 followed by 2/3 gives 75%. Blanks are excluded. A dash means no questions have been answered.
- **Day streak** counts consecutive local dates with at least one submitted answer. Multiple attempts on the same day count once. Yesterday’s streak remains active through today. Missing a full day resets it.

[Preview Home before your first attempt](docs/home-empty.png)

## Progress dashboard

| Attempts | Accuracy |
| --- | --- |
| ![Attempts by day](docs/progress-attempts.png) | ![Accuracy by day](docs/progress-accuracy.png) |

Open **Progress** to explore saved results. The screenshots use test attempts. Choose **7 days**, **30 days** or **All time**. The first two ranges include today and compare accuracy with the preceding range of the same length when both periods have answers.

- Overall and topic accuracy count only answered questions. A dash means there were no answers. A 0% means all submitted answers were incorrect.
- Study time adds elapsed time from completed attempts, including retries and timeouts. Active days require at least one submitted answer.
- Switch the chart between attempts and accuracy. The weekly view shows local calendar days. The 30-day view groups five days per bar. All time groups longer histories into up to seven bars. Dates under grouped bars mark the first day of each interval.
- Tap **History ↓** to jump to the full list. The dashboard filters do not hide older attempts. Clearing history also resets the charts and Home statistics.

### Study recommendations

| Focused practice | Exam challenge |
| --- | --- |
| ![Practice suggestion](docs/study-focus.png) | ![Exam suggestion](docs/study-challenge.png) |

Progress uses the selected date range to suggest one topic. Suggestions are calculated on this device from completed attempts, including retries.

- Topics with at least three submitted answers and accuracy below 70% get a **Review** button under **Accuracy by topic**. The suggestion prioritizes the lowest accuracy, then the larger number of answers. Blanks do not count as mistakes.
- If no topic meets that threshold, Progress suggests revisiting mistakes, then skipped questions, then topics with fewer than three answers. When all recorded topics have at least three answers each with no mistakes or blanks, it suggests an exam.
- **Practice this topic**, **Review** and **Set up exam** open the existing setup screen with the matching material, topic and mode selected. You can change the settings before starting. Opening a suggestion does not record an attempt.
- If the period has no attempts, choose **See all activity** to include older history. Clearing history removes suggestions.

## Quiz history

| Progress | Saved review |
| --- | --- |
| ![Local attempts](docs/history.png) | ![Saved results](docs/attempt.png) |

- Choose **View quiz history** from results or open **Progress**. The newest five attempts appear first. Use **Show more attempts** to see older sessions.
- Each completed practice quiz, submitted exam, timeout and completed retry creates a separate entry. Leaving early without finishing does not save an attempt.
- Open a past attempt to review the score, elapsed time, accuracy, topic breakdown, grading and explanations. You can bookmark questions, repeat that set or retry only mistakes. Reviewing a result does not add another attempt.
- History uses AsyncStorage on this device and is shared across demo sessions. It stores sample question and format identifiers, outcomes, mode, timer settings and timestamps. Your original responses and drafts are never saved. History does not sync across devices.
- **Clear history → Delete all attempts** erases local history and keeps bookmarks and onboarding preferences.

## Saved Questions

Open **Library → Saved Questions** to browse bookmarks. **Materials** keeps its own search field.

| Saved questions | Filters |
| --- | --- |
| ![Bookmarked questions](docs/library-saved.png) | ![Saved question filters](docs/library-filters.png) |

- Bookmark a question in Practice or answer review. The Library shows the number saved and the number matching your search.
- Search by question text, topic or material. Combine material, difficulty and question type filters. Tap a selected filter to turn it off or use **Reset filters**.
- Tap **Newest first** to switch to **Oldest first**. Sorting uses the existing bookmark order on this device.
- Tap the question to practice it in its original format. Tap the ribbon and confirm **Remove** to delete only that saved format. Saved quiz history stays intact.

### Bookmark collections

Open **Library → Saved Questions → Collections**. Choose **New collection**, enter a unique name and select any saved questions. A collection can start empty. A question can belong to multiple collections.

| Collections | New collection |
| --- | --- |
| ![Collection list](docs/collections.png) | ![Select saved questions](docs/collection-editor.png) |

- Use the pencil to rename a collection or change its questions. Removing a question here keeps it in the Library and other collections.
- **Practice collection** opens the same selection, count and shuffle controls as saved practice. Completed sessions appear in Progress as **Saved Questions**.
- Confirming deletion removes only that collection. Removing a bookmark from the Library, Practice or results removes that saved format from every collection. Both actions preserve previous attempts.
- Collections are local to this device and shared across demo sessions. The app can read existing bookmark lists. It stores collection names and memberships alongside bookmark IDs in one AsyncStorage record.

### Practice across materials

| Session setup | Saved result |
| --- | --- |
| ![Select questions and set a count](docs/saved-practice.png) | ![Review a mixed session](docs/saved-results.png) |

1. Choose **Practice saved questions** or narrow the list and choose **Practice matching questions**.
2. All displayed questions start selected. Toggle individual questions or use **Clear all** and pick a subset. Each saved format is a separate choice.
3. Set the question count after selecting questions. Changing the selection resets the count to the full selection. With **Shuffle** off, practice takes the first questions in the displayed order. With **Shuffle** on, it samples without replacement.
4. Choose **Start practice**. Instant feedback, skipped questions, bookmarks and retries work as in regular Practice. **Try Again** repeats the session in its original order.

A completed set appears as one **Saved Questions** attempt in Progress. Each answer contributes to its original material and topic. Removing a bookmark does not change a session already in progress or a previous result.

## Interactive practice

| Question | Correct | Explanation | Skipped questions |
| --- | --- | --- | --- |
| ![Practice question](docs/practice-question.png) | ![Correct answer](docs/quiz390.png) | ![Incorrect answer](docs/practice-incorrect.png) | ![Review list](docs/practice-skipped.png) |

- Choose an option or use **Check answer** to submit a typed response. Submitted practice answers lock. Incorrect responses open the explanation automatically.
- **Skip for now** keeps a typed draft without grading it. After the last question, select any skipped row or **Review skipped questions** to return to the first one. Original question numbers stay the same. The session timer continues during review. Finishing early or running out of time gives no credit for unanswered questions.
- Tap the ribbon to save or remove a question. In **Library → Saved Questions**, search by material, topic or prompt and open a single question in its saved format. Bookmarks are shared on this device and persist across demo sessions. They contain only sample material, question and format identifiers.
- Closing unfinished practice asks for confirmation. Leaving discards answers and drafts. Bookmarks remain until removed or local app data is cleared.

## Exam mode

| Active exam | Question navigator | Review | Confirmation |
| --- | --- | --- | --- |
| ![Exam](docs/exam-active.png) | ![Navigator](docs/exam-navigator.png) | ![Review](docs/exam-review.png) | ![Submit](docs/exam-confirm.png) |

- Use **Next** to advance even if you have no answer yet. **Previous** and **All questions** let you revisit and change any choice or typed answer. Blue indicates your selection. Correct answers and explanations appear only in results.
- **Flag** marks a question for this attempt. Flags are independent of answers and do not create Library bookmarks. Tap a flagged row or any number in the navigator to return to that question.
- **Review exam** shows how many questions you answered, left unanswered or flagged. **Review unanswered** takes you to the first blank. Choose **Submit exam → Confirm submission** to finish, or **Keep reviewing** to return. Unanswered questions count as incorrect.
- If you enabled a timer, the countdown turns amber in the final minute. It runs during navigation, review and confirmation. At zero, the app submits the latest answers automatically.
- Leaving an unfinished exam requires confirmation and discards the attempt. **Try Again** keeps the question order and resets answers, flags and the timer.

## Structure

The UI uses NativeWind 4 and Tailwind CSS 3. See the [styling guide](AGENTS.md#nativewind-styling) for component conventions. Restart Metro with `npx expo start --clear` after updating the styling configuration.

- `src/app/(tabs)` contains Home, Library, Create, Progress and Profile.
- `src/app` contains the root stack, material details, configuration and quiz session.
- `src/components` contains shared UI primitives, material rows and results.
- `src/theme/colors.json` supplies the palette to Tailwind and native components.
- `src/data` contains sample content and route selection logic.

## Checks

Run the same checks as GitHub Actions from the repository root with Node.js 26.

```sh
npm ci
npm run lint
npm run typecheck
npm run test:ci
```

Use `npm test -- --watch` during development or `npm test -- tests/quiz.test.tsx` to run one file. Jest uses the Expo preset. React Native Testing Library exercises hooks and screen interactions under `tests/` without an emulator.

The [Frontend CI workflow](.github/workflows/frontend.yml) runs on pull requests targeting `main` and pushes to `main`. To block merges on failures, add **Frontend checks** to the required status checks in the GitHub ruleset after the first run.

Run `npx expo export --platform all` to check bundling. Test safe areas, scrolling and touch targets on devices before release.

This preview omits live authentication, uploads, generation, cloud storage and billing. Summaries and flashcards use prewritten sample content. The UI includes answer keys for local examples only.
