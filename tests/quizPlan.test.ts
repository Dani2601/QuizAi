import { materials } from "../src/data/materials";
import {
  eligible,
  makePlan,
  readPlan,
  formats,
  levels,
} from "../src/data/quizPlan";

for (const { title, questions: bank } of materials) {
  const topics = Array.from(new Set(bank.map((q) => q.topic)));
  const all = eligible(bank, topics, "Mixed");
  test.each([
    [5, 2, 2, 1],
    [10, 3, 5, 2],
    [15, 5, 7, 3],
    [20, 6, 10, 4],
  ])(title + " balances %i distinct questions", (count, easy, medium, hard) => {
    const plan = makePlan(bank, all, count, [...formats], true);
    const items = readPlan(bank, plan);
    expect(new Set(items.map((q) => q.blank)).size).toBe(count);
    expect(
      levels.map((level) => items.filter((q) => q.level === level).length),
    ).toEqual([easy, medium, hard]);
    expect(items.map((q) => q.format)).toEqual(
      expect.arrayContaining([...formats]),
    );
  });
  test(
    title + " respects each topic and difficulty, including small banks",
    () => {
      for (const topic of topics) {
        for (const difficulty of [...levels, "Mixed"] as const) {
          const pool = eligible(bank, [topic], difficulty);
          expect(pool.length).toBeGreaterThan(0);
          const plan = makePlan(
            bank,
            pool,
            pool.length,
            ["Multiple choice"],
            false,
          );
          expect(readPlan(bank, plan).map((q) => q.prompt)).toEqual(
            pool.map((i) => bank[i].prompt),
          );
          expect(() =>
            makePlan(bank, pool, pool.length + 1, ["Identification"], false),
          ).toThrow();
        }
      }
      expect(readPlan(bank, "1-1,1-2")).toEqual([]);
      expect(readPlan(bank, "99-0")).toEqual([]);
    },
  );
}
