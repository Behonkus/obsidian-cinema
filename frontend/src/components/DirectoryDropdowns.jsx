import { ChevronDown, Film, Tv, Leaf, Sparkles, FolderOpen, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { tr } from "@/lib/i18n";

export const DIR_CATEGORIES_KEY = 'obsidian_cinema_dir_categories';

export const DIR_CATEGORIES = [
  { id: 'movies', label: tr("Movies"), all: tr("All Movies"), one: 'Movie', icon: Film, cls: 'border-sky-500/50 text-sky-300 hover:bg-sky-500/15', active: 'bg-sky-500/25 border-sky-400 text-sky-100' },
  { id: 'tv', label: tr("TV Shows"), all: tr("All TV Shows"), one: 'TV Show', icon: Tv, cls: 'border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/15', active: 'bg-emerald-500/25 border-emerald-400 text-emerald-100' },
  { id: 'docs', label: tr("Documentaries"), all: tr("All Documentaries"), one: 'Documentary', icon: Leaf, cls: 'border-amber-500/50 text-amber-300 hover:bg-amber-500/15', active: 'bg-amber-500/25 border-amber-400 text-amber-100' },
  { id: 'anim', label: tr("Animations"), all: tr("All Animations"), one: 'Animation', icon: Sparkles, cls: 'border-fuchsia-500/50 text-fuchsia-300 hover:bg-fuchsia-500/15', active: 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-100' },
];

export function dirCategory(categories, dir) {
  return (categories && categories[dir]) || 'movies';
}

// Type from the deepest typed folder holding the title
export function folderCategory(m, categories, dirs) {
  const d = dirs.filter(x => inDir(m.file_path, x)).sort((a, b) => b.length - a.length)[0];
  return d ? dirCategory(categories, d) : 'movies';
}

// A title's own "Move to" choice wins over its folder's type
export function cardCategory(m, categories, dirs) {
  return m.category_override || folderCategory(m, categories, dirs);
}

// True when a file path is inside a folder (D:\TV must not match D:\TVShows)
export function inDir(filePath, dir) {
  if (!filePath || !dir) return false;
  const d = dir.replace(/[\\/]+$/, '');
  if (!filePath.startsWith(d)) return false;
  const next = filePath.charAt(d.length);
  return next === '' || next === '\\' || next === '/';
}

// A full path with a drive letter (C:\...), a network share (\\server\share) or a Unix root
export const isAbsolutePath = (p) => /^[A-Za-z]:[\\/]/.test(p || '') || /^\\\\[^\\]+\\[^\\]+/.test(p || '') || String(p || '').startsWith('/');

// Swap a file's folder prefix for another, keeping exactly one separator in between
export function movePath(filePath, oldDir, newDir) {
  if (!inDir(filePath, oldDir)) return filePath;
  const rest = filePath.slice(oldDir.replace(/[\\/]+$/, '').length).replace(/^[\\/]+/, '');
  const sep = newDir.includes('/') && !newDir.includes('\\') ? '/' : '\\';
  const base = newDir.replace(/[\\/]+$/, '');
  return rest ? base + sep + rest : base;
}

function dirLabel(dir) {
  return dir.split(/[\\/]/).pop() || dir;
}

function CategoryDropdown({ cat, dirs, counts, catTotal, activeDirectory, activeCategory, onPickDir, onPickCategory }) {
  const Icon = cat.icon;
  const total = catTotal ?? dirs.reduce((t, d) => t + (counts[d] || 0), 0);
  const activeDir = dirs.find(d => d === activeDirectory);
  const isActive = activeCategory === cat.id || !!activeDir;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={'relative h-7 text-xs rounded-full px-3 gap-1.5 bg-transparent transition-colors ' + (isActive ? cat.active : cat.cls)}
          data-testid={`dir-cat-${cat.id}`}
        >
          {isActive && <motion.span layoutId="oc-active-filter" className="absolute inset-0 rounded-full ring-1 ring-current/40 shadow-[0_0_18px_-4px_currentColor]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <Icon className="w-3.5 h-3.5" />
          <span className="max-w-[240px] truncate">{activeDir ? cat.label + ': ' + dirLabel(activeDir) : cat.label}</span>
          <Badge variant="secondary" className="h-4 px-1 text-[10px]">{activeDir ? (counts[activeDir] || 0) : total}</Badge>
          <ChevronDown className="w-3 h-3 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[220px] max-h-80 overflow-y-auto" data-testid={`dir-cat-menu-${cat.id}`}>
        {dirs.length === 0 && !total ? (
          <div className="px-2 py-2 text-xs text-muted-foreground max-w-[240px]">
            {tr('No folders set as {c} yet. Choose a type for each folder with the Manage Folders button.', { c: cat.label })}
          </div>
        ) : (
          <>
            <DropdownMenuItem onClick={() => onPickCategory(cat.id)} data-testid={`dir-cat-all-${cat.id}`}>
              {activeCategory === cat.id ? <Check className="w-3.5 h-3.5 mr-2" /> : <Icon className="w-3.5 h-3.5 mr-2 opacity-60" />}
              <span className="flex-1 font-medium">{cat.all}</span>
              <span className="text-[10px] text-muted-foreground ml-3">{total}</span>
            </DropdownMenuItem>
            {dirs.length > 0 && <DropdownMenuSeparator />}
            {dirs.map(d => (
              <DropdownMenuItem key={d} onClick={() => onPickDir(d)} title={d} data-testid={`dir-cat-item-${cat.id}-${dirLabel(d)}`}>
                {activeDirectory === d ? <Check className="w-3.5 h-3.5 mr-2" /> : <FolderOpen className="w-3.5 h-3.5 mr-2 opacity-60" />}
                <span className="flex-1 truncate">{dirLabel(d)}</span>
                <span className="text-[10px] text-muted-foreground ml-3">{counts[d] || 0}</span>
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// "All" button + one colored dropdown per folder type + manage gear
export function DirectoryDropdowns({ directories, categories, counts, catCounts, totalCount, activeDirectory, activeCategory, onPickDir, onPickCategory, onClearAll }) {
  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="directory-filter">
            <Button
        variant={!activeDirectory && !activeCategory ? "default" : "outline"}
        size="sm"
        className="relative h-7 text-xs rounded-full px-3"
        onClick={onClearAll}
        data-testid="dir-filter-all"
      >
        {!activeDirectory && !activeCategory && <motion.span layoutId="oc-active-filter" className="absolute inset-0 rounded-full shadow-[0_0_18px_-4px_hsl(var(--primary))]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
        {tr("All")}
        <Badge variant="secondary" className="h-4 px-1 text-[10px] ml-1">{totalCount}</Badge>
      </Button>
      {DIR_CATEGORIES.map(cat => ({ cat, dirs: directories.filter(d => dirCategory(categories, d) === cat.id) }))
        .filter(({ cat, dirs }) => dirs.length > 0 || (catCounts && catCounts[cat.id]) || activeCategory === cat.id)
        .map(({ cat, dirs }) => (
        <CategoryDropdown
          key={cat.id}
          cat={cat}
          dirs={dirs}
          counts={counts}
          catTotal={catCounts ? (catCounts[cat.id] || 0) : undefined}
          activeDirectory={activeDirectory}
          activeCategory={activeCategory}
          onPickDir={onPickDir}
          onPickCategory={onPickCategory}
        />
      ))}
    </div>
  );
}
