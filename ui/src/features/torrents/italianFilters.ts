export const GENRES: Readonly<Record<string, readonly string[]>> = {
  'Azione': ['Action', 'Action & Adventure', 'Azione e avventura', 'Azione & Avventura'],
  'Avventura': ['Adventure', 'Action & Adventure', 'Azione e avventura', 'Azione & Avventura'],
  'Animazione': ['Animation'], 'Commedia': ['Comedy'], 'Crime': ['Crime', 'Poliziesco'],
  'Documentario': ['Documentary'], 'Drammatico': ['Drama', 'Dramma'],
  'Famiglia': ['Family'], 'Fantasy': ['Fantasy', 'Sci-Fi & Fantasy', 'Fantascienza e fantasy'],
  'Fantascienza': ['Science Fiction', 'Sci-Fi & Fantasy', 'Fantascienza e fantasy'],
  'Guerra': ['War', 'War & Politics', 'Guerra e politica'], 'Horror': ['Horror'],
  'Musica': ['Music'], 'Mistero': ['Mystery'], 'Romance': ['Romance', 'Sentimentale', 'Romantico'],
  'Storico': ['History', 'Storia'], 'Thriller': ['Thriller'], 'Western': ['Western'],
  'Film TV': ['TV Movie', 'televisione film'], 'Bambini': ['Kids'], 'News': ['News', 'Notizie'],
  'Reality': ['Reality'], 'Soap': ['Soap'], 'Talk show': ['Talk'], 'Politica': ['War & Politics', 'Guerra e politica'],
};
const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
export function hasGenre(genres: readonly string[], selected: string): boolean {
  if (!selected) return true;
  const names = [selected, ...(GENRES[selected] ?? [])].map(normalize);
  return genres.some((genre) => names.includes(normalize(genre)));
}
// Names are hints, not proof of audio tracks. MULTI alone does not establish Italian.
export function italianHint(name: string): boolean {
  return /(?:^|[^\p{L}\p{N}])(?:ita|italian|italiano)(?=$|[^\p{L}\p{N}])/iu.test(name);
}
export function preferItalian<T extends { name: string }>(rows: readonly T[]): T[] {
  return [...rows.filter((row) => italianHint(row.name)), ...rows.filter((row) => !italianHint(row.name))];
}
