import { isSeries } from "@/lib/multiPart";
import { tmdbGet } from "@/lib/tmdbMatcher";

const TMDB_POSTER = 'https://image.tmdb.org/t/p/w185';

const SELF_ROLE = /\b(himself|herself|themselves|self)\b/i;

const genreNames = (m) => (m.genres || []).map(g => (typeof g === 'object' && g ? g.name : g)).filter(g => typeof g === 'string');

// Feature films only: no TV series, documentaries, or concert films (Music with mostly "Himself" credits)
export function isFilmCard(m) {
  if (m.media_type === 'tv' || isSeries(m)) return false;
  const g = genreNames(m);
  if (g.includes('Documentary')) return false;
  if (g.includes('Music')) {
    const cast = m.cast || [];
    const selfCount = cast.filter(c => c.character && SELF_ROLE.test(c.character)).length;
    if (cast.length > 0 && selfCount >= cast.length / 2) return false;
  }
  return true;
}

// Real acting roles only: no "Himself" cameos, musicians or crew billed in the cast
export function isActingCredit(c) {
  if (!c || !c.name) return false;
  if (c.character && SELF_ROLE.test(c.character)) return false;
  return !c.dept || c.dept === 'Acting';
}

export function filmDirectors(m) {
  const named = String(m.director || '').split(',').map(n => n.trim()).filter(Boolean);
  const list = Array.isArray(m.directors) ? m.directors : [];
  // The director text is the source of truth; photo entries only count when they agree with it
  if (named.length === 0) return m.director === undefined ? list : [];
  const photos = new Map(list.map(d => [d.name, d.profile_path]));
  return named.map(name => ({ name, profile_path: photos.get(name) || null }));
}

// Films in the library for one person (same film-only rules as the insights), newest first
export function filmography(movies, name, role) {
  return movies.filter(m => isFilmCard(m) && (role === 'director'
    ? filmDirectors(m).some(d => d.name === name)
    : (m.cast || []).some(c => c.name === name && isActingCredit(c))))
    .map(m => ({ movie: m, character: role === 'actor' ? ((m.cast || []).find(c => c.name === name && isActingCredit(c)) || {}).character : null }))
    .sort((a, b) => (b.movie.year || 0) - (a.movie.year || 0));
}

// Films shared by an actor (top-5 billed, as counted in the pair badge) and a director
export function pairFilmography(movies, actor, director) {
  return filmography(movies, actor, 'actor').filter(f => filmDirectors(f.movie).some(d => d.name === director)
    && (f.movie.cast || []).filter(isActingCredit).slice(0, 5).some(c => c.name === actor));
}

// A person's most popular TMDB films that are not in the library (same film-only rules), for the filmography pop-up
export async function missingFilms(movies, name, role, apiKey, limit = 8) {
  const dept = role === 'director' ? 'Directing' : 'Acting';
  const found = await tmdbGet('/search/person', apiKey, { query: name, include_adult: 'false' });
  const people = ((found && found.results) || []).filter(p => p.name && p.name.toLowerCase() === name.toLowerCase());
  const person = people.find(p => p.known_for_department === dept) || people[0];
  if (!person) return [];
  const credits = await tmdbGet(`/person/${person.id}/movie_credits`, apiKey);
  if (!credits) return [];
  const list = role === 'director'
    ? (credits.crew || []).filter(c => c.job === 'Director')
    : (credits.cast || []).filter(c => !(c.character && SELF_ROLE.test(c.character)));
  const owned = new Set(movies.filter(m => m.tmdb_id && m.media_type !== 'tv').map(m => String(m.tmdb_id)));
  const today = new Date().toISOString().slice(0, 10);
  const seen = new Set();
  return list
    .filter(c => !owned.has(String(c.id)) && !(c.genre_ids || []).includes(99) && c.release_date && c.release_date <= today)
    .filter(c => (seen.has(c.id) ? false : seen.add(c.id)))
    .sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
    .slice(0, limit)
    .map(c => ({ id: c.id, title: c.title, year: parseInt(c.release_date.slice(0, 4), 10), rating: c.vote_average || null, poster: c.poster_path ? TMDB_POSTER + c.poster_path : null, character: c.character || null }));
}

// Director insights: most films, top rated (min 5 rated films), genre range, favourite actor-director pairs
export function computeDirectorStats(movies) {
  const count = {}, rating = {}, genres = {}, photo = {}, pairs = {};
  let films = 0;
  movies.forEach(m => {
    if (!isFilmCard(m)) return;
    const dirs = filmDirectors(m);
    if (dirs.length === 0) return;
    films++;
    const actors = (m.cast || []).filter(isActingCredit).slice(0, 5);
    dirs.forEach(d => {
      const n = d.name;
      count[n] = (count[n] || 0) + 1;
      if (d.profile_path && !photo[n]) photo[n] = d.profile_path;
      if (m.rating) { rating[n] = rating[n] || { sum: 0, count: 0 }; rating[n].sum += m.rating; rating[n].count++; }
      genres[n] = genres[n] || {};
      genreNames(m).forEach(g => { genres[n][g] = true; });
      actors.forEach(a => {
        if (a.name === n) return;
        const k = a.name + '\u0000' + n;
        pairs[k] = pairs[k] || { actor: a.name, director: n, count: 0, photo: a.profile_path || null };
        pairs[k].count++;
      });
    });
  });
  const names = Object.keys(count);
  const person = n => ({ name: n, photo: photo[n] || null });
  return {
    films,
    uniqueDirectors: names.length,
    mostFilms: names.sort((a, b) => count[b] - count[a]).slice(0, 10).map(n => ({ ...person(n), count: count[n] })),
    // Everyone with 3+ films, best first; the Stats page applies the chosen minimum
    topRated: names.filter(n => count[n] >= 3 && rating[n])
      .map(n => ({ ...person(n), avgRating: rating[n].sum / rating[n].count, movieCount: count[n] }))
      .sort((a, b) => b.avgRating - a.avgRating),
    genreRange: names.filter(n => count[n] >= 2)
      .map(n => ({ ...person(n), genreCount: Object.keys(genres[n]).length }))
      .sort((a, b) => b.genreCount - a.genreCount).slice(0, 10),
    pairs: Object.values(pairs).filter(p => p.count >= 2).sort((a, b) => b.count - a.count).slice(0, 10),
  };
}
