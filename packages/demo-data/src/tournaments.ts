// Example tournaments. Names are invented; scores come from play.ts, never typed in by hand.
import type { FormatId } from '@hostmymatch/competition-engine';

export interface DemoSpec {
  id: string;
  name: string;
  game: string;
  sport: string;
  format: FormatId;
  bestOf?: number;
  groupCount?: number;
  swissRounds?: number;
  entrants: string[];
  /** How much is already played: 0 not started, 1 finished. */
  played: number;
  /** How long ago it was created. */
  daysAgo: number;
}

const FIRST = ['Anika', 'Bodhi', 'Celia', 'Devan', 'Elif', 'Felix', 'Gauri', 'Hiro', 'Isla', 'Jaya', 'Kofi', 'Leena', 'Mateo', 'Nadia', 'Omar', 'Petra', 'Quinn', 'Ravi', 'Sofia', 'Tariq', 'Uma', 'Viggo', 'Wanda', 'Xenia', 'Yusuf', 'Zara'];
const LAST = ['Ashgrove', 'Birchall', 'Cloudsley', 'Dunmore', 'Everglen', 'Foxley', 'Greenwell', 'Hartfield', 'Ivesdale', 'Juniper', 'Kingsley', 'Lakewood', 'Meadows', 'Northcott', 'Orchard', 'Pinewood', 'Rookwood', 'Silverton', 'Thornbury'];

/** n invented people, different for each starting point. 26 first names and 19 last names never repeat a pair here. */
const people = (from: number, n: number) => Array.from({ length: n }, (_, i) => `${FIRST[(from + i) % FIRST.length]} ${LAST[(from * 3 + i) % LAST.length]}`);
const pairs = (from: number, n: number) => Array.from({ length: n }, (_, i) => `${FIRST[(from + 2 * i) % FIRST.length]} / ${FIRST[(from + 2 * i + 1) % FIRST.length]}`);

const TOWNS = ['Riverside', 'Hillcrest', 'Lakeview', 'Stonebridge', 'Maple Park', 'Harbour', 'Old Mill', 'Sunfield', 'Westgate', 'Pine Valley', 'Kingsway', 'Meadow Lane', 'Northfield', 'Canal Street', 'Redwood', 'Silver Bay'];
const teams = (n: number, suffix: string) => TOWNS.slice(0, n).map((t) => `${t} ${suffix}`);

