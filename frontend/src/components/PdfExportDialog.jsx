import { useState } from "react";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog";
import { FileDown, List, LayoutGrid, Loader2 } from "lucide-react";
import { tr, tg, num1, currentLanguage } from "@/lib/i18n";

const FIELD_OPTIONS = [
  { id: 'title', label: tr("Title"), default: true },
  { id: 'year', label: tr("Year"), default: true },
  { id: 'rating', label: tr("Rating"), default: true },
  { id: 'genres', label: tr("Genres"), default: true },
  { id: 'file_name', label: tr("File Name"), default: false },
  { id: 'file_path', label: tr("File Path"), default: false },
  { id: 'cast', label: tr("Cast (top 3)"), default: false },
  { id: 'overview', label: tr("Synopsis"), default: false },
];

// Noto Sans covers Latin and Cyrillic; Chinese/Japanese (or CJK titles) switch to Noto Sans SC, which also has kana and Cyrillic
var fontCache = {};
var CJK = /[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/;
var needsCJK = function(movies) {
  return currentLanguage === 'zh' || currentLanguage === 'ja' || (movies || []).some(function(m) { return CJK.test((m.title || '') + (m.overview || '')); });
};
export async function loadFonts(movies) {
  var cjk = needsCJK(movies);
  if (fontCache[cjk]) return fontCache[cjk];
  var toB64 = async function(name) {
    var buf = await (await fetch('./fonts/' + name)).arrayBuffer();
    var bytes = new Uint8Array(buf), bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  if (cjk) {
    var sc = await toB64('NotoSansSC-Regular.ttf');
    fontCache[cjk] = { normal: sc, bold: sc, names: ['NotoSansSC-Regular.ttf', 'NotoSansSC-Bold.ttf'] };
  } else {
    fontCache[cjk] = { normal: await toB64('NotoSans-Regular.ttf'), bold: await toB64('NotoSans-Bold.ttf'), names: ['NotoSans-Regular.ttf', 'NotoSans-Bold.ttf'] };
  }
  return fontCache[cjk];
}
export function newDoc(fonts) {
  var doc = new jsPDF('portrait', 'mm', 'a4');
  doc.addFileToVFS(fonts.names[0], fonts.normal);
  doc.addFont(fonts.names[0], 'noto', 'normal');
  doc.addFileToVFS(fonts.names[1], fonts.bold);
  doc.addFont(fonts.names[1], 'noto', 'bold');
  doc.setFont('noto', 'normal');
  return doc;
}
var subtitle = function(n) { return tr('{n} movies', { n: n }) + '  |  ' + tr('Generated {d}', { d: new Date().toLocaleDateString() }); };

function getFieldValue(movie, fieldId) {
  switch (fieldId) {
    case 'title': return movie.title || movie.file_name || tr('Untitled');
    case 'year': return movie.year || '—';
    case 'rating': return (movie.rating || movie.tmdb_rating) ? num1(movie.rating || movie.tmdb_rating) : '—';
    case 'genres': return (movie.genres || []).map(function(g) { return tg(typeof g === 'object' && g.name ? g.name : String(g)); }).join(', ') || '—';
    case 'file_name': return movie.file_name || '—';
    case 'file_path': return movie.file_path || '—';
    case 'cast': return (movie.cast || []).slice(0, 3).map(function(c) { return c.name || c; }).join(', ') || '—';
    case 'overview': return movie.overview ? (movie.overview.length > 120 ? movie.overview.substring(0, 120) + '...' : movie.overview) : '—';
    default: return '—';
  }
}

async function loadImageAsDataUrl(url) {
  return new Promise(function(resolve) {
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function() {
      var canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      try { resolve(canvas.toDataURL('image/jpeg', 0.6)); } catch (e) { resolve(null); }
    };
    img.onerror = function() { resolve(null); };
    img.src = url;
    setTimeout(function() { resolve(null); }, 3000);
  });
}

function generateListPDF(movies, fields, listTitle, fonts) {
  var doc = newDoc(fonts);
  var pageW = doc.internal.pageSize.getWidth();
  
  // Title
  doc.setFontSize(18);
  doc.setFont('noto', 'bold');
  doc.text(listTitle, pageW / 2, 18, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('noto', 'normal');
  doc.setTextColor(120);
  doc.text(subtitle(movies.length), pageW / 2, 25, { align: 'center' });
  doc.setTextColor(0);

  var headers = fields.map(function(f) { return FIELD_OPTIONS.find(function(o) { return o.id === f; })?.label || f; });
  var body = movies.map(function(m, i) {
    return fields.map(function(f) { return getFieldValue(m, f); });
  });

  autoTable(doc, {
    startY: 30,
    head: [headers],
    body: body,
    styles: { font: 'noto', fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [180, 30, 60], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { left: 10, right: 10 },
    didDrawPage: function(data) {
      // Footer
      doc.setFontSize(7);
      doc.setTextColor(150);
      doc.text('Obsidian Cinema', 10, doc.internal.pageSize.getHeight() - 6);
      doc.text(tr('Page {n}', { n: String(doc.internal.getNumberOfPages()) }), pageW - 10, doc.internal.pageSize.getHeight() - 6, { align: 'right' });
    }
  });

  return doc;
}

async function generateGridPDF(movies, fields, listTitle, setProgress, fonts) {
  var doc = newDoc(fonts);
  var pageW = doc.internal.pageSize.getWidth();
  var pageH = doc.internal.pageSize.getHeight();
  var margin = 10;
  var cols = 4;
  var cellW = (pageW - margin * 2) / cols;
  var posterH = cellW * 1.5;
  var cellH = posterH + 22;
  var rows = Math.floor((pageH - 40 - margin) / cellH);
  
  // Title
  doc.setFontSize(18);
  doc.setFont('noto', 'bold');
  doc.text(listTitle, pageW / 2, 18, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('noto', 'normal');
  doc.setTextColor(120);
  doc.text(subtitle(movies.length), pageW / 2, 25, { align: 'center' });
  doc.setTextColor(0);

  var startY = 32;
  var x, y, col, row;
  
  for (var i = 0; i < movies.length; i++) {
    col = i % cols;
    row = Math.floor((i % (cols * rows)) / cols);
    
    if (i > 0 && i % (cols * rows) === 0) {
      doc.addPage();
      startY = 12;
    }
    
    x = margin + col * cellW;
    y = startY + row * cellH;
    
    // Poster placeholder
    doc.setFillColor(30, 30, 30);
    doc.roundedRect(x + 1, y, cellW - 2, posterH, 2, 2, 'F');
    
    // Try to load poster
    if (movies[i].poster_path) {
      if (setProgress) setProgress(Math.round((i / movies.length) * 100));
      var imgData = await loadImageAsDataUrl(movies[i].poster_path);
      if (imgData) {
        try {
          doc.addImage(imgData, 'JPEG', x + 1, y, cellW - 2, posterH);
        } catch (e) {}
      }
    }
    
    // Title below poster
    doc.setFontSize(7);
    doc.setFont('noto', 'bold');
    doc.setTextColor(0);
    var title = (movies[i].title || movies[i].file_name || tr('Untitled'));
    if (title.length > 25) title = title.substring(0, 24) + '...';
    doc.text(title, x + cellW / 2, y + posterH + 5, { align: 'center', maxWidth: cellW - 2 });
    
    // Year + rating
    doc.setFontSize(6);
    doc.setFont('noto', 'normal');
    doc.setTextColor(100);
    var sub = '';
    if (movies[i].year) sub += movies[i].year;
    if (movies[i].rating || movies[i].tmdb_rating) sub += (sub ? '  |  ' : '') + num1(movies[i].rating || movies[i].tmdb_rating) + '/10';
    if (sub) doc.text(sub, x + cellW / 2, y + posterH + 10, { align: 'center' });
    
    // Footer on each page
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text('Obsidian Cinema', 10, pageH - 6);
    doc.text(tr('Page {n}', { n: String(doc.internal.getNumberOfPages()) }), pageW - 10, pageH - 6, { align: 'right' });
  }
  
  return doc;
}

export default function PdfExportDialog({ movies, listTitle, trigger, autoOpen, onClose }) {
  var [open, setOpen] = useState(autoOpen || false);
  var [fields, setFields] = useState(function() {
    return FIELD_OPTIONS.filter(function(f) { return f.default; }).map(function(f) { return f.id; });
  });
  var [layout, setLayout] = useState('list');
  var [exporting, setExporting] = useState(false);
  var [progress, setProgress] = useState(0);

  function toggleField(id) {
    setFields(function(prev) {
      if (prev.includes(id)) {
        if (id === 'title') return prev; // Title always required
        return prev.filter(function(f) { return f !== id; });
      }
      return prev.concat([id]);
    });
  }

  async function handleExport() {
    if (!movies || movies.length === 0) return;
    setExporting(true);
    setProgress(0);
    
    var title = listTitle || tr('My Movie List');
    var doc;
    
    try {
      if (layout === 'grid') {
        var fonts = await loadFonts(movies);
        doc = await generateGridPDF(movies, fields, title, setProgress, fonts);
      } else {
        doc = generateListPDF(movies, fields, title, await loadFonts(movies));
      }
      
      var fileName = title.replace(/[^\p{L}\p{N} ]/gu, '').trim().replace(/\s+/g, '_').toLowerCase() || 'movies';
      doc.save(fileName + '.pdf');
    } catch (e) {
      console.error('PDF export failed:', e);
    }
    
    setExporting(false);
    setOpen(false);
    if (onClose) onClose();
  }

  return (
    <>
      {trigger && <span onClick={function() { setOpen(true); }}>{trigger}</span>}
      <Dialog open={open} onOpenChange={function(v) { setOpen(v); if (!v && onClose) onClose(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileDown className="w-5 h-5 text-primary" />
              {tr("Export PDF")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Movie count */}
            <p className="text-sm text-muted-foreground">
              {tr('Exporting {n} movies as PDF', { n: movies?.length || 0 })}
            </p>

            {/* Layout choice */}
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">{tr("Layout")}</p>
              <div className="flex gap-2">
                <Button
                  variant={layout === 'list' ? "default" : "outline"}
                  size="sm"
                  onClick={function() { setLayout('list'); }}
                  className="flex-1 text-xs"
                  data-testid="pdf-layout-list"
                >
                  <List className="w-3.5 h-3.5 mr-1.5" />
                  {tr("List")}
                </Button>
                <Button
                  variant={layout === 'grid' ? "default" : "outline"}
                  size="sm"
                  onClick={function() { setLayout('grid'); }}
                  className="flex-1 text-xs"
                  data-testid="pdf-layout-grid"
                >
                  <LayoutGrid className="w-3.5 h-3.5 mr-1.5" />
                  {tr("Grid with Posters")}
                </Button>
              </div>
            </div>

            {/* Field selection (list mode only) */}
            {layout === 'list' && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">{tr("Columns to include")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {FIELD_OPTIONS.map(function(f) {
                    var active = fields.includes(f.id);
                    return (
                      <Badge
                        key={f.id}
                        variant={active ? "default" : "outline"}
                        className={'cursor-pointer text-xs ' + (f.id === 'title' && active ? 'opacity-70 cursor-not-allowed' : '')}
                        onClick={function() { toggleField(f.id); }}
                        data-testid={'pdf-field-' + f.id}
                      >
                        {f.label}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Progress */}
            {exporting && layout === 'grid' && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {tr('Loading posters... {n}%', { n: progress })}
                </div>
                <div className="w-full bg-secondary rounded-full h-1.5 overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: progress + '%' }} />
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={function() { setOpen(false); }} disabled={exporting}>
              {tr("Cancel")}
            </Button>
            <Button size="sm" onClick={handleExport} disabled={exporting || !movies?.length} data-testid="pdf-export-btn">
              {exporting ? (
                <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> {tr("Generating...")}</>
              ) : (
                <><FileDown className="w-3.5 h-3.5 mr-1.5" /> {tr("Export PDF")}</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
