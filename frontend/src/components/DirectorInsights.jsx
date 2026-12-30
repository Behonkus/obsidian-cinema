import { Clapperboard, Star, Sparkles, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { tr, trn, num1 } from "@/lib/i18n";
import { MinFilmsPicker, useMinFilms } from "@/components/stats/MinFilmsPicker";

const Avatar = ({ src }) => (src
  ? <img src={src} alt="" className="w-8 h-8 rounded-full object-cover" />
  : <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"><Users className="w-3 h-3 text-muted-foreground" /></div>);

const PeopleList = ({ title, note, empty, icon: Icon, color, rows, testId, render, onPick }) => {
  if ((!rows || rows.length === 0) && !empty) return null;
  return (
    <Card data-testid={testId}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-muted-foreground mb-2">
          <Icon className={'w-4 h-4 ' + color} />
          <span className="text-sm font-medium">{title}</span>
          {note}
        </div>
        {rows.length === 0 && <p className="text-xs text-muted-foreground py-2" data-testid={testId + '-empty'}>{empty}</p>}
        <div className="space-y-1.5">
          {rows.map((r, i) => (
            <button type="button" key={(r.name || r.actor + r.director) + i} onClick={() => onPick(r)} className="w-full flex items-center gap-2 text-left rounded-md -mx-1 px-1 py-0.5 hover:bg-secondary/60 transition-colors" data-testid={testId + '-' + i}>
              <span className="text-xs font-bold text-muted-foreground w-4">#{i + 1}</span>
              <Avatar src={r.photo} />
              {render(r)}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

const Name = ({ children }) => <p className="text-sm font-medium truncate flex-1">{children}</p>;

export const DirectorInsights = ({ stats, onPick }) => {
  const pickDirector = r => onPick({ name: r.name, role: "director", photo: r.photo });
  const [minFilms, setMinFilms] = useMinFilms("oc_min_director_films", 10);
  if (!stats || stats.films === 0) return null;
  const topRated = stats.topRated.filter(r => r.movieCount >= minFilms).slice(0, 10);
  return (
    <>
      <div className="flex items-center gap-2 pt-2" data-testid="director-insights">
        <Clapperboard className="w-5 h-5 text-violet-400" />
        <h2 className="text-lg font-semibold">{tr("Director Insights")}</h2>
        <span className="text-xs text-muted-foreground">{tr('({a} directors across {b} films)', { a: stats.uniqueDirectors, b: stats.films })}</span>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3 items-start">
        <PeopleList title={tr("Most Films Directed")} icon={Clapperboard} color="text-violet-400" rows={stats.mostFilms} testId="director-most" onPick={pickDirector}
          render={r => <><Name>{r.name}</Name><Badge variant="secondary" className="text-violet-400 bg-violet-400/10 text-xs">{r.count}</Badge></>} />
        <PeopleList title={tr("Top-Rated Directors")} note={<MinFilmsPicker value={minFilms} onChange={setMinFilms} testId="director-rated-min" />} empty={tr("No one has that many films in your library yet. Try a lower number.")} icon={Star} color="text-amber-400" rows={topRated} testId="director-rated" onPick={pickDirector}
          render={r => <><Name>{r.name}</Name><span className="text-xs text-muted-foreground">{trn(r.movieCount, "film", "films")}</span><Badge variant="secondary" className="text-amber-400 bg-amber-400/10 text-xs">{'★ ' + num1(r.avgRating)}</Badge></>} />
        <PeopleList title={tr("Genre Range")} icon={Sparkles} color="text-emerald-400" rows={stats.genreRange} testId="director-range" onPick={pickDirector}
          render={r => <><Name>{r.name}</Name><Badge variant="secondary" className="text-emerald-400 bg-emerald-400/10 text-xs">{trn(r.genreCount, "genre", "genres")}</Badge></>} />
      </div>
    </>
  );
};