export const TOURNAMENTS: DemoSpec[] = [
  // rackets
  { id: 'badminton-open', name: "Featherlight Open, women's singles", game: 'Badminton', sport: 'badminton', format: 'single', bestOf: 3, entrants: people(0, 16), played: 0.8, daysAgo: 2 },
  { id: 'badminton-juniors', name: 'Under-15 Shuttle Cup', game: 'Badminton', sport: 'badminton', format: 'groups', bestOf: 3, groupCount: 4, entrants: people(5, 16), played: 0.6, daysAgo: 4 },
  { id: 'badminton-league', name: 'Tuesday Night Ladder', game: 'Badminton', sport: 'badminton', format: 'roundRobin', entrants: people(11, 8), played: 0.7, daysAgo: 20 },
  { id: 'badminton-doubles', name: 'Mixed Doubles Weekend', game: 'Badminton', sport: 'badminton', format: 'double', bestOf: 3, entrants: pairs(3, 8), played: 1, daysAgo: 12 },
  { id: 'table-tennis-cup', name: 'Spin City Cup', game: 'Table tennis', sport: 'table-tennis', format: 'single', bestOf: 5, entrants: people(7, 12), played: 0.5, daysAgo: 3 },
  { id: 'tennis-open', name: 'Spring Clay Open', game: 'Tennis', sport: 'tennis', format: 'single', bestOf: 3, entrants: people(16, 16), played: 1, daysAgo: 30 },
  { id: 'pickleball-social', name: 'Saturday Pickleball Social', game: 'Pickleball', sport: 'pickleball', format: 'roundRobin', entrants: pairs(9, 6), played: 0, daysAgo: 1 },
  // martial arts
  { id: 'karate-open', name: 'Lotus Kumite Open', game: 'Karate', sport: 'karate', format: 'single', entrants: people(2, 16), played: 0.85, daysAgo: 1 },
  { id: 'taekwondo-cup', name: 'Flying Crane Cup', game: 'Taekwondo', sport: 'taekwondo', format: 'single', bestOf: 3, entrants: people(9, 8), played: 1, daysAgo: 9 },
  { id: 'judo-league', name: 'Winter Judo League', game: 'Judo', sport: 'judo', format: 'roundRobin', entrants: people(14, 6), played: 0.6, daysAgo: 16 },
  { id: 'bjj-open', name: 'Gentle Art Open', game: 'BJJ', sport: 'bjj', format: 'double', entrants: people(20, 8), played: 0.5, daysAgo: 2 },
  { id: 'boxing-night', name: 'Friday Fight Night', game: 'Boxing', sport: 'boxing', format: 'single', entrants: people(23, 8), played: 0.57, daysAgo: 1 },
  { id: 'karate-juniors', name: 'Little Dragons Cup', game: 'Karate', sport: 'karate', format: 'single', entrants: people(12, 12), played: 0, daysAgo: 0 },
  // teams
  { id: 'football-cup', name: 'Riverside Champions Cup', game: 'Football', sport: 'football', format: 'groups', groupCount: 4, entrants: teams(16, 'FC'), played: 0.9, daysAgo: 21 },
  { id: 'football-league', name: 'Sunday Seven-a-side League', game: 'Football', sport: 'football', format: 'roundRobin', entrants: teams(10, 'United'), played: 0.5, daysAgo: 40 },
  { id: 'cricket-league', name: 'Neighbourhood T20 League', game: 'Cricket', sport: 'cricket', format: 'roundRobin', entrants: teams(8, 'Strikers'), played: 0.75, daysAgo: 35 },
  { id: 'kabaddi-league', name: 'City Kabaddi League', game: 'Kabaddi', sport: 'kabaddi', format: 'roundRobin', entrants: teams(6, 'Raiders'), played: 1, daysAgo: 28 },
  { id: 'volleyball-cup', name: 'Beachside Volleyball Cup', game: 'Volleyball', sport: 'volleyball', format: 'single', bestOf: 5, entrants: teams(8, 'Spikers'), played: 0.6, daysAgo: 5 },
  { id: 'basketball-cup', name: 'Downtown Hoops Cup', game: 'Basketball', sport: 'basketball', format: 'single', bestOf: 1, entrants: teams(16, 'Hoops'), played: 1, daysAgo: 18 },
  { id: 'hockey-cup', name: 'Harbour Hockey Cup', game: 'Hockey', sport: 'hockey', format: 'single', entrants: teams(8, 'Sticks'), played: 0.4, daysAgo: 6 },
  // screens and boards
  { id: 'esports-major', name: 'Night Shift Major', game: 'Five-a-side shooter', sport: 'esports', format: 'double', bestOf: 3, entrants: ['Night Owls', 'Iron Lotus', 'Paper Tigers', 'Velvet Storm', 'Pixel Foxes', 'Glass Cannons', 'Quiet Thunder', 'Neon Herons', 'Lucky Comets', 'Salt Wolves', 'Copper Kites', 'Mint Rebels', 'Cloud Nine Lives', 'Brass Badgers', 'Echo Park', 'Zero Gravity'], played: 0.65, daysAgo: 3 },
  { id: 'esports-weekly', name: 'Thursday Fight Club', game: 'Fighting game', sport: 'esports', format: 'single', bestOf: 5, entrants: ['moss_kat', 'dropkick9', 'Sunny D', 'tofu', 'halfmoon', 'Ms Parry', 'gridlock', 'bento'], played: 1, daysAgo: 7 },
  { id: 'chess-open', name: 'Quiet Room Chess Open', game: 'Chess', sport: 'chess', format: 'swiss', swissRounds: 5, entrants: people(4, 20), played: 0.66, daysAgo: 2 },
  { id: 'chess-club', name: 'Club Championship', game: 'Chess', sport: 'chess', format: 'roundRobin', entrants: people(18, 8), played: 0.9, daysAgo: 45 },
  { id: 'carrom-cup', name: 'Queen and Cover Cup', game: 'Carrom', sport: 'carrom', format: 'single', bestOf: 3, entrants: people(1, 8), played: 0.7, daysAgo: 4 },
];
