// Invented clubs and accounts for a local copy. example.test can never be a real address (RFC 6761).

export type Role = 'owner' | 'admin' | 'organizer' | 'scorer';

export interface DemoPerson {
  /** Also the account id in the local sign-in service, so the database can know people before they sign in. */
  id: string;
  email: string;
  first: string;
  last: string;
}

export interface DemoClub {
  name: string;
  slug: string;
  members: { email: string; role: Role }[];
  /** Ids of example tournaments this club runs. */
  tournaments: string[];
}

const person = (n: number, login: string, first: string, last: string): DemoPerson => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, email: `${login}@example.test`, first, last,
});

/** The first four hold one role each in every club, so each role is easy to try. */
export const PEOPLE: DemoPerson[] = [
  person(1, 'owner', 'Olive', 'Marsh'),
  person(2, 'admin', 'Adil', 'Kestrel'),
  person(3, 'organizer', 'Orla', 'Finch'),
  person(4, 'scorer', 'Sami', 'Wren'),
  person(5, 'asha', 'Asha', 'Bellweather'),
  person(6, 'bram', 'Bram', 'Oakes'),
  person(7, 'chitra', 'Chitra', 'Larkspur'),
  person(8, 'dario', 'Dario', 'Quill'),
  person(9, 'esme', 'Esme', 'Thistle'),
  person(10, 'farid', 'Farid', 'Moss'),
  person(11, 'gita', 'Gita', 'Hollow'),
  person(12, 'hugo', 'Hugo', 'Fernsby'),
  person(13, 'ines', 'Ines', 'Calder'),
  person(14, 'jomo', 'Jomo', 'Reed'),
  person(15, 'kavya', 'Kavya', 'Sorrel'),
  person(16, 'levi', 'Levi', 'Brook'),
  person(17, 'mina', 'Mina', 'Ashdown'),
  person(18, 'noor', 'Noor', 'Heath'),
  person(19, 'otto', 'Otto', 'Vale'),
  person(20, 'priya', 'Priya', 'Coldwell'),
];

const everyRole: DemoClub['members'] = [
  { email: 'owner@example.test', role: 'owner' },
  { email: 'admin@example.test', role: 'admin' },
  { email: 'organizer@example.test', role: 'organizer' },
  { email: 'scorer@example.test', role: 'scorer' },
];
const staff = (admin: string, organizer: string, ...scorers: string[]): DemoClub['members'] => [
  ...everyRole,
  { email: `${admin}@example.test`, role: 'admin' },
  { email: `${organizer}@example.test`, role: 'organizer' },
  ...scorers.map((s) => ({ email: `${s}@example.test`, role: 'scorer' as const })),
];

export const CLUBS: DemoClub[] = [
  { name: 'Featherlight Badminton Club', slug: 'demo-featherlight', members: staff('asha', 'bram', 'chitra', 'dario'),
    tournaments: ['badminton-open', 'badminton-juniors', 'badminton-league', 'badminton-doubles', 'table-tennis-cup', 'tennis-open', 'pickleball-social'] },
  { name: 'Lotus Martial Arts', slug: 'demo-lotus', members: staff('esme', 'farid', 'gita', 'hugo'),
    tournaments: ['karate-open', 'taekwondo-cup', 'judo-league', 'bjj-open', 'boxing-night', 'karate-juniors'] },
  { name: 'Riverside Sports', slug: 'demo-riverside', members: staff('ines', 'jomo', 'kavya', 'levi'),
    tournaments: ['football-cup', 'football-league', 'cricket-league', 'kabaddi-league', 'volleyball-cup', 'basketball-cup', 'hockey-cup'] },
  { name: 'Night Shift Games', slug: 'demo-night-shift', members: staff('mina', 'noor', 'otto', 'priya'),
    tournaments: ['esports-major', 'esports-weekly', 'chess-open', 'chess-club', 'carrom-cup'] },
];
