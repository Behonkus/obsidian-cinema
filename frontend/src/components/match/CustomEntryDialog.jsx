import { useRef, useState } from "react";
import { Upload, Wand2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { storePoster, guessYear } from "@/lib/matchHelper";
import { useAutoPoster, PosterStyleControls } from "@/components/match/AutoPosterMaker";
import { tr } from "@/lib/i18n";

const list = (v) => (Array.isArray(v) ? v.map((x) => (typeof x === 'object' ? x.name : x)).join(', ') : '');
const split = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

function Field({ label, children }) {
  return <div className="space-y-1"><Label className="text-xs text-muted-foreground">{label}</Label>{children}</div>;
}

export const CustomEntryDialog = ({ movie, onSave, onClose }) => {
  const [f, setF] = useState(() => ({
    title: movie.title || '', year: String(movie.year || guessYear(movie) || ''), genres: list(movie.genres),
    overview: movie.overview || '', cast: list(movie.cast), runtime: movie.runtime ? String(movie.runtime) : '',
  }));
  const [upload, setUpload] = useState(movie.poster_path && !movie.auto_poster ? { existing: movie.poster_path } : null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: k === 'year' || k === 'runtime' ? e.target.value.replace(/\D/g, '').slice(0, 4) : e.target.value }));
  const ap = useAutoPoster(f.title, f.year, movie.file_path || movie.parts?.[0]?.file_path);
  const auto = ap.src;
  const preview = upload ? upload.existing || upload.dataUrl || 'file://' + upload.sourcePath : auto;

  const pick = async () => {
    const api = window.electronAPI;
    if (api && api.openFileDialog) {
      const r = await api.openFileDialog({ filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp'] }] }).catch(() => null);
      if (r && !r.canceled && r.filePaths && r.filePaths[0]) { setUpload({ sourcePath: r.filePaths[0] }); return; }
      if (r) return;
    }
    fileRef.current && fileRef.current.click();
  };
  const readFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => setUpload({ dataUrl: rd.result });
    rd.readAsDataURL(file);
  };
  const save = async () => {
    setSaving(true);
    const poster = upload && upload.existing ? upload.existing : await storePoster(movie.id, upload || { dataUrl: auto });
    onSave(movie, {
      custom_entry: true, auto_poster: !upload, poster_path: poster, title: f.title.trim() || movie.title,
      year: parseInt(f.year, 10) || null, genres: split(f.genres), overview: f.overview.trim() || null,
      cast: split(f.cast).map((name) => ({ name })), runtime: parseInt(f.runtime, 10) || null,
      match_method: 'custom', needs_review: false, metadata_updated_at: Date.now(),
    });
    setSaving(false);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl" data-testid="custom-entry-dialog">
        <DialogHeader>
          <DialogTitle className="font-[Outfit]">{tr("Custom entry")}</DialogTitle>
          <DialogDescription>{tr("For titles that will never match, like home videos or rare films. Your details are kept and never replaced by automatic matching.")}</DialogDescription>
        </DialogHeader>
        <div className="grid sm:grid-cols-[200px_1fr] gap-5">
          <div className="space-y-2">
            {preview
              ? <img src={preview} alt={tr("Poster preview")} className="w-full aspect-[2/3] object-cover rounded-lg border border-border shadow-xl shadow-black/40" data-testid="custom-poster-preview" />
              : <div className="w-full aspect-[2/3] rounded-lg border border-border bg-secondary/60 flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground" data-testid="custom-poster-preview-loading">
                  <Loader2 className={'w-5 h-5 ' + (ap.still.loading ? 'animate-spin text-primary' : '')} />{ap.still.loading ? tr("Picking a still…") : tr("No still yet")}
                </div>}
            <Button variant="secondary" size="sm" className="w-full" onClick={pick} data-testid="custom-upload-poster-btn"><Upload className="w-4 h-4 mr-1.5" />{tr("Upload poster")}</Button>
            {upload && <Button variant="ghost" size="sm" className="w-full" onClick={() => setUpload(null)} data-testid="custom-auto-poster-btn"><Wand2 className="w-4 h-4 mr-1.5" />{tr("Use auto-made poster")}</Button>}
            {!upload && <PosterStyleControls ap={ap} />}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={readFile} data-testid="custom-poster-file-input" />
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-[1fr_90px_100px] gap-2">
              <Field label={tr("Title")}><Input value={f.title} onChange={set('title')} data-testid="custom-title-input" /></Field>
              <Field label={tr("Year")}><Input value={f.year} onChange={set('year')} data-testid="custom-year-input" /></Field>
              <Field label={tr("Runtime (min)")}><Input value={f.runtime} onChange={set('runtime')} data-testid="custom-runtime-input" /></Field>
            </div>
            <Field label={tr("Genres (comma separated)")}><Input value={f.genres} onChange={set('genres')} placeholder={tr("Family, Comedy")} data-testid="custom-genres-input" /></Field>
            <Field label={tr("Cast (comma separated)")}><Input value={f.cast} onChange={set('cast')} placeholder={tr("Grandma, Uncle Joe")} data-testid="custom-cast-input" /></Field>
            <Field label={tr("Synopsis")}><Textarea value={f.overview} onChange={set('overview')} rows={4} data-testid="custom-synopsis-input" /></Field>
            <div className="flex justify-end gap-2 pt-1">
              <Button variant="ghost" onClick={onClose} data-testid="custom-cancel-btn">{tr("Cancel")}</Button>
              <Button onClick={save} disabled={saving || !f.title.trim() || !preview} data-testid="custom-save-btn">{saving && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}{tr("Save custom entry")}</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
