/** Music that does not exist, for the examples. */
export interface Song {
  id: number;
  name: string;
  artist: string;
  duration: number;
  kept?: boolean;
  gone?: boolean;
}
export interface Album {
  name: string;
  artist: string;
  year: number;
  cover: string | null;
}

const art = (background: string, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${background}"/>${body}</svg>`,
  )}`;

const covers = {
  tide: art(
    '#1d3a4f',
    '<circle cx="66" cy="38" r="17" fill="#f1c27a"/><path d="M0 62q25-9 50 0t50 0v38H0z" fill="#2f6f86"/><path d="M0 76q25-9 50 0t50 0v24H0z" fill="#12283a"/>',
  ),
  blinds: art(
    '#e6d7bd',
    '<g fill="#b5482f"><path d="M0 12h100v9H0zM0 32h100v9H0zM0 52h100v9H0zM0 72h100v9H0z"/></g><rect x="58" width="24" height="100" fill="#26211d"/>',
  ),
  plaza: art(
    '#d8dccf',
    '<path d="M0 100V48l34-26v78zM40 100V34l26-20v86z" fill="#5a6b52"/><path d="M72 100V56l28-20v64z" fill="#c98b3c"/>',
  ),
  winter: art(
    '#20222b',
    '<g stroke="#c9cede" stroke-width="1.5"><path d="M50 8v84M14 29l72 42M86 29L14 71"/></g><circle cx="50" cy="50" r="9" fill="#a9405a"/>',
  ),
  orchard: art(
    '#7d3148',
    '<circle cx="34" cy="60" r="26" fill="#e4a13c"/><circle cx="66" cy="44" r="26" fill="#f0e2c6" fill-opacity=".85"/>',
  ),
};

export const ALBUMS: Album[] = [
  { name: 'Marea baja', artist: 'Sala Norte', year: 2024, cover: covers.tide },
  { name: 'Persianas', artist: 'Clara Vidal', year: 2019, cover: covers.blinds },
  { name: 'Plaza de abajo', artist: 'Los Terrados', year: 1998, cover: covers.plaza },
  { name: 'Ensayo general', artist: 'Sala Norte', year: 2021, cover: null },
  { name: 'Invierno en obras', artist: 'Media Pensión', year: 2008, cover: covers.winter },
  { name: 'Fruta de agosto', artist: 'Clara Vidal', year: 2025, cover: covers.orchard },
  { name: 'Cinta sin nombre', artist: 'Varios artistas', year: 1991, cover: null },
];

export const SONGS: Song[] = [
  { id: 1, name: 'El último ferry', artist: 'Sala Norte', duration: 187, kept: true },
  { id: 2, name: 'Marea baja', artist: 'Sala Norte', duration: 243, kept: true },
  { id: 3, name: 'Farola 12', artist: 'Sala Norte, Clara Vidal', duration: 205, kept: true },
  { id: 4, name: 'Sal en los cristales', artist: 'Sala Norte', duration: 318 },
  { id: 5, name: 'Nadie en el espigón', artist: 'Sala Norte', duration: 162, gone: true },
  { id: 6, name: 'Volver por la arena', artist: 'Sala Norte, Los Terrados', duration: 276 },
];
