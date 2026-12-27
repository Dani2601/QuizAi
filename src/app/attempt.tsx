import { router, useLocalSearchParams } from "expo-router";
import { Results } from "../components/Results";
import { useBookmarks } from "../components/quiz/Bookmarks";
import { useHistory } from "../components/quiz/History";
import { Button, Label, Page } from "../components/ui";
import { materials } from "../data/materials";
import { readPlan } from "../data/quizPlan";

export default function AttemptReview() {
  const { attemptId } = useLocalSearchParams<{ attemptId: string }>();
  const { items, error } = useHistory();
  const bookmarks = useBookmarks();
  const attempt = items?.find((item) => item.id === attemptId);
  if (!attempt)
    return (
      <Page>
        <Label>
          {error ||
            (items ? "This attempt is unavailable." : "Loading results…")}
        </Label>
        <Button
          title="Back to Progress"
          onPress={() => router.dismissTo("/progress")}
        />
      </Page>
    );
  const { material, plan, exam, minutes } = attempt;
  const entries = plan.split(",");
  return (
    <Results
      attempt={attempt}
      questions={readPlan(materials[material].questions, plan)}
      bookmarks={bookmarks}
      retry={(indices) =>
        router.replace({
          pathname: "/quiz",
          params: {
            id: material,
            mode: exam ? "exam" : "practice",
            minutes,
            plan: indices?.map((i) => entries[i]).join(",") ?? plan,
          },
        })
      }
    />
  );
}
