import { t, currentLanguage } from "@/lib/i18n";
import { Film, FolderOpen } from "lucide-react";

export const LibraryHeader = ({ folders, fx, actions, compact }) => (
  <div className={compact ? "order-2 flex items-center gap-2 shrink-0" : "flex flex-wrap items-center justify-between gap-4"} data-testid="library-header">
    <h1 className={compact ? "hidden" : "text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5 min-w-0"}>
      <span className="oc-title-icon relative flex items-center justify-center w-9 h-9 rounded-xl bg-primary/15 text-primary">
        <Film className="w-5 h-5" />
      </span>
      <span className={fx === 'full' ? 'oc-title-shine' : ''}>{t('Local Library')}</span>
      <span className="ml-1 inline-flex items-center gap-1 text-xs font-normal tracking-normal text-muted-foreground self-center" data-testid="header-folder-count">
        <FolderOpen className="w-3.5 h-3.5" />
        {new Intl.PluralRules(currentLanguage).select(folders) === 'one' ? t('{n} folder', { n: folders }) : t('{n} folders', { n: folders })}
      </span>
    </h1>
    <div className="flex items-center gap-2" data-testid="library-header-actions">{actions}</div>
  </div>
);
