import AsyncStorage from "@react-native-async-storage/async-storage";
import { z } from "zod";

const key = "quizme.practice.bookmarks.v1";
const collection = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  entries: z.array(z.string()),
});
const library = z.object({
  saved: z.array(z.string()),
  collections: z.array(collection),
});
export type Collection = z.infer<typeof collection>;
export type BookmarkLibrary = z.infer<typeof library>;

async function read(): Promise<BookmarkLibrary> {
  const raw: unknown = JSON.parse((await AsyncStorage.getItem(key)) ?? "[]");
  // A library created before collections contains only the ordered bookmark IDs.
  if (Array.isArray(raw))
    return {
      saved: raw.filter((id): id is string => typeof id === "string"),
      collections: [],
    };
  return library.parse(raw);
}

// Keep membership and bookmark changes in one write, in order across screens.
let pending = Promise.resolve();
export function loadBookmarks() {
  return pending.then(read);
}

export function updateBookmarks(
  change: (current: BookmarkLibrary) => BookmarkLibrary,
) {
  const task = pending.then(async () => {
    const next = change(await read());
    await AsyncStorage.setItem(
      key,
      JSON.stringify(next.collections.length ? next : next.saved),
    );
    return next;
  });
  pending = task.then(
    () => {},
    () => {},
  );
  return task;
}

export function toggleBookmark(
  { saved, collections }: BookmarkLibrary,
  id: string,
) {
  if (!saved.includes(id)) return { saved: [id, ...saved], collections };
  return {
    saved: saved.filter((entry) => entry !== id),
    collections: collections.map((group) => ({
      ...group,
      entries: group.entries.filter((entry) => entry !== id),
    })),
  };
}
