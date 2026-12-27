import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  type BookmarkLibrary,
  type Collection,
  loadBookmarks,
  toggleBookmark,
  updateBookmarks,
} from "../../data/bookmarkStore";

export function useBookmarks(enabled = true) {
  const [library, setLibrary] = useState<BookmarkLibrary | null>(null);
  const [busy, setBusy] = useState(false);
  const [failedId, setFailedId] = useState<string>();
  const [error, setError] = useState("");
  const request = useRef(0);
  const reload = useCallback(async () => {
    const current = ++request.current;
    setFailedId(undefined);
    setError("");
    try {
      const next = await loadBookmarks();
      if (current === request.current) setLibrary(next);
    } catch {
      if (current === request.current) {
        setLibrary(null);
        setError("Bookmarks are unavailable on this device.");
      }
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      void reload();
      return () => {
        request.current++;
      };
    }, [enabled, reload]),
  );

  async function write(
    change: (state: BookmarkLibrary) => BookmarkLibrary,
    id?: string,
  ) {
    if (!library || busy) return false;
    const current = ++request.current;
    setBusy(true);
    setFailedId(undefined);
    setError("");
    try {
      const next = await updateBookmarks(change);
      if (current === request.current) setLibrary(next);
      return true;
    } catch {
      if (current === request.current) {
        setFailedId(id);
        setError(
          id
            ? "Couldn’t update bookmarks. Try again."
            : "Couldn’t update collections. Try again.",
        );
      }
      return false;
    } finally {
      setBusy(false);
    }
  }
  function toggle(id: string) {
    return write((state) => toggleBookmark(state, id), id);
  }
  function saveCollection(group: Collection) {
    return write(({ saved, collections }) => {
      const next = {
        ...group,
        id:
          group.id ||
          Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
        entries: group.entries.filter((entry) => saved.includes(entry)),
      };
      return {
        saved,
        collections: collections.some((item) => item.id === group.id)
          ? collections.map((item) => (item.id === group.id ? next : item))
          : [next, ...collections],
      };
    });
  }
  function deleteCollection(id: string) {
    return write(({ saved, collections }) => ({
      saved,
      collections: collections.filter((group) => group.id !== id),
    }));
  }
  return {
    saved: library?.saved ?? null,
    collections: library?.collections ?? [],
    toggle,
    error,
    reload,
    busy,
    failedId,
    clearError: () => setError(""),
    saveCollection,
    deleteCollection,
  };
}
