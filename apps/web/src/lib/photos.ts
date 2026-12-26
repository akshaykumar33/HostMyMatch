// Licensed photography. Every image is a free Unsplash photo (Unsplash License: free to use, no
// permission needed), served from Unsplash's CDN as their guidelines ask. Unsplash+ premium images
// and AI-generated stock are deliberately excluded. Source pages are kept for credit.

export interface PhotoSource {
  id: string;
  alt: string;
  page: string;
}

const P = (id: string, alt: string, page: string): PhotoSource => ({ id, alt, page });

export const PHOTOS = {
  stadium: P("1781650104690-a5309d91a26b", "A crowded football stadium at night under floodlights", "https://unsplash.com/photos/b_XhrmGQnyc"),
  cricket: P("1779488389208-fd2dd9550919", "A batsman plays a shot during a cricket match", "https://unsplash.com/photos/N-2sSuPArE8"),
  tennis: P("1758314810669-346173121689", "A tennis player on a clay court with a long shadow", "https://unsplash.com/photos/wBLW_19byJY"),
  esports: P("1504450758481-7338eba7524a", "Players competing at an esports event", "https://unsplash.com/s/photos/esports-arena"),
  arena: P("1587095951604-b9d924a3fda0", "An esports arena with stage lighting", "https://unsplash.com/s/photos/esports-arena"),
  action: P("1639843091936-bb5fca7b5684", "Athletes in motion during a game", "https://unsplash.com/s/photos/sports-action"),
} as const;

export type PhotoKey = keyof typeof PHOTOS;

/** The best photo for a sport profile id, falling back to general sports action. */
export function photoForSport(sport: string | undefined): PhotoKey {
  switch (sport) {
    case "football": case "hockey": case "kabaddi": return "stadium";
    case "cricket": return "cricket";
    case "tennis": case "badminton": case "padel": case "pickleball": case "table-tennis": return "tennis";
    case "esports": return "esports";
    default: return "arena";
  }
}

export const photoUrl = (key: PhotoKey, width = 1600) =>
  `https://images.unsplash.com/photo-${PHOTOS[key].id}?auto=format&fit=crop&w=${width}&q=70`;
