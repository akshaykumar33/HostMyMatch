import { Crown, Disc3, Dumbbell, Flag, Gamepad2, Goal, Grip, Hand, Medal, Swords, Target, Trophy, Volleyball, type LucideIcon } from "lucide-react";

// One icon per sport profile id (profiles live in @hostmymatch/competition-engine).
export const SPORT_ICONS: Record<string, LucideIcon> = {
  football: Goal,
  cricket: Target,
  tennis: Medal,
  badminton: Flag,
  chess: Crown,
  basketball: Trophy,
  hockey: Grip,
  volleyball: Volleyball,
  kabaddi: Hand,
  "table-tennis": Disc3,
  pickleball: Dumbbell,
  padel: Medal,
  carrom: Disc3,
  combat: Swords,
  esports: Gamepad2,
  other: Trophy,
};

export const sportIcon = (id: string | undefined): LucideIcon => SPORT_ICONS[id ?? "other"] ?? Trophy;
