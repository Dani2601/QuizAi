import AsyncStorage from "@react-native-async-storage/async-storage";
import { materials } from "./materials";
import { readPlan } from "./quizPlan";
import { filters, type Outcome } from "./results";

// Bump the version if sample question indices or grading keys change.
const key = "quizme.history.v1";

export type Attempt = {
  id: string;
  completed: number;
  material: number;
  plan: string;
  exam: boolean;
  minutes: number;
  elapsed: number;
  expired: boolean;
  outcomes: Outcome[];
};

function valid(value: unknown): value is Attempt {
  if (!value || typeof value !== "object") return false;
  const a = value as Attempt;
  if (
    typeof a.id !== "string" ||
    !a.id ||
    !Number.isSafeInteger(a.completed) ||
    !Number.isFinite(new Date(a.completed).getTime()) ||
    !Number.isInteger(a.material) ||
    !materials[a.material] ||
    typeof a.plan !== "string" ||
    typeof a.exam !== "boolean" ||
    typeof a.expired !== "boolean" ||
    !Number.isInteger(a.minutes) ||
    a.minutes < 0 ||
    a.minutes > 180 ||
    !Number.isSafeInteger(a.elapsed) ||
    a.elapsed < 0 ||
    !Array.isArray(a.outcomes) ||
    !a.outcomes.length
  )
    return false;
  return (
    a.outcomes.every((status) => filters.indexOf(status) > 0) &&
    readPlan(materials[a.material].questions, a.plan).length ===
      a.outcomes.length
  );
}

async function read() {
  const raw = await AsyncStorage.getItem(key);
  const data: unknown = JSON.parse(raw ?? "[]");
  if (!Array.isArray(data)) throw new Error("Invalid history");
  return data.filter(valid);
}

// Serialize read-modify-write operations, including quick retries and clears.
let pending = Promise.resolve();
function write(operation: () => Promise<void>) {
  const task = pending.then(operation);
  pending = task.catch(() => {});
  return task;
}

export function loadHistory() {
  return pending.then(read);
}

export function saveAttempt(attempt: Attempt) {
  return write(async () => {
    const list = await read();
    if (list.some((item) => item.id === attempt.id)) return;
    await AsyncStorage.setItem(key, JSON.stringify([attempt, ...list]));
  });
}

export function clearHistory() {
  return write(() => AsyncStorage.removeItem(key));
}

export function describeAttempt(attempt: Attempt) {
  const date = new Date(attempt.completed);
  return `${attempt.exam ? "Exam" : "Practice"} · ${date.toLocaleDateString()} · ${date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
}
