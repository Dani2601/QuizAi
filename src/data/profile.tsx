import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { z } from "zod";
import { levels } from "./quizPlan";

export const education = [
  "Elementary",
  "Junior High School",
  "Senior High School",
  "College",
  "Postgraduate",
  "Professional",
  "Other",
] as const;
export const avatars = ["Book", "Notes", "Study", "Results"] as const;
export const counts = ["5", "10", "15", "20"] as const;
export const difficulties = [...levels, "Mixed"] as const;
export const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(50),
  avatar: z.enum(avatars),
  level: z.enum([...education, ""]),
  subjects: z.string().trim().max(100),
  goal: z.string().trim().max(140),
  count: z.enum(counts),
  difficulty: z.enum(difficulties),
  shuffle: z.boolean(),
  timed: z.boolean(),
  shuffleCards: z.boolean(),
});
export type ProfileData = z.infer<typeof profileSchema>;
export const studyDefaults = {
  count: "5",
  difficulty: "Mixed",
  shuffle: true,
  timed: false,
  shuffleCards: false,
} as const;
export const initialProfile: ProfileData = {
  name: "Daniel",
  avatar: "Book",
  level: "",
  subjects: "",
  goal: "",
  ...studyDefaults,
};
const key = "quizme.profile.v1";
const ProfileContext = createContext<{
  profile: ProfileData;
  failed: boolean;
  retry: () => void;
  save: (data: ProfileData) => Promise<void>;
}>({
  profile: initialProfile,
  failed: false,
  retry: () => {},
  save: async () => {
    throw Error("Missing profile provider");
  },
});
export function useProfile() {
  return useContext(ProfileContext);
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileData>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key)
      .then((raw) => {
        const data =
          raw === null ? initialProfile : profileSchema.parse(JSON.parse(raw));
        if (active) {
          setProfile(data);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
          setProfile(initialProfile);
        }
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  async function save(data: ProfileData) {
    const next = profileSchema.parse(data);
    await AsyncStorage.setItem(key, JSON.stringify(next));
    setProfile(next);
    setFailed(false);
  }
  if (!profile) return null;
  return (
    <ProfileContext.Provider
      value={{ profile, failed, retry: () => setAttempt((n) => n + 1), save }}
    >
      {children}
    </ProfileContext.Provider>
  );
}
