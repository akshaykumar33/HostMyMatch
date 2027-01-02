// Licensed photography. Files in public/photos are public domain (found through Openverse and Wikimedia Commons) and served
// by us. Every other image is a free Unsplash photo (Unsplash License: free to use, no
// permission needed), served from Unsplash's CDN as their guidelines ask. Unsplash+ premium images
// and AI-generated stock are deliberately excluded. Source pages are kept for credit.

export interface PhotoSource {
  /** Unsplash id, or a path on this site. */
  id: string;
  alt: string;
  page: string;
  /** Where the subject is, when a wide crop from the middle would cut it off (CSS object-position). */
  focus?: string;
}

const P = (id: string, alt: string, page: string, focus?: string): PhotoSource => ({ id, alt, page, focus });

export const PHOTOS = {
  stadium: P("1781650104690-a5309d91a26b", "A crowded football stadium at night under floodlights", "https://unsplash.com/photos/b_XhrmGQnyc"),
  cricket: P("1779488389208-fd2dd9550919", "A batsman plays a shot during a cricket match", "https://unsplash.com/photos/N-2sSuPArE8"),
  tennis: P("1758314810669-346173121689", "A tennis player on a clay court with a long shadow", "https://unsplash.com/photos/wBLW_19byJY"),
  esports: P("1504450758481-7338eba7524a", "Players competing at an esports event", "https://unsplash.com/s/photos/esports-arena"),
  arena: P("1587095951604-b9d924a3fda0", "An esports arena with stage lighting", "https://unsplash.com/s/photos/esports-arena"),
  action: P("1639843091936-bb5fca7b5684", "Athletes in motion during a game", "https://unsplash.com/s/photos/sports-action"),
  badminton: P("1793312523837-eb9a2519c7f6", "A badminton player lunging for the shuttle on a green court", "https://unsplash.com/photos/rjWfNR_AC5g"),
  judo: P("1782849159378-a068078370bf", "Two judo athletes, one in blue and one in white, grappling on a yellow mat", "https://unsplash.com/s/photos/judo"),
  bjj: P("1659137834052-7360235e9db5", "Two jiu-jitsu athletes in white and blue during a throw in a dark gym", "https://unsplash.com/s/photos/judo"),
  karate: P("1656653424873-8491cd7bf5f8", "A karate athlete in a white gi and black belt holding a punch", "https://unsplash.com/s/photos/karate"),
  shuttle: P("/photos/shuttle.webp", "A feathered shuttlecock resting on racket strings", "https://www.rawpixel.com/image/5914299/image-public-domain-shadow-blue"),
  shuttles: P("/photos/shuttles.webp", "Two shuttlecocks on a racket lying on grass", "https://www.rawpixel.com/image/5912643/image-public-domain-blue-green"),
  basketball: P("/photos/basketball.webp", "A fan looking down at a packed basketball arena", "https://www.rawpixel.com/image/5917673/image-lights-public-domain-people"),
  chess: P("/photos/chess.webp", "Wooden chess pieces on a tiled board", "https://stocksnap.io/photo/chess-board-NUAITIXILP"),
  volleyball: P("/photos/volleyball.webp", "A player jumps to set the ball in an outdoor volleyball match", "https://www.rawpixel.com/image/3373435/free-photo-image-hockey-apparel-ball"),
  football: P("/photos/football.webp", "A player in blue kicks the ball as opponents in white close in, on a grass football pitch", "https://commons.wikimedia.org/wiki/File:US_Navy_090613-N-9552I-127_A_player_from_Naval_Air_Station_Sigonella_kicks_the_ball_downfield_during_a_soccer_game_against_the_Italian_Air_Force_41st_Stormo..jpg", "50% 8%"),
  boxing: P("/photos/boxing.webp", "Two boxers, one in red and one in blue, by the ropes", "https://wordpress.org/photos/photo/31767a9e15/"),
};

export type PhotoKey = keyof typeof PHOTOS;

const MORE: Record<string, PhotoKey[]> = { badminton: ["badminton", "shuttles", "shuttle"] };

/** The best photo for a sport profile id. `nth` picks another one when the sport comes up again in the same list. */
export function photoForSport(sport: string | undefined, nth = 0): PhotoKey {
  const more = MORE[sport ?? ""];
  if (more) return more[nth % more.length]!;
  switch (sport) {
    case "football": return "football";
    case "hockey": case "kabaddi": return "stadium";
    case "basketball": return "basketball";
    case "volleyball": return "volleyball";
    case "chess": case "carrom": return "chess";
    case "boxing": return "boxing";
    case "cricket": return "cricket";
    case "judo": case "combat": return "judo";
    case "bjj": return "bjj";
    case "karate": case "taekwondo": return "karate";
    case "tennis": case "padel": case "pickleball": case "table-tennis": return "tennis";
    case "esports": return "esports";
    default: return "arena";
  }
}

export const photoUrl = (key: PhotoKey, width = 1600) =>
  PHOTOS[key].id.startsWith("/") ? PHOTOS[key].id : `https://images.unsplash.com/photo-${PHOTOS[key].id}?auto=format&fit=crop&w=${width}&q=70`;
