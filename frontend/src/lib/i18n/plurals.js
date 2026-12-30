// Plural forms per language, picked by Intl.PluralRules from the {n} count
const plurals = {
 "en": {
  "\"{title}\" now has {n} parts": {
   "one": "\"{title}\" now has {n} part",
   "other": "\"{title}\" now has {n} parts"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "All {n} movie with TMDB data has cast info.",
   "other": "All {n} movies with TMDB data have cast info."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "All {n} movie with TMDB data has genre info.",
   "other": "All {n} movies with TMDB data have genre info."
  },
  "Appears in {n} films in your library": {
   "one": "Appears in {n} film in your library",
   "other": "Appears in {n} films in your library"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Auto-matching {n} new title with TMDB…",
   "other": "Auto-matching {n} new titles with TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Cast fetched for {n} movie",
   "other": "Cast fetched for {n} movies"
  },
  "Clear All Posters ({n})": {
   "one": "Clear All Poster ({n})",
   "other": "Clear All Posters ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Directed {n} film in your library",
   "other": "Directed {n} films in your library"
  },
  "Exporting {n} movies as PDF": {
   "one": "Exporting {n} movie as PDF",
   "other": "Exporting {n} movies as PDF"
  },
  "Folders skipped: {n}": {
   "one": "Folder skipped: {n}",
   "other": "Folders skipped: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "Found {n} video file in {s}s!",
   "other": "Found {n} video files in {s}s!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Full effects, lighter above {n} title",
   "other": "Full effects, lighter above {n} titles"
  },
  "Genres fetched for {n} movies": {
   "one": "Genre fetched for {n} movie",
   "other": "Genres fetched for {n} movies"
  },
  "Longest ({n} chars)": {
   "one": "Longest ({n} char)",
   "other": "Longest ({n} chars)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "Merged {n} multi-part title into single card",
   "other": "Merged {n} multi-part titles into single cards"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Mix in a \"Coming Soon\" card for the {n} title added this week, after every three posters",
   "other": "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters"
  },
  "Moved {n} titles to {label}": {
   "one": "Moved {n} title to {label}",
   "other": "Moved {n} titles to {label}"
  },
  "Only {n} movies": {
   "one": "Only {n} movie",
   "other": "Only {n} movies"
  },
  "Remove {n} entries": {
   "one": "Remove {n} entry",
   "other": "Remove {n} entries"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Removed {n} broken entry. You can bring it back from Recently Deleted for 30 days.",
   "other": "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Removed {n} card. You can bring it back from Recently Deleted for 30 days.",
   "other": "Removed {n} cards. You can bring them back from Recently Deleted for 30 days."
  },
  "Removed {n} titles from your library": {
   "one": "Removed {n} title from your library",
   "other": "Removed {n} titles from your library"
  },
  "Renamed files: {n}": {
   "one": "Renamed file: {n}",
   "other": "Renamed files: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Shortest ({n} char)",
   "other": "Shortest ({n} chars)"
  },
  "Show all {n} movies": {
   "one": "Show all {n} movie",
   "other": "Show all {n} movies"
  },
  "Split into {n} separate cards": {
   "one": "Split into {n} separate card",
   "other": "Split into {n} separate cards"
  },
  "Start · {n} posters": {
   "one": "Start · {n} poster",
   "other": "Start · {n} posters"
  },
  "Together in {n} films in your library": {
   "one": "Together in {n} film in your library",
   "other": "Together in {n} films in your library"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} card is on a drive that isn't connected right now.",
   "other": "{n} cards are on drives that aren't connected right now."
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} card will be moved to Recently Deleted, where you can bring it back for 30 days. No files on your drives are touched.",
   "other": "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} card points at a file that no longer exists",
   "other": "{n} cards point at files that no longer exist"
  },
  "{n} cards with missing files": {
   "one": "{n} card with missing file",
   "other": "{n} cards with missing files"
  },
  "{n} chars": {
   "one": "{n} char",
   "other": "{n} chars"
  },
  "{n} collections": {
   "one": "{n} collection",
   "other": "{n} collections"
  },
  "{n} days": {
   "one": "{n} day",
   "other": "{n} days"
  },
  "{n} drives offline": {
   "one": "{n} drive offline",
   "other": "{n} drives offline"
  },
  "{n} duplicate groups found": {
   "one": "{n} duplicate group found",
   "other": "{n} duplicate groups found"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} entry points at a file that no longer exists (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.",
   "other": "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched."
  },
  "{n} episodes": {
   "one": "{n} episode",
   "other": "{n} episodes"
  },
  "{n} file names have": {
   "one": "{n} file name has",
   "other": "{n} file names have"
  },
  "{n} files": {
   "one": "{n} file",
   "other": "{n} files"
  },
  "{n} files are": {
   "one": "{n} file is",
   "other": "{n} files are"
  },
  "{n} films": {
   "one": "{n} film",
   "other": "{n} films"
  },
  "{n} folder": {
   "one": "{n} folder",
   "other": "{n} folders"
  },
  "{n} folders": {
   "one": "{n} folder",
   "other": "{n} folders"
  },
  "{n} folders ticked": {
   "one": "{n} folder ticked",
   "other": "{n} folders ticked"
  },
  "{n} genres": {
   "one": "{n} genre",
   "other": "{n} genres"
  },
  "{n} hours": {
   "one": "{n} hour",
   "other": "{n} hours"
  },
  "{n} months": {
   "one": "{n} month",
   "other": "{n} months"
  },
  "{n} movies": {
   "one": "{n} movie",
   "other": "{n} movies"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} movie at ~88 min avg",
   "other": "{n} movies at ~88 min avg"
  },
  "{n} movies organized": {
   "one": "{n} movie organized",
   "other": "{n} movies organized"
  },
  "{n} movies remaining": {
   "one": "{n} movie remaining",
   "other": "{n} movies remaining"
  },
  "{n} posters cached locally": {
   "one": "{n} poster cached locally",
   "other": "{n} posters cached locally"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} poster cached. Clearing removes URLs only — movies and metadata remain.",
   "other": "{n} posters cached. Clearing removes URLs only — movies and metadata remain."
  },
  "{n} titles": {
   "one": "{n} title",
   "other": "{n} titles"
  },
  "{n} titles · real runtimes": {
   "one": "{n} title · real runtime",
   "other": "{n} titles · real runtimes"
  },
  "{n} weeks": {
   "one": "{n} week",
   "other": "{n} weeks"
  },
  "~{n} years old": {
   "one": "~{n} year old",
   "other": "~{n} years old"
  },
  "{n} actors": {
   "one": "{n} actor",
   "other": "{n} actors"
  },
  "in {n} movies": {
   "one": "across {n} movie",
   "other": "across {n} movies"
  },
  "{n} cards waiting": {
   "one": "{n} card waiting",
   "other": "{n} cards waiting"
  },
  "{n} drives": {
   "one": "{n} drive",
   "other": "{n} drives"
  }
 },
 "de": {
  "\"{title}\" now has {n} parts": {
   "one": "\"{title}\" hat jetzt {n} Teil",
   "other": "\"{title}\" hat jetzt {n} Teile"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "Alle {n} Film mit TMDB-Daten hat Besetzungsinfos.",
   "other": "Alle {n} Filme mit TMDB-Daten haben Besetzungsinfos."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "Alle {n} Film mit TMDB-Daten hat Genre-Infos.",
   "other": "Alle {n} Filme mit TMDB-Daten haben Genre-Infos."
  },
  "Appears in {n} films in your library": {
   "one": "Erscheint in {n} Film in deiner Bibliothek",
   "other": "Erscheint in {n} Filmen in deiner Bibliothek"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Automatisches Abgleichen von {n} neuem Titel mit TMDB…",
   "other": "Automatisches Abgleichen von {n} neuen Titeln mit TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Besetzung für {n} Film abgerufen",
   "other": "Besetzung für {n} Filme abgerufen"
  },
  "Directed {n} films in your library": {
   "one": "Regie bei {n} Film in deiner Bibliothek",
   "other": "Regie bei {n} Filmen in deiner Bibliothek"
  },
  "Exporting {n} movies as PDF": {
   "one": "{n} Film als PDF exportieren",
   "other": "{n} Filme als PDF exportieren"
  },
  "Folders skipped: {n}": {
   "one": "Übersprungener Ordner: {n}",
   "other": "Übersprungene Ordner: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "{n} Videodatei in {s}s gefunden!",
   "other": "{n} Videodateien in {s}s gefunden!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Volle Effekte, leichter über {n} Titel",
   "other": "Volle Effekte, leichter über {n} Titeln"
  },
  "Genres fetched for {n} movies": {
   "one": "Genres für {n} Film abgerufen",
   "other": "Genres für {n} Filme abgerufen"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "{n} Mehrteiler zu einzelner Karte vereint",
   "other": "{n} Mehrteiler zu einzelnen Karten vereint"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Füge nach je drei Postern eine \"Demnächst\"-Karte für den {n} Titel dieser Woche hinzu",
   "other": "Füge nach je drei Postern eine \"Demnächst\"-Karte für die {n} Titel dieser Woche hinzu"
  },
  "Only {n} movies": {
   "one": "Nur {n} Film",
   "other": "Nur {n} Filme"
  },
  "Remove {n} entries": {
   "one": "{n} Eintrag entfernen",
   "other": "{n} Einträge entfernen"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} fehlerhafter Eintrag wurde entfernt. Du kannst ihn innerhalb von 30 Tagen aus \"Kürzlich gelöscht\" wiederherstellen.",
   "other": "{n} fehlerhafte Einträge wurden entfernt. Du kannst sie innerhalb von 30 Tagen aus \"Kürzlich gelöscht\" wiederherstellen."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} Karte entfernt. Du kannst sie 30 Tage lang aus Zuletzt gelöscht wiederherstellen.",
   "other": "{n} Karten entfernt. Du kannst sie 30 Tage lang aus Zuletzt gelöscht wiederherstellen."
  },
  "Renamed files: {n}": {
   "one": "Umbenannte Datei: {n}",
   "other": "Umbenannte Dateien: {n}"
  },
  "Show all {n} movies": {
   "one": "Alle {n} Film anzeigen",
   "other": "Alle {n} Filme anzeigen"
  },
  "Split into {n} separate cards": {
   "one": "In {n} einzelne Karte aufgeteilt",
   "other": "In {n} einzelne Karten aufgeteilt"
  },
  "Together in {n} films in your library": {
   "one": "Gemeinsam in {n} Film in deiner Bibliothek",
   "other": "Gemeinsam in {n} Filmen in deiner Bibliothek"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} Karte befindet sich auf momentan nicht verbundenem Laufwerk.",
   "other": "{n} Karten befinden sich auf momentan nicht verbundenen Laufwerken."
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} Karte wird in Zuletzt gelöscht verschoben, wo du sie 30 Tage lang wiederherstellen kannst. Es werden keine Dateien auf deinen Laufwerken gelöscht.",
   "other": "{n} Karten werden in Zuletzt gelöscht verschoben, wo du sie 30 Tage lang wiederherstellen kannst. Es werden keine Dateien auf deinen Laufwerken gelöscht."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} Karte verweist auf eine Datei, die nicht mehr existiert",
   "other": "{n} Karten verweisen auf Dateien, die nicht mehr existieren"
  },
  "{n} cards with missing files": {
   "one": "{n} Karte mit fehlender Datei",
   "other": "{n} Karten mit fehlenden Dateien"
  },
  "{n} collections": {
   "one": "{n} Sammlung",
   "other": "{n} Sammlungen"
  },
  "{n} days": {
   "one": "{n} Tag",
   "other": "{n} Tage"
  },
  "{n} drives offline": {
   "one": "{n} Laufwerk offline",
   "other": "{n} Laufwerke offline"
  },
  "{n} duplicate groups found": {
   "one": "{n} Duplikatgruppe gefunden",
   "other": "{n} Duplikatgruppen gefunden"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} Eintrag verweist auf Dateien, die nicht mehr existieren (z. B. ein Pfad ohne Laufwerksbuchstaben). Für jeden Fall zeigt eine andere Karte zum selben Film auf die echte Datei und bleibt erhalten. Dateien auf deinen Laufwerken werden nicht verändert.",
   "other": "{n} Einträge verweisen auf Dateien, die nicht mehr existieren (z. B. ein Pfad ohne Laufwerksbuchstaben). Für jeden Fall zeigt eine andere Karte zum selben Film auf die echte Datei und bleibt erhalten. Dateien auf deinen Laufwerken werden nicht verändert."
  },
  "{n} episodes": {
   "one": "{n} Episode",
   "other": "{n} Episoden"
  },
  "{n} file names have": {
   "one": "{n} Dateiname hat",
   "other": "{n} Dateinamen haben"
  },
  "{n} files": {
   "one": "{n} Datei",
   "other": "{n} Dateien"
  },
  "{n} files are": {
   "one": "{n} Datei ist",
   "other": "{n} Dateien sind"
  },
  "{n} films": {
   "one": "{n} Film",
   "other": "{n} Filme"
  },
  "{n} genres": {
   "one": "{n} Genre",
   "other": "{n} Genres"
  },
  "{n} hours": {
   "one": "{n} Stunde",
   "other": "{n} Stunden"
  },
  "{n} months": {
   "one": "{n} Monat",
   "other": "{n} Monate"
  },
  "{n} movies": {
   "one": "{n} Film",
   "other": "{n} Filme"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} Film je ca. 88 Min. Schnitt",
   "other": "{n} Filme je ca. 88 Min. Schnitt"
  },
  "{n} movies organized": {
   "one": "{n} Film organisiert",
   "other": "{n} Filme organisiert"
  },
  "{n} movies remaining": {
   "one": "noch {n} Film frei",
   "other": "noch {n} Filme frei"
  },
  "{n} titles · real runtimes": {
   "one": "{n} Titel · echte Laufzeit",
   "other": "{n} Titel · echte Laufzeiten"
  },
  "{n} weeks": {
   "one": "{n} Woche",
   "other": "{n} Wochen"
  },
  "~{n} years old": {
   "one": "ca. {n} Jahr alt",
   "other": "ca. {n} Jahre alt"
  },
  "{n} actors": {
   "one": "{n} Schauspieler",
   "other": "{n} Schauspieler"
  },
  "in {n} movies": {
   "one": "in {n} Film",
   "other": "in {n} Filmen"
  },
  "{n} cards waiting": {
   "one": "{n} Karte wartet",
   "other": "{n} Karten warten"
  },
  "{n} drives": {
   "one": "{n} Laufwerk",
   "other": "{n} Laufwerke"
  }
 },
 "es": {
  "\"{title}\" now has {n} parts": {
   "one": "\"{title}\" ahora tiene {n} parte",
   "other": "\"{title}\" ahora tiene {n} partes"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "La {n} película con datos de TMDB tiene información del reparto.",
   "other": "Todas las {n} películas con datos de TMDB tienen información del reparto."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "La {n} película con datos de TMDB tiene información de género.",
   "other": "Todas las {n} películas con datos de TMDB tienen información de género."
  },
  "Appears in {n} films in your library": {
   "one": "Aparece en {n} película de tu biblioteca",
   "other": "Aparece en {n} películas de tu biblioteca"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Coincidiendo automáticamente {n} título nuevo con TMDB…",
   "other": "Coincidiendo automáticamente {n} títulos nuevos con TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Reparto obtenido para {n} película",
   "other": "Reparto obtenido para {n} películas"
  },
  "Clear All Posters ({n})": {
   "one": "Borrar todo el cartel ({n})",
   "other": "Borrar todos los carteles ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Dirigió {n} película de tu biblioteca",
   "other": "Dirigió {n} películas de tu biblioteca"
  },
  "Exporting {n} movies as PDF": {
   "one": "Exportando {n} película como PDF",
   "other": "Exportando {n} películas como PDF"
  },
  "Folders skipped: {n}": {
   "one": "Carpeta omitida: {n}",
   "other": "Carpetas omitidas: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "¡Encontrado {n} vídeo en {s}s!",
   "other": "¡Encontrados {n} vídeos en {s}s!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Efectos completos, más ligeros a partir de {n} título",
   "other": "Efectos completos, más ligeros a partir de {n} títulos"
  },
  "Genres fetched for {n} movies": {
   "one": "Géneros obtenidos para {n} película",
   "other": "Géneros obtenidos para {n} películas"
  },
  "Longest ({n} chars)": {
   "one": "Más largo ({n} carácter)",
   "other": "Más largo ({n} caracteres)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "{n} título múltiple fusionado en una sola carta",
   "other": "{n} títulos múltiples fusionados en una sola carta"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Añadir una carta de \"Próximamente\" por cada {n} título añadido esta semana, tras cada tres carteles",
   "other": "Añadir una carta de \"Próximamente\" por cada {n} títulos añadidos esta semana, tras cada tres carteles"
  },
  "Moved {n} titles to {label}": {
   "one": "{n} título movido a {label}",
   "other": "{n} títulos movidos a {label}"
  },
  "Only {n} movies": {
   "one": "Solo {n} película",
   "other": "Solo {n} películas"
  },
  "Remove all {n}": {
   "one": "Eliminar la {n}",
   "other": "Eliminar los {n}"
  },
  "Remove {n} entries": {
   "one": "Eliminar {n} entrada",
   "other": "Eliminar {n} entradas"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Se ha eliminado {n} entrada dañada. Puedes recuperarla desde Eliminados recientemente durante 30 días.",
   "other": "Se han eliminado {n} entradas dañadas. Puedes recuperarlas desde Eliminados recientemente durante 30 días."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Se ha eliminado {n} tarjeta. Puedes recuperarla desde Eliminados recientemente durante 30 días.",
   "other": "Se han eliminado {n} tarjetas. Puedes recuperarlas desde Eliminados recientemente durante 30 días."
  },
  "Removed {n} titles from your library": {
   "one": "{n} título eliminado de tu biblioteca",
   "other": "{n} títulos eliminados de tu biblioteca"
  },
  "Renamed files: {n}": {
   "one": "Archivo renombrado: {n}",
   "other": "Archivos renombrados: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Más corto ({n} carácter)",
   "other": "Más corto ({n} caracteres)"
  },
  "Show all {n} movies": {
   "one": "Ver la {n} película",
   "other": "Ver las {n} películas"
  },
  "Split into {n} separate cards": {
   "one": "Separar en {n} tarjeta",
   "other": "Separar en {n} tarjetas"
  },
  "Start · {n} posters": {
   "one": "Comenzar · {n} cartel",
   "other": "Comenzar · {n} carteles"
  },
  "Together in {n} films in your library": {
   "one": "Juntos en {n} película de tu biblioteca",
   "other": "Juntos en {n} películas de tu biblioteca"
  },
  "from {n} rated": {
   "one": "de {n} valorada",
   "other": "de {n} valoradas"
  },
  "{n} added": {
   "one": "{n} añadido",
   "other": "{n} añadidos"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} tarjeta está en unidades que no están conectadas ahora.",
   "other": "{n} tarjetas están en unidades que no están conectadas ahora."
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} tarjeta se moverá a Eliminados recientemente, donde puedes recuperarla durante 30 días. No se borrarán archivos de tus unidades.",
   "other": "{n} tarjetas se moverán a Eliminados recientemente, donde puedes recuperarlas durante 30 días. No se borrarán archivos de tus unidades."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} tarjeta apunta a un archivo que ya no existe",
   "many": "{n} tarjetas apuntan a archivos que ya no existen",
   "other": "{n} tarjetas apuntan a archivos que ya no existen"
  },
  "{n} cards with missing files": {
   "one": "{n} tarjeta con archivo perdido",
   "other": "{n} tarjetas con archivos perdidos"
  },
  "{n} chars": {
   "one": "{n} carácter",
   "other": "{n} caracteres"
  },
  "{n} collections": {
   "one": "{n} colección",
   "other": "{n} colecciones"
  },
  "{n} days": {
   "one": "{n} día",
   "other": "{n} días"
  },
  "{n} drives offline": {
   "one": "{n} unidad desconectada",
   "other": "{n} unidades desconectadas"
  },
  "{n} duplicate groups found": {
   "one": "Se ha encontrado {n} grupo duplicado",
   "other": "Se han encontrado {n} grupos duplicados"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} entrada apunta a un archivo que ya no existe (por ejemplo, una ruta sin letra de unidad). En cada caso, otra ficha para la misma película apunta al archivo real y se conserva. No se modifica ningún archivo en tus unidades.",
   "other": "{n} entradas apuntan a archivos que ya no existen (por ejemplo, una ruta sin letra de unidad). En cada caso, otra ficha para la misma película apunta al archivo real y se conserva. No se modifica ningún archivo en tus unidades."
  },
  "{n} episodes": {
   "one": "{n} episodio",
   "other": "{n} episodios"
  },
  "{n} file names have": {
   "one": "{n} nombre de archivo tiene",
   "other": "{n} nombres de archivo tienen"
  },
  "{n} files": {
   "one": "{n} archivo",
   "other": "{n} archivos"
  },
  "{n} files are": {
   "one": "{n} archivo es",
   "other": "{n} archivos son"
  },
  "{n} films": {
   "one": "{n} película",
   "other": "{n} películas"
  },
  "{n} folder": {
   "one": "{n} carpeta",
   "other": "{n} carpetas"
  },
  "{n} folders": {
   "one": "{n} carpeta",
   "other": "{n} carpetas"
  },
  "{n} folders ticked": {
   "one": "{n} carpeta marcada",
   "other": "{n} carpetas marcadas"
  },
  "{n} genres": {
   "one": "{n} género",
   "other": "{n} géneros"
  },
  "{n} hours": {
   "one": "{n} hora",
   "other": "{n} horas"
  },
  "{n} months": {
   "one": "{n} mes",
   "other": "{n} meses"
  },
  "{n} movies": {
   "one": "{n} película",
   "other": "{n} películas"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} película de ~88 min de media",
   "other": "{n} películas de ~88 min de media"
  },
  "{n} movies organized": {
   "one": "{n} película organizada",
   "other": "{n} películas organizadas"
  },
  "{n} movies remaining": {
   "one": "queda {n} película",
   "other": "quedan {n} películas"
  },
  "{n} posters cached locally": {
   "one": "{n} cartel guardado localmente",
   "other": "{n} carteles guardados localmente"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} cartel en caché. Al borrar solo se elimina la URL — las películas y metadatos siguen.",
   "other": "{n} carteles en caché. Al borrar solo se eliminan las URLs — las películas y metadatos siguen."
  },
  "{n} removed": {
   "one": "{n} eliminado",
   "other": "{n} eliminados"
  },
  "{n} titles": {
   "one": "{n} título",
   "other": "{n} títulos"
  },
  "{n} titles · real runtimes": {
   "one": "{n} título · duración real",
   "other": "{n} títulos · duración real"
  },
  "{n} weeks": {
   "one": "{n} semana",
   "other": "{n} semanas"
  },
  "~{n} years old": {
   "one": "~{n} año",
   "other": "~{n} años"
  },
  "{n} actors": {
   "one": "{n} actor",
   "many": "{n} de actores",
   "other": "{n} actores"
  },
  "in {n} movies": {
   "one": "en {n} película",
   "many": "en {n} de películas",
   "other": "en {n} películas"
  },
  "{n} cards waiting": {
   "one": "{n} tarjeta pendiente",
   "many": "{n} de tarjetas pendientes",
   "other": "{n} tarjetas pendientes"
  },
  "{n} drives": {
   "one": "{n} unidad",
   "many": "{n} de unidades",
   "other": "{n} unidades"
  }
 },
 "fr": {
  "\"{title}\" now has {n} parts": {
   "one": "\"{title}\" a maintenant {n} partie",
   "other": "\"{title}\" a maintenant {n} parties"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "Le {n} film avec données TMDB a les infos du casting.",
   "other": "Tous les {n} films avec données TMDB ont les infos du casting."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "Le {n} film avec données TMDB a les infos de genre.",
   "other": "Tous les {n} films avec données TMDB ont les infos de genre."
  },
  "Appears in {n} films in your library": {
   "one": "Apparaît dans {n} film de ta bibliothèque",
   "other": "Apparaît dans {n} films de ta bibliothèque"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Identification automatique de {n} nouveau titre sur TMDB…",
   "other": "Identification automatique de {n} nouveaux titres sur TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Casting récupéré pour {n} film",
   "other": "Casting récupéré pour {n} films"
  },
  "Clear All Posters ({n})": {
   "one": "Tout effacer ({n} affiche)",
   "other": "Tout effacer ({n} affiches)"
  },
  "Directed {n} films in your library": {
   "one": "A réalisé {n} film de ta bibliothèque",
   "other": "A réalisé {n} films de ta bibliothèque"
  },
  "Exporting {n} movies as PDF": {
   "one": "Exportation de {n} film en PDF",
   "other": "Exportation de {n} films en PDF"
  },
  "Folders skipped: {n}": {
   "one": "Dossier ignoré : {n}",
   "other": "Dossiers ignorés : {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "{n} fichier vidéo trouvé en {s}s !",
   "other": "{n} fichiers vidéo trouvés en {s}s !"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Effets complets, allégés au-delà de {n} titre",
   "other": "Effets complets, allégés au-delà de {n} titres"
  },
  "Genres fetched for {n} movies": {
   "one": "Genre récupéré pour {n} film",
   "other": "Genres récupérés pour {n} films"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "{n} titre en plusieurs parties fusionné en une seule carte",
   "other": "{n} titres en plusieurs parties fusionnés en une seule carte"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Ajoute une carte « Bientôt » pour le {n} titre ajouté cette semaine, après chaque trois affiches",
   "other": "Ajoute une carte « Bientôt » pour les {n} titres ajoutés cette semaine, après chaque trois affiches"
  },
  "Moved {n} titles to {label}": {
   "one": "{n} titre déplacé vers {label}",
   "other": "{n} titres déplacés vers {label}"
  },
  "Only {n} movies": {
   "one": "Seulement {n} film",
   "other": "Seulement {n} films"
  },
  "Remove {n} entries": {
   "one": "Supprimer {n} fiche",
   "other": "Supprimer {n} fiches"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} fiche endommagée supprimée. Tu peux la restaurer depuis Supprimés récemment pendant 30 jours.",
   "other": "{n} fiches endommagées supprimées. Tu peux les restaurer depuis Supprimés récemment pendant 30 jours."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} fiche supprimée. Tu peux la récupérer dans Supprimés récemment pendant 30 jours.",
   "other": "{n} fiches supprimées. Tu peux les récupérer dans Supprimés récemment pendant 30 jours."
  },
  "Removed {n} titles from your library": {
   "one": "{n} titre supprimé de ta bibliothèque",
   "other": "{n} titres supprimés de ta bibliothèque"
  },
  "Renamed files: {n}": {
   "one": "Fichier renommé : {n}",
   "other": "Fichiers renommés : {n}"
  },
  "Show all {n} movies": {
   "one": "Afficher le {n} film",
   "other": "Afficher les {n} films"
  },
  "Split into {n} separate cards": {
   "one": "Diviser en {n} fiche séparée",
   "other": "Diviser en {n} fiches séparées"
  },
  "Start · {n} posters": {
   "one": "Démarrer · {n} affiche",
   "other": "Démarrer · {n} affiches"
  },
  "Together in {n} films in your library": {
   "one": "Ensemble dans {n} film de ta bibliothèque",
   "other": "Ensemble dans {n} films de ta bibliothèque"
  },
  "from {n} rated": {
   "one": "parmi {n} noté",
   "other": "parmi {n} notés"
  },
  "{n} added": {
   "one": "{n} ajouté",
   "other": "{n} ajoutés"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} fiche est sur un disque non connecté pour le moment.",
   "other": "{n} fiches sont sur des disques non connectés pour le moment."
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} fiche sera déplacée vers Supprimés récemment ; tu pourras la récupérer pendant 30 jours. Aucun fichier sur tes disques ne sera supprimé.",
   "other": "{n} fiches seront déplacées vers Supprimés récemment ; tu pourras les récupérer pendant 30 jours. Aucun fichier sur tes disques ne sera supprimé."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} fiche pointe vers un fichier qui n'existe plus",
   "many": "{n} fiches pointent vers des fichiers qui n'existent plus",
   "other": "{n} fiches pointent vers des fichiers qui n'existent plus"
  },
  "{n} cards with missing files": {
   "one": "{n} fiche avec fichier manquant",
   "other": "{n} fiches avec fichiers manquants"
  },
  "{n} chars": {
   "one": "{n} caractère",
   "other": "{n} caractères"
  },
  "{n} collections": {
   "one": "{n} collection",
   "other": "{n} collections"
  },
  "{n} days": {
   "one": "{n} jour",
   "other": "{n} jours"
  },
  "{n} drives offline": {
   "one": "{n} disque hors ligne",
   "other": "{n} disques hors ligne"
  },
  "{n} duplicate groups found": {
   "one": "{n} groupe de doublons trouvé",
   "other": "{n} groupes de doublons trouvés"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} fiche pointe vers un fichier qui n’existe plus (par exemple un chemin sans lettre de lecteur). Pour chaque cas, une autre fiche du même film pointe vers le vrai fichier et est gardée. Aucun fichier sur tes disques n’est modifié.",
   "other": "{n} fiches pointent vers des fichiers qui n’existent plus (par exemple un chemin sans lettre de lecteur). Pour chaque cas, une autre fiche du même film pointe vers le vrai fichier et est gardée. Aucun fichier sur tes disques n’est modifié."
  },
  "{n} episodes": {
   "one": "{n} épisode",
   "other": "{n} épisodes"
  },
  "{n} file names have": {
   "one": "{n} nom de fichier a",
   "other": "{n} noms de fichiers ont"
  },
  "{n} files": {
   "one": "{n} fichier",
   "other": "{n} fichiers"
  },
  "{n} files are": {
   "one": "{n} fichier est",
   "other": "{n} fichiers sont"
  },
  "{n} films": {
   "one": "{n} film",
   "other": "{n} films"
  },
  "{n} folder": {
   "one": "{n} dossier",
   "other": "{n} dossiers"
  },
  "{n} folders": {
   "one": "{n} dossier",
   "other": "{n} dossiers"
  },
  "{n} folders ticked": {
   "one": "{n} dossier coché",
   "other": "{n} dossiers cochés"
  },
  "{n} genres": {
   "one": "{n} genre",
   "other": "{n} genres"
  },
  "{n} hours": {
   "one": "{n} heure",
   "other": "{n} heures"
  },
  "{n} movies": {
   "one": "{n} film",
   "other": "{n} films"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} film · ~88 min de moyenne",
   "other": "{n} films · ~88 min de moyenne"
  },
  "{n} movies organized": {
   "one": "{n} film organisé",
   "other": "{n} films organisés"
  },
  "{n} movies remaining": {
   "one": "encore {n} film",
   "other": "encore {n} films"
  },
  "{n} posters cached locally": {
   "one": "{n} affiche en cache local",
   "other": "{n} affiches en cache local"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} affiche en cache. Vider supprime juste les URL — films et infos restent.",
   "other": "{n} affiches en cache. Vider supprime juste les URL — films et infos restent."
  },
  "{n} removed": {
   "one": "{n} supprimé",
   "other": "{n} supprimés"
  },
  "{n} titles": {
   "one": "{n} titre",
   "other": "{n} titres"
  },
  "{n} titles · real runtimes": {
   "one": "{n} titre · durée réelle",
   "other": "{n} titres · durées réelles"
  },
  "{n} weeks": {
   "one": "{n} semaine",
   "other": "{n} semaines"
  },
  "~{n} years old": {
   "one": "~{n} an",
   "other": "~{n} ans"
  },
  "{n} actors": {
   "one": "{n} acteur",
   "many": "{n} d'acteurs",
   "other": "{n} acteurs"
  },
  "in {n} movies": {
   "one": "dans {n} film",
   "many": "dans {n} de films",
   "other": "dans {n} films"
  },
  "{n} cards waiting": {
   "one": "{n} carte en attente",
   "many": "{n} de cartes en attente",
   "other": "{n} cartes en attente"
  },
  "{n} drives": {
   "one": "{n} disque",
   "many": "{n} de disques",
   "other": "{n} disques"
  }
 },
 "uk": {
  "\"{title}\" now has {n} parts": {
   "one": "«{title}» тепер має {n} частину",
   "few": "«{title}» тепер має {n} частини",
   "many": "«{title}» тепер має {n} частин",
   "other": "«{title}» тепер має {n} частини"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "У всьому {n} фільмі з даними TMDB є інформація про акторів.",
   "few": "У всіх {n} фільмах з даними TMDB є інформація про акторів.",
   "many": "У всіх {n} фільмах з даними TMDB є інформація про акторів.",
   "other": "У всіх {n} фільмах з даними TMDB є інформація про акторів."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "У всьому {n} фільмі з даними TMDB є інформація про жанри.",
   "few": "У всіх {n} фільмах з даними TMDB є інформація про жанри.",
   "many": "У всіх {n} фільмах з даними TMDB є інформація про жанри.",
   "other": "У всіх {n} фільмах з даними TMDB є інформація про жанри."
  },
  "Appears in {n} films in your library": {
   "one": "Зустрічається у {n} фільмі у твоїй бібліотеці",
   "few": "Зустрічається у {n} фільмах у твоїй бібліотеці",
   "many": "Зустрічається у {n} фільмах у твоїй бібліотеці",
   "other": "Зустрічається у {n} фільмах у твоїй бібліотеці"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Автоматичне розпізнавання {n} нової назви через TMDB…",
   "few": "Автоматичне розпізнавання {n} нових назв через TMDB…",
   "many": "Автоматичне розпізнавання {n} нових назв через TMDB…",
   "other": "Автоматичне розпізнавання {n} нових назв через TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Акторський склад отримано для {n} фільму",
   "few": "Акторський склад отримано для {n} фільмів",
   "many": "Акторський склад отримано для {n} фільмів",
   "other": "Акторський склад отримано для {n} фільмів"
  },
  "Directed {n} films in your library": {
   "one": "Зняв(ла) {n} фільм у твоїй бібліотеці",
   "few": "Зняв(ла) {n} фільми у твоїй бібліотеці",
   "many": "Зняв(ла) {n} фільмів у твоїй бібліотеці",
   "other": "Зняв(ла) {n} фільма у твоїй бібліотеці"
  },
  "Exporting {n} movies as PDF": {
   "one": "Експорт {n} фільму у PDF",
   "few": "Експорт {n} фільмів у PDF",
   "many": "Експорт {n} фільмів у PDF",
   "other": "Експорт {n} фільму у PDF"
  },
  "Folders skipped: {n}": {
   "one": "Пропущено папку: {n}",
   "few": "Пропущено папки: {n}",
   "many": "Пропущено папок: {n}",
   "other": "Пропущено папки: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "Знайдено {n} відеофайл за {s} с!",
   "few": "Знайдено {n} відеофайли за {s} с!",
   "many": "Знайдено {n} відеофайлів за {s} с!",
   "other": "Знайдено {n} відеофайла за {s} с!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Усі ефекти, легкі при понад {n} назві",
   "few": "Усі ефекти, легкі при понад {n} назвах",
   "many": "Усі ефекти, легкі при понад {n} назвах",
   "other": "Усі ефекти, легкі при понад {n} назві"
  },
  "Genres fetched for {n} movies": {
   "one": "Жанри отримано для {n} фільму",
   "few": "Жанри отримано для {n} фільмів",
   "many": "Жанри отримано для {n} фільмів",
   "other": "Жанри отримано для {n} фільму"
  },
  "Longest ({n} chars)": {
   "one": "Найдовше ({n} символ)",
   "few": "Найдовше ({n} символи)",
   "many": "Найдовше ({n} символів)",
   "other": "Найдовше ({n} символа)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "Обʼєднано {n} багаточастинну назву в одну картку",
   "few": "Обʼєднано {n} багаточастинні назви в одні картки",
   "many": "Обʼєднано {n} багаточастинних назв у одні картки",
   "other": "Обʼєднано {n} багаточастинної назви в одну картку"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Додавай картку «​Скоро» для {n} назви цього тижня після кожних трьох постерів",
   "few": "Додавай картку «​Скоро» для {n} назв цього тижня після кожних трьох постерів",
   "many": "Додавай картку «​Скоро» для {n} назв цього тижня після кожних трьох постерів",
   "other": "Додавай картку «​Скоро» для {n} назви цього тижня після кожних трьох постерів"
  },
  "Moved {n} titles to {label}": {
   "one": "Переміщено {n} назву у {label}",
   "few": "Переміщено {n} назви у {label}",
   "many": "Переміщено {n} назв у {label}",
   "other": "Переміщено {n} назви у {label}"
  },
  "Only {n} movies": {
   "one": "Лише {n} фільм",
   "few": "Лише {n} фільми",
   "many": "Лише {n} фільмів",
   "other": "Лише {n} фільма"
  },
  "Remove all {n}": {
   "one": "Видалити всю {n}",
   "few": "Видалити всі {n}",
   "many": "Видалити всі {n}",
   "other": "Видалити всі {n}"
  },
  "Remove {n} entries": {
   "one": "Видалити {n} запис",
   "few": "Видалити {n} записи",
   "many": "Видалити {n} записів",
   "other": "Видалити {n} запису"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Видалено {n} некоректний запис. Ти можеш повернути його з розділу \"Нещодавно видалені\" протягом 30 днів.",
   "few": "Видалено {n} некоректні записи. Ти можеш повернути їх з розділу \"Нещодавно видалені\" протягом 30 днів.",
   "many": "Видалено {n} некоректних записів. Ти можеш повернути їх з розділу \"Нещодавно видалені\" протягом 30 днів.",
   "other": "Видалено {n} некоректного запису. Ти можеш повернути його з розділу \"Нещодавно видалені\" протягом 30 днів."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Видалено {n} картку. Ти можеш повернути її з Нещодавно видалених протягом 30 днів.",
   "few": "Видалено {n} картки. Ти можеш повернути їх з Нещодавно видалених протягом 30 днів.",
   "many": "Видалено {n} карток. Ти можеш повернути їх з Нещодавно видалених протягом 30 днів.",
   "other": "Видалено {n} картки. Ти можеш повернути її з Нещодавно видалених протягом 30 днів."
  },
  "Removed {n} titles from your library": {
   "one": "Видалено {n} назву з бібліотеки",
   "few": "Видалено {n} назви з бібліотеки",
   "many": "Видалено {n} назв з бібліотеки",
   "other": "Видалено {n} назви з бібліотеки"
  },
  "Renamed files: {n}": {
   "one": "Перейменовано файл: {n}",
   "few": "Перейменовано файли: {n}",
   "many": "Перейменовано файлів: {n}",
   "other": "Перейменовано файла: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Найкоротше ({n} символ)",
   "few": "Найкоротше ({n} символи)",
   "many": "Найкоротше ({n} символів)",
   "other": "Найкоротше ({n} символа)"
  },
  "Show all {n} movies": {
   "one": "Показати всі {n} фільм",
   "few": "Показати всі {n} фільми",
   "many": "Показати всі {n} фільмів",
   "other": "Показати всі {n} фільма"
  },
  "Split into {n} separate cards": {
   "one": "Розділити на {n} окрему картку",
   "few": "Розділити на {n} окремі картки",
   "many": "Розділити на {n} окремих карток",
   "other": "Розділити на {n} окремої картки"
  },
  "Start · {n} posters": {
   "one": "Старт · {n} постер",
   "few": "Старт · {n} постери",
   "many": "Старт · {n} постерів",
   "other": "Старт · {n} постера"
  },
  "Together in {n} films in your library": {
   "one": "Разом у {n} фільмі у твоїй бібліотеці",
   "few": "Разом у {n} фільмах у твоїй бібліотеці",
   "many": "Разом у {n} фільмах у твоїй бібліотеці",
   "other": "Разом у {n} фільмах у твоїй бібліотеці"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} картка знаходиться на носіях, які зараз не підключено.",
   "few": "{n} картки знаходяться на носіях, які зараз не підключено.",
   "many": "{n} карток знаходяться на носіях, які зараз не підключено.",
   "other": "{n} картки знаходяться на носіях, які зараз не підключено."
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} картка буде переміщена у Нещодавно видалені, звідки ти зможеш її повернути за 30 днів. Файли на твоїх носіях не змінюються.",
   "few": "{n} картки буде переміщено у Нещодавно видалені, звідки ти зможеш їх повернути за 30 днів. Файли на твоїх носіях не змінюються.",
   "many": "{n} карток буде переміщено у Нещодавно видалені, звідки ти зможеш їх повернути за 30 днів. Файли на твоїх носіях не змінюються.",
   "other": "{n} картки буде переміщено у Нещодавно видалені, звідки ти зможеш її повернути за 30 днів. Файли на твоїх носіях не змінюються."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} картка посилається на файл, якого більше немає",
   "few": "{n} картки посилаються на файли, яких більше немає",
   "many": "{n} карток посилаються на файли, яких більше немає",
   "other": "{n} картки посилаються на файли, яких більше немає"
  },
  "{n} cards with missing files": {
   "one": "{n} картка із відсутніми файлами",
   "few": "{n} картки із відсутніми файлами",
   "many": "{n} карток із відсутніми файлами",
   "other": "{n} картки із відсутніми файлами"
  },
  "{n} chars": {
   "one": "{n} символ",
   "few": "{n} символи",
   "many": "{n} символів",
   "other": "{n} символа"
  },
  "{n} collections": {
   "one": "{n} колекція",
   "few": "{n} колекції",
   "many": "{n} колекцій",
   "other": "{n} колекції"
  },
  "{n} days": {
   "one": "{n} день",
   "few": "{n} дні",
   "many": "{n} днів",
   "other": "{n} дня"
  },
  "{n} drives offline": {
   "one": "{n} диск офлайн",
   "few": "{n} диски офлайн",
   "many": "{n} дисків офлайн",
   "other": "{n} диска офлайн"
  },
  "{n} duplicate groups found": {
   "one": "Знайдено {n} групу дублікатів",
   "few": "Знайдено {n} групи дублікатів",
   "many": "Знайдено {n} груп дублікатів",
   "other": "Знайдено {n} групи дублікатів"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} запис посилається на файл, якого більше не існує (наприклад, шлях без літери диска). В кожному випадку інша картка для цього фільму веде до реального файлу і залишається. Файли на твоїх дисках не змінюються.",
   "few": "{n} записи посилаються на файли, яких більше не існує (наприклад, шлях без літери диска). В кожному випадку інша картка для цього фільму веде до реального файлу і залишається. Файли на твоїх дисках не змінюються.",
   "many": "{n} записів посилаються на файли, яких більше не існує (наприклад, шлях без літери диска). В кожному випадку інша картка для цього фільму веде до реального файлу і залишається. Файли на твоїх дисках не змінюються.",
   "other": "{n} запису посилається на файл, якого більше не існує (наприклад, шлях без літери диска). В кожному випадку інша картка для цього фільму веде до реального файлу і залишається. Файли на твоїх дисках не змінюються."
  },
  "{n} episodes": {
   "one": "{n} серія",
   "few": "{n} серії",
   "many": "{n} серій",
   "other": "{n} серії"
  },
  "{n} file names have": {
   "one": "{n} назва файлу має",
   "few": "{n} назви файлів мають",
   "many": "{n} назв файлів мають",
   "other": "{n} назви файлу мають"
  },
  "{n} files": {
   "one": "{n} файл",
   "few": "{n} файли",
   "many": "{n} файлів",
   "other": "{n} файла"
  },
  "{n} files are": {
   "one": "{n} файл є",
   "few": "{n} файли є",
   "many": "{n} файлів є",
   "other": "{n} файла є"
  },
  "{n} films": {
   "one": "{n} фільм",
   "few": "{n} фільми",
   "many": "{n} фільмів",
   "other": "{n} фільма"
  },
  "{n} folder": {
   "one": "{n} папка",
   "few": "{n} папки",
   "many": "{n} папок",
   "other": "{n} папки"
  },
  "{n} folders": {
   "one": "Папка: {n}",
   "few": "Папки: {n}",
   "many": "Папок: {n}",
   "other": "Папки: {n}"
  },
  "{n} folders ticked": {
   "one": "позначено {n} папку",
   "few": "позначено {n} папки",
   "many": "позначено {n} папок",
   "other": "позначено {n} папки"
  },
  "{n} genres": {
   "one": "{n} жанр",
   "few": "{n} жанри",
   "many": "{n} жанрів",
   "other": "{n} жанра"
  },
  "{n} months": {
   "one": "{n} місяць",
   "few": "{n} місяці",
   "many": "{n} міс",
   "other": "{n} місяця"
  },
  "{n} movies": {
   "one": "{n} фільм",
   "few": "{n} фільми",
   "many": "{n} фільмів",
   "other": "{n} фільма"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} фільм по ~88 хв в середньому",
   "few": "{n} фільми по ~88 хв в середньому",
   "many": "{n} фільмів по ~88 хв в середньому",
   "other": "{n} фільма по ~88 хв в середньому"
  },
  "{n} movies organized": {
   "one": "{n} фільм впорядковано",
   "few": "{n} фільми впорядковано",
   "many": "{n} фільмів впорядковано",
   "other": "{n} фільма впорядковано"
  },
  "{n} movies remaining": {
   "one": "залишилось фільм: {n}",
   "few": "залишилось фільми: {n}",
   "many": "залишилось фільмів: {n}",
   "other": "залишилось фільма: {n}"
  },
  "{n} posters cached locally": {
   "one": "{n} постер збережено локально",
   "few": "{n} постери збережено локально",
   "many": "{n} постерів збережено локально",
   "other": "{n} постера збережено локально"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} постер збережено. Очищення видалить лише URL — фільми та метадані залишаться.",
   "few": "{n} постери збережено. Очищення видалить лише URL — фільми та метадані залишаться.",
   "many": "{n} постерів збережено. Очищення видалить лише URL — фільми та метадані залишаться.",
   "other": "{n} постера збережено. Очищення видалить лише URL — фільми та метадані залишаться."
  },
  "{n} titles": {
   "one": "{n} назва",
   "few": "{n} назви",
   "many": "{n} назв",
   "other": "{n} назви"
  },
  "{n} titles · real runtimes": {
   "one": "{n} назва · реальний хронометраж",
   "few": "{n} назви · реальні хронометражі",
   "many": "{n} назв · реальні хронометражі",
   "other": "{n} назви · реальні хронометражі"
  },
  "{n} weeks": {
   "one": "{n} тиждень",
   "few": "{n} тижні",
   "many": "{n} тижнів",
   "other": "{n} тижня"
  },
  "~{n} years old": {
   "one": "прибл. {n} рік",
   "few": "прибл. {n} роки",
   "many": "прибл. {n} років",
   "other": "прибл. {n} року"
  },
  "{n} hours": {
   "one": "{n} година",
   "few": "{n} години",
   "many": "{n} годин",
   "other": "{n} години"
  },
  "{n} actors": {
   "one": "{n} актор",
   "few": "{n} актори",
   "many": "{n} акторів",
   "other": "{n} актора"
  },
  "in {n} movies": {
   "one": "у {n} фільмі",
   "few": "у {n} фільмах",
   "many": "у {n} фільмах",
   "other": "у {n} фільму"
  },
  "{n} cards waiting": {
   "one": "{n} картка очікує",
   "few": "{n} картки очікують",
   "many": "{n} карток очікують",
   "other": "{n} картки очікують"
  },
  "{n} drives": {
   "one": "{n} диск",
   "few": "{n} диски",
   "many": "{n} дисків",
   "other": "{n} диска"
  }
 },
 "pt": {
  "\"{title}\" now has {n} parts": {
   "one": "\"{title}\" agora tem {n} parte",
   "many": "\"{title}\" agora tem {n} de partes",
   "other": "\"{title}\" agora tem {n} partes"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "Todo {n} filme com dados do TMDB tem informações de elenco.",
   "many": "Todos os {n} de filmes com dados do TMDB têm informações de elenco.",
   "other": "Todos os {n} filmes com dados do TMDB têm informações de elenco."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "Todo {n} filme com dados do TMDB tem informações de gênero.",
   "many": "Todos os {n} de filmes com dados do TMDB têm informações de gênero.",
   "other": "Todos os {n} filmes com dados do TMDB têm informações de gênero."
  },
  "Appears in {n} films in your library": {
   "one": "Aparece em {n} filme da sua biblioteca",
   "many": "Aparece em {n} de filmes da sua biblioteca",
   "other": "Aparece em {n} filmes da sua biblioteca"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Identificando {n} título novo com o TMDB automaticamente…",
   "many": "Identificando {n} de títulos novos com o TMDB automaticamente…",
   "other": "Identificando {n} títulos novos com o TMDB automaticamente…"
  },
  "Cast fetched for {n} movies": {
   "one": "Elenco obtido para {n} filme",
   "many": "Elenco obtido para {n} de filmes",
   "other": "Elenco obtido para {n} filmes"
  },
  "Clear All Posters ({n})": {
   "one": "Limpar pôster ({n})",
   "many": "Limpar todos os pôsteres ({n})",
   "other": "Limpar todos os pôsteres ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Dirigiu {n} filme da sua biblioteca",
   "many": "Dirigiu {n} de filmes da sua biblioteca",
   "other": "Dirigiu {n} filmes da sua biblioteca"
  },
  "Exporting {n} movies as PDF": {
   "one": "Exportando {n} filme como PDF",
   "many": "Exportando {n} de filmes como PDF",
   "other": "Exportando {n} filmes como PDF"
  },
  "Folders skipped: {n}": {
   "one": "Pasta ignorada: {n}",
   "many": "Pastas ignoradas: {n}",
   "other": "Pastas ignoradas: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "{n} arquivo de vídeo encontrado em {s}s!",
   "many": "{n} de arquivos de vídeo encontrados em {s}s!",
   "other": "{n} arquivos de vídeo encontrados em {s}s!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Efeitos completos, mais leves acima de {n} título",
   "many": "Efeitos completos, mais leves acima de {n} de títulos",
   "other": "Efeitos completos, mais leves acima de {n} títulos"
  },
  "Genres fetched for {n} movies": {
   "one": "Gênero obtido para {n} filme",
   "many": "Gêneros obtidos para {n} de filmes",
   "other": "Gêneros obtidos para {n} filmes"
  },
  "Longest ({n} chars)": {
   "one": "Mais longo ({n} caractere)",
   "many": "Mais longo ({n} de caracteres)",
   "other": "Mais longo ({n} caracteres)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "{n} título com várias partes mesclado em um único cartão",
   "many": "{n} de títulos com várias partes mesclados em cartões únicos",
   "other": "{n} títulos com várias partes mesclados em cartões únicos"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Inclua um cartão \"Em breve\" para o {n} título adicionado esta semana, após cada três pôsteres",
   "many": "Inclua um cartão \"Em breve\" para os {n} de títulos adicionados esta semana, após cada três pôsteres",
   "other": "Inclua um cartão \"Em breve\" para os {n} títulos adicionados esta semana, após cada três pôsteres"
  },
  "Moved {n} titles to {label}": {
   "one": "{n} título movido para {label}",
   "many": "{n} de títulos movidos para {label}",
   "other": "{n} títulos movidos para {label}"
  },
  "Only {n} movies": {
   "one": "Somente {n} filme",
   "many": "Somente {n} de filmes",
   "other": "Somente {n} filmes"
  },
  "Remove all {n}": {
   "one": "Remover {n}",
   "many": "Remover todos os {n}",
   "other": "Remover todos os {n}"
  },
  "Remove {n} entries": {
   "one": "Remover {n} entrada",
   "many": "Remover {n} de entradas",
   "other": "Remover {n} entradas"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} entrada quebrada removida. Você pode restaurá-la em Excluídos recentemente por 30 dias.",
   "many": "{n} de entradas quebradas removidas. Você pode restaurá-las em Excluídos recentemente por 30 dias.",
   "other": "{n} entradas quebradas removidas. Você pode restaurá-las em Excluídos recentemente por 30 dias."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} cartão removido. Você pode restaurá-lo em Excluídos recentemente por 30 dias.",
   "many": "{n} de cartões removidos. Você pode restaurá-los em Excluídos recentemente por 30 dias.",
   "other": "{n} cartões removidos. Você pode restaurá-los em Excluídos recentemente por 30 dias."
  },
  "Removed {n} titles from your library": {
   "one": "{n} título removido da sua biblioteca",
   "many": "{n} de títulos removidos da sua biblioteca",
   "other": "{n} títulos removidos da sua biblioteca"
  },
  "Renamed files: {n}": {
   "one": "Arquivo renomeado: {n}",
   "many": "Arquivos renomeados: {n}",
   "other": "Arquivos renomeados: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Mais curto ({n} caractere)",
   "many": "Mais curto ({n} de caracteres)",
   "other": "Mais curto ({n} caracteres)"
  },
  "Show all {n} movies": {
   "one": "Mostrar {n} filme",
   "many": "Mostrar todos os {n} de filmes",
   "other": "Mostrar todos os {n} filmes"
  },
  "Split into {n} separate cards": {
   "one": "Dividir em {n} cartão separado",
   "many": "Dividir em {n} de cartões separados",
   "other": "Dividir em {n} cartões separados"
  },
  "Start · {n} posters": {
   "one": "Iniciar · {n} pôster",
   "many": "Iniciar · {n} de pôsteres",
   "other": "Iniciar · {n} pôsteres"
  },
  "Together in {n} films in your library": {
   "one": "Juntos em {n} filme da sua biblioteca",
   "many": "Juntos em {n} de filmes da sua biblioteca",
   "other": "Juntos em {n} filmes da sua biblioteca"
  },
  "from {n} rated": {
   "one": "de {n} avaliado",
   "many": "de {n} avaliados",
   "other": "de {n} avaliados"
  },
  "{n} added": {
   "one": "{n} adicionado",
   "many": "{n} adicionados",
   "other": "{n} adicionados"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} cartão está em uma unidade que não está conectada no momento.",
   "many": "{n} de cartões estão em unidades que não estão conectadas no momento.",
   "other": "{n} cartões estão em unidades que não estão conectadas no momento."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} cartão aponta para um arquivo que não existe mais",
   "many": "{n} de cartões apontam para arquivos que não existem mais",
   "other": "{n} cartões apontam para arquivos que não existem mais"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} cartão será movido para Excluídos recentemente, onde você pode restaurá-lo por 30 dias. Nenhum arquivo nas suas unidades é alterado.",
   "many": "{n} de cartões serão movidos para Excluídos recentemente, onde você pode restaurá-los por 30 dias. Nenhum arquivo nas suas unidades é alterado.",
   "other": "{n} cartões serão movidos para Excluídos recentemente, onde você pode restaurá-los por 30 dias. Nenhum arquivo nas suas unidades é alterado."
  },
  "{n} cards with missing files": {
   "one": "{n} cartão com arquivo ausente",
   "many": "{n} de cartões com arquivos ausentes",
   "other": "{n} cartões com arquivos ausentes"
  },
  "{n} chars": {
   "one": "{n} caractere",
   "many": "{n} de caracteres",
   "other": "{n} caracteres"
  },
  "{n} collections": {
   "one": "{n} coleção",
   "many": "{n} de coleções",
   "other": "{n} coleções"
  },
  "{n} days": {
   "one": "{n} dia",
   "many": "{n} de dias",
   "other": "{n} dias"
  },
  "{n} drives offline": {
   "one": "{n} unidade offline",
   "many": "{n} de unidades offline",
   "other": "{n} unidades offline"
  },
  "{n} duplicate groups found": {
   "one": "{n} grupo de duplicatas encontrado",
   "many": "{n} de grupos de duplicatas encontrados",
   "other": "{n} grupos de duplicatas encontrados"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} entrada aponta para um arquivo que não existe mais (por exemplo, um caminho sem letra de unidade). Em cada caso, outro cartão do mesmo filme aponta para o arquivo real e é mantido. Nenhum arquivo nas suas unidades é alterado.",
   "many": "{n} de entradas apontam para arquivos que não existem mais (por exemplo, um caminho sem letra de unidade). Em cada caso, outro cartão do mesmo filme aponta para o arquivo real e é mantido. Nenhum arquivo nas suas unidades é alterado.",
   "other": "{n} entradas apontam para arquivos que não existem mais (por exemplo, um caminho sem letra de unidade). Em cada caso, outro cartão do mesmo filme aponta para o arquivo real e é mantido. Nenhum arquivo nas suas unidades é alterado."
  },
  "{n} episodes": {
   "one": "{n} episódio",
   "many": "{n} de episódios",
   "other": "{n} episódios"
  },
  "{n} file names have": {
   "one": "{n} nome de arquivo tem",
   "many": "{n} de nomes de arquivo têm",
   "other": "{n} nomes de arquivo têm"
  },
  "{n} files": {
   "one": "{n} arquivo",
   "many": "{n} de arquivos",
   "other": "{n} arquivos"
  },
  "{n} files are": {
   "one": "{n} arquivo está",
   "many": "{n} de arquivos estão",
   "other": "{n} arquivos estão"
  },
  "{n} films": {
   "one": "{n} filme",
   "many": "{n} de filmes",
   "other": "{n} filmes"
  },
  "{n} folder": {
   "one": "{n} pasta",
   "many": "{n} de pastas",
   "other": "{n} pastas"
  },
  "{n} folders": {
   "one": "{n} pasta",
   "many": "{n} de pastas",
   "other": "{n} pastas"
  },
  "{n} folders ticked": {
   "one": "{n} pasta marcada",
   "many": "{n} de pastas marcadas",
   "other": "{n} pastas marcadas"
  },
  "{n} genres": {
   "one": "{n} gênero",
   "many": "{n} de gêneros",
   "other": "{n} gêneros"
  },
  "{n} hours": {
   "one": "{n} hora",
   "many": "{n} de horas",
   "other": "{n} horas"
  },
  "{n} months": {
   "one": "{n} mês",
   "many": "{n} de meses",
   "other": "{n} meses"
  },
  "{n} movies": {
   "one": "{n} filme",
   "many": "{n} de filmes",
   "other": "{n} filmes"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} filme com duração média de ~88 min",
   "many": "{n} de filmes com duração média de ~88 min",
   "other": "{n} filmes com duração média de ~88 min"
  },
  "{n} movies organized": {
   "one": "{n} filme organizado",
   "many": "{n} de filmes organizados",
   "other": "{n} filmes organizados"
  },
  "{n} movies remaining": {
   "one": "{n} filme restante",
   "many": "{n} de filmes restantes",
   "other": "{n} filmes restantes"
  },
  "{n} posters cached locally": {
   "one": "{n} pôster em cache local",
   "many": "{n} de pôsteres em cache local",
   "other": "{n} pôsteres em cache local"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} pôster em cache. Limpar remove apenas as URLs — filmes e metadados permanecem.",
   "many": "{n} de pôsteres em cache. Limpar remove apenas as URLs — filmes e metadados permanecem.",
   "other": "{n} pôsteres em cache. Limpar remove apenas as URLs — filmes e metadados permanecem."
  },
  "{n} removed": {
   "one": "{n} removido",
   "many": "{n} removidos",
   "other": "{n} removidos"
  },
  "{n} titles": {
   "one": "{n} título",
   "many": "{n} de títulos",
   "other": "{n} títulos"
  },
  "{n} titles · real runtimes": {
   "one": "{n} título · duração real",
   "many": "{n} de títulos · durações reais",
   "other": "{n} títulos · durações reais"
  },
  "{n} weeks": {
   "one": "{n} semana",
   "many": "{n} de semanas",
   "other": "{n} semanas"
  },
  "~{n} years old": {
   "one": "~{n} ano de idade",
   "many": "~{n} de anos de idade",
   "other": "~{n} anos de idade"
  },
  "{n} actors": {
   "one": "{n} ator",
   "many": "{n} de atores",
   "other": "{n} atores"
  },
  "in {n} movies": {
   "one": "em {n} filme",
   "many": "em {n} de filmes",
   "other": "em {n} filmes"
  },
  "{n} cards waiting": {
   "one": "{n} cartão aguardando",
   "many": "{n} de cartões aguardando",
   "other": "{n} cartões aguardando"
  },
  "{n} drives": {
   "one": "{n} unidade",
   "many": "{n} de unidades",
   "other": "{n} unidades"
  }
 },
 "it": {
  "\"{title}\" now has {n} parts": {
   "one": "«{title}» ora ha {n} parte",
   "many": "«{title}» ora ha {n} di parti",
   "other": "«{title}» ora ha {n} parti"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "L'unico film con dati TMDB ({n}) ha le informazioni sul cast.",
   "many": "Tutti i {n} di film con dati TMDB hanno le informazioni sul cast.",
   "other": "Tutti i {n} film con dati TMDB hanno le informazioni sul cast."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "L'unico film con dati TMDB ({n}) ha le informazioni sul genere.",
   "many": "Tutti i {n} di film con dati TMDB hanno le informazioni sul genere.",
   "other": "Tutti i {n} film con dati TMDB hanno le informazioni sul genere."
  },
  "Appears in {n} films in your library": {
   "one": "Compare in {n} film nella tua libreria",
   "many": "Compare in {n} di film nella tua libreria",
   "other": "Compare in {n} film nella tua libreria"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Abbinamento automatico di {n} nuovo titolo con TMDB…",
   "many": "Abbinamento automatico di {n} di nuovi titoli con TMDB…",
   "other": "Abbinamento automatico di {n} nuovi titoli con TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Cast recuperato per {n} film",
   "many": "Cast recuperato per {n} di film",
   "other": "Cast recuperato per {n} film"
  },
  "Clear All Posters ({n})": {
   "one": "Elimina il poster ({n})",
   "many": "Elimina tutti i poster ({n})",
   "other": "Elimina tutti i poster ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Ha diretto {n} film nella tua libreria",
   "many": "Ha diretto {n} di film nella tua libreria",
   "other": "Ha diretto {n} film nella tua libreria"
  },
  "Exporting {n} movies as PDF": {
   "one": "Esportazione di {n} film in PDF",
   "many": "Esportazione di {n} di film in PDF",
   "other": "Esportazione di {n} film in PDF"
  },
  "Folders skipped: {n}": {
   "one": "Cartella ignorata: {n}",
   "many": "Cartelle ignorate: {n}",
   "other": "Cartelle ignorate: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "Trovato {n} file video in {s}s!",
   "many": "Trovati {n} di file video in {s}s!",
   "other": "Trovati {n} file video in {s}s!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Effetti completi, ridotti oltre {n} titolo",
   "many": "Effetti completi, ridotti oltre {n} di titoli",
   "other": "Effetti completi, ridotti oltre {n} titoli"
  },
  "Genres fetched for {n} movies": {
   "one": "Generi recuperati per {n} film",
   "many": "Generi recuperati per {n} di film",
   "other": "Generi recuperati per {n} film"
  },
  "Longest ({n} chars)": {
   "one": "Più lungo ({n} carattere)",
   "many": "Più lungo ({n} di caratteri)",
   "other": "Più lungo ({n} caratteri)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "Unito {n} titolo multiparte in un'unica scheda",
   "many": "Uniti {n} di titoli multiparte in singole schede",
   "other": "Uniti {n} titoli multiparte in singole schede"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Inserisci una scheda «In arrivo» per {n} titolo aggiunto questa settimana, dopo ogni tre poster",
   "many": "Inserisci una scheda «In arrivo» per i {n} di titoli aggiunti questa settimana, dopo ogni tre poster",
   "other": "Inserisci una scheda «In arrivo» per i {n} titoli aggiunti questa settimana, dopo ogni tre poster"
  },
  "Moved {n} titles to {label}": {
   "one": "Spostato {n} titolo in {label}",
   "many": "Spostati {n} di titoli in {label}",
   "other": "Spostati {n} titoli in {label}"
  },
  "Only {n} movies": {
   "one": "Solo {n} film",
   "many": "Solo {n} di film",
   "other": "Solo {n} film"
  },
  "Remove all {n}": {
   "one": "Rimuovi {n}",
   "many": "Rimuovi tutti e {n}",
   "other": "Rimuovi tutti e {n}"
  },
  "Remove {n} entries": {
   "one": "Rimuovi {n} voce",
   "many": "Rimuovi {n} di voci",
   "other": "Rimuovi {n} voci"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Rimossa {n} voce non valida. Puoi ripristinarla da Eliminati di recente per 30 giorni.",
   "many": "Rimosse {n} di voci non valide. Puoi ripristinarle da Eliminati di recente per 30 giorni.",
   "other": "Rimosse {n} voci non valide. Puoi ripristinarle da Eliminati di recente per 30 giorni."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Rimossa {n} scheda. Puoi ripristinarla da Eliminati di recente per 30 giorni.",
   "many": "Rimosse {n} di schede. Puoi ripristinarle da Eliminati di recente per 30 giorni.",
   "other": "Rimosse {n} schede. Puoi ripristinarle da Eliminati di recente per 30 giorni."
  },
  "Removed {n} titles from your library": {
   "one": "Rimosso {n} titolo dalla tua libreria",
   "many": "Rimossi {n} di titoli dalla tua libreria",
   "other": "Rimossi {n} titoli dalla tua libreria"
  },
  "Renamed files: {n}": {
   "one": "File rinominato: {n}",
   "many": "File rinominati: {n}",
   "other": "File rinominati: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Più corto ({n} carattere)",
   "many": "Più corto ({n} di caratteri)",
   "other": "Più corto ({n} caratteri)"
  },
  "Show all {n} movies": {
   "one": "Mostra {n} film",
   "many": "Mostra tutti i {n} di film",
   "other": "Mostra tutti i {n} film"
  },
  "Split into {n} separate cards": {
   "one": "Dividi in {n} scheda separata",
   "many": "Dividi in {n} di schede separate",
   "other": "Dividi in {n} schede separate"
  },
  "Start · {n} posters": {
   "one": "Avvia · {n} poster",
   "many": "Avvia · {n} di poster",
   "other": "Avvia · {n} poster"
  },
  "Together in {n} films in your library": {
   "one": "Insieme in {n} film nella tua libreria",
   "many": "Insieme in {n} di film nella tua libreria",
   "other": "Insieme in {n} film nella tua libreria"
  },
  "from {n} rated": {
   "one": "da {n} valutato",
   "many": "da {n} di valutati",
   "other": "da {n} valutati"
  },
  "{n} added": {
   "one": "{n} aggiunto",
   "many": "{n} di aggiunti",
   "other": "{n} aggiunti"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} scheda si trova su un'unità che al momento non è collegata.",
   "many": "{n} di schede si trovano su unità che al momento non sono collegate.",
   "other": "{n} schede si trovano su unità che al momento non sono collegate."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} scheda punta a un file che non esiste più",
   "many": "{n} di schede puntano a file che non esistono più",
   "other": "{n} schede puntano a file che non esistono più"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} scheda verrà spostata in Eliminati di recente, dove potrai ripristinarla per 30 giorni. Nessun file sulle tue unità viene toccato.",
   "many": "{n} di schede verranno spostate in Eliminati di recente, dove potrai ripristinarle per 30 giorni. Nessun file sulle tue unità viene toccato.",
   "other": "{n} schede verranno spostate in Eliminati di recente, dove potrai ripristinarle per 30 giorni. Nessun file sulle tue unità viene toccato."
  },
  "{n} cards with missing files": {
   "one": "{n} scheda con file mancante",
   "many": "{n} di schede con file mancanti",
   "other": "{n} schede con file mancanti"
  },
  "{n} chars": {
   "one": "{n} carattere",
   "many": "{n} di caratteri",
   "other": "{n} caratteri"
  },
  "{n} collections": {
   "one": "{n} raccolta",
   "many": "{n} di raccolte",
   "other": "{n} raccolte"
  },
  "{n} days": {
   "one": "{n} giorno",
   "many": "{n} di giorni",
   "other": "{n} giorni"
  },
  "{n} drives offline": {
   "one": "{n} unità offline",
   "many": "{n} di unità offline",
   "other": "{n} unità offline"
  },
  "{n} duplicate groups found": {
   "one": "Trovato {n} gruppo di duplicati",
   "many": "Trovati {n} di gruppi di duplicati",
   "other": "Trovati {n} gruppi di duplicati"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} voce punta a un file che non esiste più (ad esempio un percorso senza lettera di unità). In ogni caso un'altra scheda dello stesso film punta al file reale e viene mantenuta. Nessun file sulle tue unità viene toccato.",
   "many": "{n} di voci puntano a file che non esistono più (ad esempio un percorso senza lettera di unità). In ogni caso un'altra scheda dello stesso film punta al file reale e viene mantenuta. Nessun file sulle tue unità viene toccato.",
   "other": "{n} voci puntano a file che non esistono più (ad esempio un percorso senza lettera di unità). In ogni caso un'altra scheda dello stesso film punta al file reale e viene mantenuta. Nessun file sulle tue unità viene toccato."
  },
  "{n} episodes": {
   "one": "{n} episodio",
   "many": "{n} di episodi",
   "other": "{n} episodi"
  },
  "{n} file names have": {
   "one": "{n} nome di file ha",
   "many": "{n} di nomi di file hanno",
   "other": "{n} nomi di file hanno"
  },
  "{n} files": {
   "one": "{n} file",
   "many": "{n} di file",
   "other": "{n} file"
  },
  "{n} files are": {
   "one": "{n} file è",
   "many": "{n} di file sono",
   "other": "{n} file sono"
  },
  "{n} films": {
   "one": "{n} film",
   "many": "{n} di film",
   "other": "{n} film"
  },
  "{n} folder": {
   "one": "{n} cartella",
   "many": "{n} di cartelle",
   "other": "{n} cartelle"
  },
  "{n} folders": {
   "one": "{n} cartella",
   "many": "{n} di cartelle",
   "other": "{n} cartelle"
  },
  "{n} folders ticked": {
   "one": "{n} cartella selezionata",
   "many": "{n} di cartelle selezionate",
   "other": "{n} cartelle selezionate"
  },
  "{n} genres": {
   "one": "{n} genere",
   "many": "{n} di generi",
   "other": "{n} generi"
  },
  "{n} hours": {
   "one": "{n} ora",
   "many": "{n} di ore",
   "other": "{n} ore"
  },
  "{n} months": {
   "one": "{n} mese",
   "many": "{n} di mesi",
   "other": "{n} mesi"
  },
  "{n} movies": {
   "one": "{n} film",
   "many": "{n} di film",
   "other": "{n} film"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} film da ~88 min di media",
   "many": "{n} di film da ~88 min di media",
   "other": "{n} film da ~88 min di media"
  },
  "{n} movies organized": {
   "one": "{n} film organizzato",
   "many": "{n} di film organizzati",
   "other": "{n} film organizzati"
  },
  "{n} movies remaining": {
   "one": "{n} film rimanente",
   "many": "{n} di film rimanenti",
   "other": "{n} film rimanenti"
  },
  "{n} posters cached locally": {
   "one": "{n} poster nella cache locale",
   "many": "{n} di poster nella cache locale",
   "other": "{n} poster nella cache locale"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} poster nella cache. La cancellazione rimuove solo gli URL: film e metadati restano.",
   "many": "{n} di poster nella cache. La cancellazione rimuove solo gli URL: film e metadati restano.",
   "other": "{n} poster nella cache. La cancellazione rimuove solo gli URL: film e metadati restano."
  },
  "{n} removed": {
   "one": "{n} rimosso",
   "many": "{n} di rimossi",
   "other": "{n} rimossi"
  },
  "{n} titles": {
   "one": "{n} titolo",
   "many": "{n} di titoli",
   "other": "{n} titoli"
  },
  "{n} titles · real runtimes": {
   "one": "{n} titolo · durata reale",
   "many": "{n} di titoli · durate reali",
   "other": "{n} titoli · durate reali"
  },
  "{n} weeks": {
   "one": "{n} settimana",
   "many": "{n} di settimane",
   "other": "{n} settimane"
  },
  "~{n} years old": {
   "one": "~{n} anno",
   "many": "~{n} di anni",
   "other": "~{n} anni"
  },
  "{n} actors": {
   "one": "{n} attore",
   "many": "{n} di attori",
   "other": "{n} attori"
  },
  "in {n} movies": {
   "one": "in {n} film",
   "many": "in {n} film",
   "other": "in {n} film"
  },
  "{n} cards waiting": {
   "one": "{n} scheda in attesa",
   "many": "{n} di schede in attesa",
   "other": "{n} schede in attesa"
  },
  "{n} drives": {
   "one": "{n} unità",
   "many": "{n} di unità",
   "other": "{n} unità"
  }
 },
 "pl": {
  "\"{title}\" now has {n} parts": {
   "one": "„{title}” ma teraz {n} część",
   "few": "„{title}” ma teraz {n} części",
   "many": "„{title}” ma teraz {n} części",
   "other": "„{title}” ma teraz {n} części"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "Jedyny film z danymi TMDB ({n}) ma informacje o obsadzie.",
   "few": "Wszystkie {n} filmy z danymi TMDB mają informacje o obsadzie.",
   "many": "Wszystkie {n} filmów z danymi TMDB mają informacje o obsadzie.",
   "other": "Wszystkie filmy z danymi TMDB ({n}) mają informacje o obsadzie."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "Jedyny film z danymi TMDB ({n}) ma informacje o gatunkach.",
   "few": "Wszystkie {n} filmy z danymi TMDB mają informacje o gatunkach.",
   "many": "Wszystkie {n} filmów z danymi TMDB mają informacje o gatunkach.",
   "other": "Wszystkie filmy z danymi TMDB ({n}) mają informacje o gatunkach."
  },
  "Appears in {n} films in your library": {
   "one": "Występuje w {n} filmie w Twojej bibliotece",
   "few": "Występuje w {n} filmach w Twojej bibliotece",
   "many": "Występuje w {n} filmach w Twojej bibliotece",
   "other": "Występuje w {n} filmu w Twojej bibliotece"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Automatyczne dopasowywanie {n} nowego tytułu w TMDB…",
   "few": "Automatyczne dopasowywanie {n} nowych tytułów w TMDB…",
   "many": "Automatyczne dopasowywanie {n} nowych tytułów w TMDB…",
   "other": "Automatyczne dopasowywanie {n} nowego tytułu w TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Pobrano obsadę dla {n} filmu",
   "few": "Pobrano obsadę dla {n} filmów",
   "many": "Pobrano obsadę dla {n} filmów",
   "other": "Pobrano obsadę dla {n} filmu"
  },
  "Clear All Posters ({n})": {
   "one": "Wyczyść plakat ({n})",
   "few": "Wyczyść wszystkie plakaty ({n})",
   "many": "Wyczyść wszystkie plakaty ({n})",
   "other": "Wyczyść wszystkie plakaty ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Wyreżyserowane filmy w Twojej bibliotece: {n}",
   "few": "Wyreżyserowane filmy w Twojej bibliotece: {n}",
   "many": "Wyreżyserowane filmy w Twojej bibliotece: {n}",
   "other": "Wyreżyserowane filmy w Twojej bibliotece: {n}"
  },
  "Exporting {n} movies as PDF": {
   "one": "Eksport {n} filmu do PDF",
   "few": "Eksport {n} filmów do PDF",
   "many": "Eksport {n} filmów do PDF",
   "other": "Eksport {n} filmu do PDF"
  },
  "Folders skipped: {n}": {
   "one": "Pominięte foldery: {n}",
   "few": "Pominięte foldery: {n}",
   "many": "Pominięte foldery: {n}",
   "other": "Pominięte foldery: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "Znaleziono {n} plik wideo w {s} s!",
   "few": "Znaleziono {n} pliki wideo w {s} s!",
   "many": "Znaleziono {n} plików wideo w {s} s!",
   "other": "Znaleziono {n} pliku wideo w {s} s!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Pełne efekty, lżejsze powyżej {n} tytułu",
   "few": "Pełne efekty, lżejsze powyżej {n} tytułów",
   "many": "Pełne efekty, lżejsze powyżej {n} tytułów",
   "other": "Pełne efekty, lżejsze powyżej {n} tytułu"
  },
  "Genres fetched for {n} movies": {
   "one": "Pobrano gatunki dla {n} filmu",
   "few": "Pobrano gatunki dla {n} filmów",
   "many": "Pobrano gatunki dla {n} filmów",
   "other": "Pobrano gatunki dla {n} filmu"
  },
  "Longest ({n} chars)": {
   "one": "Najdłuższy ({n} znak)",
   "few": "Najdłuższy ({n} znaki)",
   "many": "Najdłuższy ({n} znaków)",
   "other": "Najdłuższy ({n} znaku)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "Scalono {n} tytuł wieloczęściowy w jedną kartę",
   "few": "Scalono {n} tytuły wieloczęściowe w pojedyncze karty",
   "many": "Scalono {n} tytułów wieloczęściowych w pojedyncze karty",
   "other": "Scalono {n} tytułu wieloczęściowego w pojedyncze karty"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Dodawaj kartę „Wkrótce” dla {n} tytułu dodanego w tym tygodniu, po każdych trzech plakatach",
   "few": "Dodawaj kartę „Wkrótce” dla {n} tytułów dodanych w tym tygodniu, po każdych trzech plakatach",
   "many": "Dodawaj kartę „Wkrótce” dla {n} tytułów dodanych w tym tygodniu, po każdych trzech plakatach",
   "other": "Dodawaj kartę „Wkrótce” dla {n} tytułu dodanego w tym tygodniu, po każdych trzech plakatach"
  },
  "Moved {n} titles to {label}": {
   "one": "Przeniesiono {n} tytuł do {label}",
   "few": "Przeniesiono {n} tytuły do {label}",
   "many": "Przeniesiono {n} tytułów do {label}",
   "other": "Przeniesiono {n} tytułu do {label}"
  },
  "Only {n} movies": {
   "one": "Tylko {n} film",
   "few": "Tylko {n} filmy",
   "many": "Tylko {n} filmów",
   "other": "Tylko {n} filmu"
  },
  "Remove all {n}": {
   "one": "Usuń wszystkie ({n})",
   "few": "Usuń wszystkie ({n})",
   "many": "Usuń wszystkie ({n})",
   "other": "Usuń wszystkie ({n})"
  },
  "Remove {n} entries": {
   "one": "Usuń {n} wpis",
   "few": "Usuń {n} wpisy",
   "many": "Usuń {n} wpisów",
   "other": "Usuń {n} wpisu"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Usunięto {n} uszkodzony wpis. Możesz go przywrócić z Ostatnio usuniętych w ciągu 30 dni.",
   "few": "Usunięto {n} uszkodzone wpisy. Możesz je przywrócić z Ostatnio usuniętych w ciągu 30 dni.",
   "many": "Usunięto {n} uszkodzonych wpisów. Możesz je przywrócić z Ostatnio usuniętych w ciągu 30 dni.",
   "other": "Usunięto {n} uszkodzonego wpisu. Możesz go przywrócić z Ostatnio usuniętych w ciągu 30 dni."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Usunięto {n} kartę. Możesz ją przywrócić z Ostatnio usuniętych w ciągu 30 dni.",
   "few": "Usunięto {n} karty. Możesz je przywrócić z Ostatnio usuniętych w ciągu 30 dni.",
   "many": "Usunięto {n} kart. Możesz je przywrócić z Ostatnio usuniętych w ciągu 30 dni.",
   "other": "Usunięto {n} karty. Możesz je przywrócić z Ostatnio usuniętych w ciągu 30 dni."
  },
  "Removed {n} titles from your library": {
   "one": "Usunięto {n} tytuł z biblioteki",
   "few": "Usunięto {n} tytuły z biblioteki",
   "many": "Usunięto {n} tytułów z biblioteki",
   "other": "Usunięto {n} tytułu z biblioteki"
  },
  "Renamed files: {n}": {
   "one": "Zmieniono nazwy plików: {n}",
   "few": "Zmieniono nazwy plików: {n}",
   "many": "Zmieniono nazwy plików: {n}",
   "other": "Zmieniono nazwy plików: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Najkrótszy ({n} znak)",
   "few": "Najkrótszy ({n} znaki)",
   "many": "Najkrótszy ({n} znaków)",
   "other": "Najkrótszy ({n} znaku)"
  },
  "Show all {n} movies": {
   "one": "Pokaż {n} film",
   "few": "Pokaż wszystkie {n} filmy",
   "many": "Pokaż wszystkie {n} filmów",
   "other": "Pokaż {n} filmu"
  },
  "Split into {n} separate cards": {
   "one": "Podziel na {n} osobną kartę",
   "few": "Podziel na {n} osobne karty",
   "many": "Podziel na {n} osobnych kart",
   "other": "Podziel na {n} osobnej karty"
  },
  "Start · {n} posters": {
   "one": "Start · {n} plakat",
   "few": "Start · {n} plakaty",
   "many": "Start · {n} plakatów",
   "other": "Start · {n} plakatu"
  },
  "Together in {n} films in your library": {
   "one": "Razem w {n} filmie w Twojej bibliotece",
   "few": "Razem w {n} filmach w Twojej bibliotece",
   "many": "Razem w {n} filmach w Twojej bibliotece",
   "other": "Razem w {n} filmu w Twojej bibliotece"
  },
  "from {n} rated": {
   "one": "z {n} ocenionego",
   "few": "z {n} ocenionych",
   "many": "z {n} ocenionych",
   "other": "z {n} ocenionego"
  },
  "{n} added": {
   "one": "Dodano: {n}",
   "few": "Dodano: {n}",
   "many": "Dodano: {n}",
   "other": "Dodano: {n}"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} karta jest na dysku, który nie jest teraz podłączony.",
   "few": "{n} karty są na dyskach, które nie są teraz podłączone.",
   "many": "{n} kart jest na dyskach, które nie są teraz podłączone.",
   "other": "{n} karty jest na dyskach, które nie są teraz podłączone."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} karta wskazuje na plik, który już nie istnieje",
   "few": "{n} karty wskazują na pliki, które już nie istnieją",
   "many": "{n} kart wskazuje na pliki, które już nie istnieją",
   "other": "{n} karty wskazuje na pliki, które już nie istnieją"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} karta zostanie przeniesiona do Ostatnio usuniętych, skąd możesz ją przywrócić w ciągu 30 dni. Pliki na Twoich dyskach nie są ruszane.",
   "few": "{n} karty zostaną przeniesione do Ostatnio usuniętych, skąd możesz je przywrócić w ciągu 30 dni. Pliki na Twoich dyskach nie są ruszane.",
   "many": "{n} kart zostanie przeniesionych do Ostatnio usuniętych, skąd możesz je przywrócić w ciągu 30 dni. Pliki na Twoich dyskach nie są ruszane.",
   "other": "{n} karty zostanie przeniesione do Ostatnio usuniętych, skąd możesz je przywrócić w ciągu 30 dni. Pliki na Twoich dyskach nie są ruszane."
  },
  "{n} cards with missing files": {
   "one": "{n} karta z brakującym plikiem",
   "few": "{n} karty z brakującymi plikami",
   "many": "{n} kart z brakującymi plikami",
   "other": "{n} karty z brakującymi plikami"
  },
  "{n} chars": {
   "one": "{n} znak",
   "few": "{n} znaki",
   "many": "{n} znaków",
   "other": "{n} znaku"
  },
  "{n} collections": {
   "one": "{n} kolekcja",
   "few": "{n} kolekcje",
   "many": "{n} kolekcji",
   "other": "{n} kolekcji"
  },
  "{n} days": {
   "one": "{n} dzień",
   "few": "{n} dni",
   "many": "{n} dni",
   "other": "{n} dnia"
  },
  "{n} drives offline": {
   "one": "{n} dysk offline",
   "few": "{n} dyski offline",
   "many": "{n} dysków offline",
   "other": "{n} dysku offline"
  },
  "{n} duplicate groups found": {
   "one": "Znaleziono {n} grupę duplikatów",
   "few": "Znaleziono {n} grupy duplikatów",
   "many": "Znaleziono {n} grup duplikatów",
   "other": "Znaleziono {n} grupy duplikatów"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} wpis wskazuje na plik, który już nie istnieje (na przykład ścieżka bez litery dysku). W każdym przypadku inna karta tego samego filmu wskazuje na prawdziwy plik i zostaje zachowana. Pliki na Twoich dyskach nie są ruszane.",
   "few": "{n} wpisy wskazują na pliki, które już nie istnieją (na przykład ścieżka bez litery dysku). W każdym przypadku inna karta tego samego filmu wskazuje na prawdziwy plik i zostaje zachowana. Pliki na Twoich dyskach nie są ruszane.",
   "many": "{n} wpisów wskazuje na pliki, które już nie istnieją (na przykład ścieżka bez litery dysku). W każdym przypadku inna karta tego samego filmu wskazuje na prawdziwy plik i zostaje zachowana. Pliki na Twoich dyskach nie są ruszane.",
   "other": "{n} wpisu wskazuje na pliki, które już nie istnieją (na przykład ścieżka bez litery dysku). W każdym przypadku inna karta tego samego filmu wskazuje na prawdziwy plik i zostaje zachowana. Pliki na Twoich dyskach nie są ruszane."
  },
  "{n} episodes": {
   "one": "{n} odcinek",
   "few": "{n} odcinki",
   "many": "{n} odcinków",
   "other": "{n} odcinka"
  },
  "{n} file names have": {
   "one": "{n} nazwa pliku ma",
   "few": "{n} nazwy plików mają",
   "many": "{n} nazw plików ma",
   "other": "{n} nazwy pliku ma"
  },
  "{n} files": {
   "one": "{n} plik",
   "few": "{n} pliki",
   "many": "{n} plików",
   "other": "{n} pliku"
  },
  "{n} files are": {
   "one": "{n} plik jest",
   "few": "{n} pliki są",
   "many": "{n} plików jest",
   "other": "{n} pliku jest"
  },
  "{n} films": {
   "one": "{n} film",
   "few": "{n} filmy",
   "many": "{n} filmów",
   "other": "{n} filmu"
  },
  "{n} folder": {
   "one": "{n} folder",
   "few": "{n} foldery",
   "many": "{n} folderów",
   "other": "{n} folderu"
  },
  "{n} folders": {
   "one": "Foldery: {n}",
   "few": "Foldery: {n}",
   "many": "Foldery: {n}",
   "other": "Foldery: {n}"
  },
  "{n} folders ticked": {
   "one": "Zaznaczono {n} folder",
   "few": "Zaznaczono {n} foldery",
   "many": "Zaznaczono {n} folderów",
   "other": "Zaznaczono {n} folderu"
  },
  "{n} genres": {
   "one": "{n} gatunek",
   "few": "{n} gatunki",
   "many": "{n} gatunków",
   "other": "{n} gatunku"
  },
  "{n} hours": {
   "one": "{n} godzina",
   "few": "{n} godziny",
   "many": "{n} godzin",
   "other": "{n} godziny"
  },
  "{n} months": {
   "one": "{n} miesiąc",
   "few": "{n} miesiące",
   "many": "{n} miesięcy",
   "other": "{n} miesiąca"
  },
  "{n} movies": {
   "one": "{n} film",
   "few": "{n} filmy",
   "many": "{n} filmów",
   "other": "{n} filmu"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} film, średnio ok. 88 min",
   "few": "{n} filmy, średnio ok. 88 min",
   "many": "{n} filmów, średnio ok. 88 min",
   "other": "{n} filmu, średnio ok. 88 min"
  },
  "{n} movies organized": {
   "one": "Uporządkowano {n} film",
   "few": "Uporządkowano {n} filmy",
   "many": "Uporządkowano {n} filmów",
   "other": "Uporządkowano {n} filmu"
  },
  "{n} movies remaining": {
   "one": "Pozostał {n} film",
   "few": "Pozostały {n} filmy",
   "many": "Pozostało {n} filmów",
   "other": "Pozostało {n} filmu"
  },
  "{n} posters cached locally": {
   "one": "{n} plakat w lokalnej pamięci podręcznej",
   "few": "{n} plakaty w lokalnej pamięci podręcznej",
   "many": "{n} plakatów w lokalnej pamięci podręcznej",
   "other": "{n} plakatu w lokalnej pamięci podręcznej"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} plakat w pamięci podręcznej. Czyszczenie usuwa tylko adresy URL — filmy i metadane pozostają.",
   "few": "{n} plakaty w pamięci podręcznej. Czyszczenie usuwa tylko adresy URL — filmy i metadane pozostają.",
   "many": "{n} plakatów w pamięci podręcznej. Czyszczenie usuwa tylko adresy URL — filmy i metadane pozostają.",
   "other": "{n} plakatu w pamięci podręcznej. Czyszczenie usuwa tylko adresy URL — filmy i metadane pozostają."
  },
  "{n} removed": {
   "one": "Usunięto: {n}",
   "few": "Usunięto: {n}",
   "many": "Usunięto: {n}",
   "other": "Usunięto: {n}"
  },
  "{n} titles": {
   "one": "{n} tytuł",
   "few": "{n} tytuły",
   "many": "{n} tytułów",
   "other": "{n} tytułu"
  },
  "{n} titles · real runtimes": {
   "one": "{n} tytuł · rzeczywisty czas trwania",
   "few": "{n} tytuły · rzeczywiste czasy trwania",
   "many": "{n} tytułów · rzeczywiste czasy trwania",
   "other": "{n} tytułu · rzeczywiste czasy trwania"
  },
  "{n} weeks": {
   "one": "{n} tydzień",
   "few": "{n} tygodnie",
   "many": "{n} tygodni",
   "other": "{n} tygodnia"
  },
  "~{n} years old": {
   "one": "ok. {n} rok",
   "few": "ok. {n} lata",
   "many": "ok. {n} lat",
   "other": "ok. {n} roku"
  },
  "{n} actors": {
   "one": "{n} aktor",
   "few": "{n} aktorów",
   "many": "{n} aktorów",
   "other": "{n} aktora"
  },
  "in {n} movies": {
   "one": "w {n} filmie",
   "few": "w {n} filmach",
   "many": "w {n} filmach",
   "other": "w {n} filmu"
  },
  "{n} cards waiting": {
   "one": "{n} karta czeka",
   "few": "{n} karty czekają",
   "many": "{n} kart czeka",
   "other": "{n} karty czeka"
  },
  "{n} drives": {
   "one": "{n} dysk",
   "few": "{n} dyski",
   "many": "{n} dysków",
   "other": "{n} dysku"
  }
 },
 "nl": {
  "\"{title}\" now has {n} parts": {
   "one": "“{title}” heeft nu {n} deel",
   "other": "“{title}” heeft nu {n} delen"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "De {n} film met TMDB-gegevens heeft castinformatie.",
   "other": "Alle {n} films met TMDB-gegevens hebben castinformatie."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "De {n} film met TMDB-gegevens heeft genre-informatie.",
   "other": "Alle {n} films met TMDB-gegevens hebben genre-informatie."
  },
  "Appears in {n} films in your library": {
   "one": "Komt voor in {n} film in je bibliotheek",
   "other": "Komt voor in {n} films in je bibliotheek"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "{n} nieuwe titel automatisch matchen met TMDB…",
   "other": "{n} nieuwe titels automatisch matchen met TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Cast opgehaald voor {n} film",
   "other": "Cast opgehaald voor {n} films"
  },
  "Clear All Posters ({n})": {
   "one": "Poster wissen ({n})",
   "other": "Alle posters wissen ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Regisseerde {n} film in je bibliotheek",
   "other": "Regisseerde {n} films in je bibliotheek"
  },
  "Exporting {n} movies as PDF": {
   "one": "{n} film exporteren als PDF",
   "other": "{n} films exporteren als PDF"
  },
  "Folders skipped: {n}": {
   "one": "Overgeslagen map: {n}",
   "other": "Overgeslagen mappen: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "{n} videobestand gevonden in {s}s!",
   "other": "{n} videobestanden gevonden in {s}s!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Volledige effecten, lichter boven {n} titel",
   "other": "Volledige effecten, lichter boven {n} titels"
  },
  "Genres fetched for {n} movies": {
   "one": "Genres opgehaald voor {n} film",
   "other": "Genres opgehaald voor {n} films"
  },
  "Longest ({n} chars)": {
   "one": "Langste ({n} teken)",
   "other": "Langste ({n} tekens)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "{n} meerdelige titel samengevoegd tot één kaart",
   "other": "{n} meerdelige titels samengevoegd tot losse kaarten"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Voeg na elke drie posters een “Binnenkort”-kaart toe voor de {n} titel die deze week is toegevoegd",
   "other": "Voeg na elke drie posters een “Binnenkort”-kaart toe voor de {n} titels die deze week zijn toegevoegd"
  },
  "Moved {n} titles to {label}": {
   "one": "{n} titel verplaatst naar {label}",
   "other": "{n} titels verplaatst naar {label}"
  },
  "Only {n} movies": {
   "one": "Slechts {n} film",
   "other": "Slechts {n} films"
  },
  "Remove all {n}": {
   "one": "{n} verwijderen",
   "other": "Alle {n} verwijderen"
  },
  "Remove {n} entries": {
   "one": "{n} item verwijderen",
   "other": "{n} items verwijderen"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} defect item verwijderd. Je kunt het 30 dagen lang terughalen via Onlangs verwijderd.",
   "other": "{n} defecte items verwijderd. Je kunt ze 30 dagen lang terughalen via Onlangs verwijderd."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "{n} kaart verwijderd. Je kunt hem 30 dagen lang terughalen via Onlangs verwijderd.",
   "other": "{n} kaarten verwijderd. Je kunt ze 30 dagen lang terughalen via Onlangs verwijderd."
  },
  "Removed {n} titles from your library": {
   "one": "{n} titel uit je bibliotheek verwijderd",
   "other": "{n} titels uit je bibliotheek verwijderd"
  },
  "Renamed files: {n}": {
   "one": "Hernoemd bestand: {n}",
   "other": "Hernoemde bestanden: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Kortste ({n} teken)",
   "other": "Kortste ({n} tekens)"
  },
  "Show all {n} movies": {
   "one": "Toon de {n} film",
   "other": "Toon alle {n} films"
  },
  "Split into {n} separate cards": {
   "one": "Splitsen in {n} aparte kaart",
   "other": "Splitsen in {n} aparte kaarten"
  },
  "Start · {n} posters": {
   "one": "Start · {n} poster",
   "other": "Start · {n} posters"
  },
  "Together in {n} films in your library": {
   "one": "Samen in {n} film in je bibliotheek",
   "other": "Samen in {n} films in je bibliotheek"
  },
  "from {n} rated": {
   "one": "van {n} beoordeeld",
   "other": "van {n} beoordeeld"
  },
  "{n} added": {
   "one": "{n} toegevoegd",
   "other": "{n} toegevoegd"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} kaart staat op een schijf die nu niet is aangesloten.",
   "other": "{n} kaarten staan op schijven die nu niet zijn aangesloten."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} kaart verwijst naar een bestand dat niet meer bestaat",
   "other": "{n} kaarten verwijzen naar bestanden die niet meer bestaan"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} kaart wordt verplaatst naar Onlangs verwijderd, waar je hem 30 dagen kunt terughalen. Er worden geen bestanden op je schijven aangeraakt.",
   "other": "{n} kaarten worden verplaatst naar Onlangs verwijderd, waar je ze 30 dagen kunt terughalen. Er worden geen bestanden op je schijven aangeraakt."
  },
  "{n} cards with missing files": {
   "one": "{n} kaart met ontbrekend bestand",
   "other": "{n} kaarten met ontbrekende bestanden"
  },
  "{n} chars": {
   "one": "{n} teken",
   "other": "{n} tekens"
  },
  "{n} collections": {
   "one": "{n} collectie",
   "other": "{n} collecties"
  },
  "{n} days": {
   "one": "{n} dag",
   "other": "{n} dagen"
  },
  "{n} drives offline": {
   "one": "{n} schijf offline",
   "other": "{n} schijven offline"
  },
  "{n} duplicate groups found": {
   "one": "{n} groep duplicaten gevonden",
   "other": "{n} groepen duplicaten gevonden"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} item verwijst naar een bestand dat niet meer bestaat (bijvoorbeeld een pad zonder stationsletter). In elk geval verwijst een andere kaart voor dezelfde film naar het echte bestand en blijft die behouden. Er worden geen bestanden op je schijven aangeraakt.",
   "other": "{n} items verwijzen naar bestanden die niet meer bestaan (bijvoorbeeld een pad zonder stationsletter). In elk geval verwijst een andere kaart voor dezelfde film naar het echte bestand en blijft die behouden. Er worden geen bestanden op je schijven aangeraakt."
  },
  "{n} episodes": {
   "one": "{n} aflevering",
   "other": "{n} afleveringen"
  },
  "{n} file names have": {
   "one": "{n} bestandsnaam heeft",
   "other": "{n} bestandsnamen hebben"
  },
  "{n} files": {
   "one": "{n} bestand",
   "other": "{n} bestanden"
  },
  "{n} files are": {
   "one": "{n} bestand is",
   "other": "{n} bestanden zijn"
  },
  "{n} films": {
   "one": "{n} film",
   "other": "{n} films"
  },
  "{n} folder": {
   "one": "{n} map",
   "other": "{n} mappen"
  },
  "{n} folders": {
   "one": "{n} map",
   "other": "{n} mappen"
  },
  "{n} folders ticked": {
   "one": "{n} map aangevinkt",
   "other": "{n} mappen aangevinkt"
  },
  "{n} genres": {
   "one": "{n} genre",
   "other": "{n} genres"
  },
  "{n} hours": {
   "one": "{n} uur",
   "other": "{n} uur"
  },
  "{n} months": {
   "one": "{n} maand",
   "other": "{n} maanden"
  },
  "{n} movies": {
   "one": "{n} film",
   "other": "{n} films"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} film van gemiddeld ~88 min",
   "other": "{n} films van gemiddeld ~88 min"
  },
  "{n} movies organized": {
   "one": "{n} film georganiseerd",
   "other": "{n} films georganiseerd"
  },
  "{n} movies remaining": {
   "one": "nog {n} film",
   "other": "nog {n} films"
  },
  "{n} posters cached locally": {
   "one": "{n} poster lokaal in cache",
   "other": "{n} posters lokaal in cache"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} poster in cache. Wissen verwijdert alleen URL's — films en metadata blijven behouden.",
   "other": "{n} posters in cache. Wissen verwijdert alleen URL's — films en metadata blijven behouden."
  },
  "{n} removed": {
   "one": "{n} verwijderd",
   "other": "{n} verwijderd"
  },
  "{n} titles": {
   "one": "{n} titel",
   "other": "{n} titels"
  },
  "{n} titles · real runtimes": {
   "one": "{n} titel · echte speelduur",
   "other": "{n} titels · echte speelduren"
  },
  "{n} weeks": {
   "one": "{n} week",
   "other": "{n} weken"
  },
  "~{n} years old": {
   "one": "~{n} jaar oud",
   "other": "~{n} jaar oud"
  },
  "{n} actors": {
   "one": "{n} acteur",
   "other": "{n} acteurs"
  },
  "in {n} movies": {
   "one": "in {n} film",
   "other": "in {n} films"
  },
  "{n} cards waiting": {
   "one": "{n} kaart wacht",
   "other": "{n} kaarten wachten"
  },
  "{n} drives": {
   "one": "{n} schijf",
   "other": "{n} schijven"
  }
 },
 "ru": {
  "\"{title}\" now has {n} parts": {
   "one": "«{title}» теперь содержит {n} часть",
   "few": "«{title}» теперь содержит {n} части",
   "many": "«{title}» теперь содержит {n} частей",
   "other": "«{title}» теперь содержит {n} части"
  },
  "All {n} movies with TMDB data have cast info.": {
   "one": "Во всем {n} фильме с данными TMDB есть информация об актерах.",
   "few": "Во всех {n} фильмах с данными TMDB есть информация об актерах.",
   "many": "Во всех {n} фильмах с данными TMDB есть информация об актерах.",
   "other": "Во всех {n} фильмах с данными TMDB есть информация об актерах."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "Во всем {n} фильме с данными TMDB есть информация о жанрах.",
   "few": "Во всех {n} фильмах с данными TMDB есть информация о жанрах.",
   "many": "Во всех {n} фильмах с данными TMDB есть информация о жанрах.",
   "other": "Во всех {n} фильмах с данными TMDB есть информация о жанрах."
  },
  "Appears in {n} films in your library": {
   "one": "Встречается в {n} фильме в вашей библиотеке",
   "few": "Встречается в {n} фильмах в вашей библиотеке",
   "many": "Встречается в {n} фильмах в вашей библиотеке",
   "other": "Встречается в {n} фильмах в вашей библиотеке"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Автоматическое сопоставление {n} нового названия с TMDB…",
   "few": "Автоматическое сопоставление {n} новых названий с TMDB…",
   "many": "Автоматическое сопоставление {n} новых названий с TMDB…",
   "other": "Автоматическое сопоставление {n} нового названия с TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Актерский состав получен для {n} фильма",
   "few": "Актерский состав получен для {n} фильмов",
   "many": "Актерский состав получен для {n} фильмов",
   "other": "Актерский состав получен для {n} фильма"
  },
  "Clear All Posters ({n})": {
   "one": "Очистить все постеры ({n})",
   "few": "Очистить все постеры ({n})",
   "many": "Очистить все постеры ({n})",
   "other": "Очистить все постеры ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Режиссерских работ в вашей библиотеке: {n}",
   "few": "Режиссерских работ в вашей библиотеке: {n}",
   "many": "Режиссерских работ в вашей библиотеке: {n}",
   "other": "Режиссерских работ в вашей библиотеке: {n}"
  },
  "Exporting {n} movies as PDF": {
   "one": "Экспорт {n} фильма в PDF",
   "few": "Экспорт {n} фильмов в PDF",
   "many": "Экспорт {n} фильмов в PDF",
   "other": "Экспорт {n} фильма в PDF"
  },
  "Folders skipped: {n}": {
   "one": "Пропущено папок: {n}",
   "few": "Пропущено папок: {n}",
   "many": "Пропущено папок: {n}",
   "other": "Пропущено папок: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "Найден {n} видеофайл за {s} с!",
   "few": "Найдено {n} видеофайла за {s} с!",
   "many": "Найдено {n} видеофайлов за {s} с!",
   "other": "Найдено {n} видеофайла за {s} с!"
  },
  "Full effects, lighter above {n} titles": {
   "one": "Все эффекты, упрощенный режим — если названий больше {n}",
   "few": "Все эффекты, упрощенный режим — если названий больше {n}",
   "many": "Все эффекты, упрощенный режим — если названий больше {n}",
   "other": "Все эффекты, упрощенный режим — если названий больше {n}"
  },
  "Genres fetched for {n} movies": {
   "one": "Жанры получены для {n} фильма",
   "few": "Жанры получены для {n} фильмов",
   "many": "Жанры получены для {n} фильмов",
   "other": "Жанры получены для {n} фильма"
  },
  "Longest ({n} chars)": {
   "one": "Самое длинное ({n} символ)",
   "few": "Самое длинное ({n} символа)",
   "many": "Самое длинное ({n} символов)",
   "other": "Самое длинное ({n} символа)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "Объединено в одну карточку многочастных названий: {n}",
   "few": "Объединено в одну карточку многочастных названий: {n}",
   "many": "Объединено в одну карточку многочастных названий: {n}",
   "other": "Объединено в одну карточку многочастных названий: {n}"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Добавлять карточку «Скоро» для {n} названия, добавленного на этой неделе, после каждых трех постеров",
   "few": "Добавлять карточку «Скоро» для {n} названий, добавленных на этой неделе, после каждых трех постеров",
   "many": "Добавлять карточку «Скоро» для {n} названий, добавленных на этой неделе, после каждых трех постеров",
   "other": "Добавлять карточку «Скоро» для {n} названия, добавленного на этой неделе, после каждых трех постеров"
  },
  "Moved {n} titles to {label}": {
   "one": "Перемещено в {label}: {n} название",
   "few": "Перемещено в {label}: {n} названия",
   "many": "Перемещено в {label}: {n} названий",
   "other": "Перемещено в {label}: {n} названия"
  },
  "Only {n} movies": {
   "one": "Только {n} фильм",
   "few": "Только {n} фильма",
   "many": "Только {n} фильмов",
   "other": "Только {n} фильма"
  },
  "Remove all {n}": {
   "one": "Удалить все ({n})",
   "few": "Удалить все ({n})",
   "many": "Удалить все ({n})",
   "other": "Удалить все ({n})"
  },
  "Remove {n} entries": {
   "one": "Удалить {n} запись",
   "few": "Удалить {n} записи",
   "many": "Удалить {n} записей",
   "other": "Удалить {n} записи"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Удалена {n} поврежденная запись. Вы можете вернуть ее из раздела «Недавно удаленные» в течение 30 дней.",
   "few": "Удалены {n} поврежденные записи. Вы можете вернуть их из раздела «Недавно удаленные» в течение 30 дней.",
   "many": "Удалено {n} поврежденных записей. Вы можете вернуть их из раздела «Недавно удаленные» в течение 30 дней.",
   "other": "Удалено {n} поврежденной записи. Вы можете вернуть их из раздела «Недавно удаленные» в течение 30 дней."
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "one": "Удалена {n} карточка. Вы можете вернуть ее из раздела «Недавно удаленные» в течение 30 дней.",
   "few": "Удалены {n} карточки. Вы можете вернуть их из раздела «Недавно удаленные» в течение 30 дней.",
   "many": "Удалено {n} карточек. Вы можете вернуть их из раздела «Недавно удаленные» в течение 30 дней.",
   "other": "Удалено {n} карточки. Вы можете вернуть их из раздела «Недавно удаленные» в течение 30 дней."
  },
  "Removed {n} titles from your library": {
   "one": "Из вашей библиотеки удалено: {n} название",
   "few": "Из вашей библиотеки удалено: {n} названия",
   "many": "Из вашей библиотеки удалено: {n} названий",
   "other": "Из вашей библиотеки удалено: {n} названия"
  },
  "Renamed files: {n}": {
   "one": "Переименовано файлов: {n}",
   "few": "Переименовано файлов: {n}",
   "many": "Переименовано файлов: {n}",
   "other": "Переименовано файлов: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Самое короткое ({n} символ)",
   "few": "Самое короткое ({n} символа)",
   "many": "Самое короткое ({n} символов)",
   "other": "Самое короткое ({n} символа)"
  },
  "Show all {n} movies": {
   "one": "Показать {n} фильм",
   "few": "Показать все {n} фильма",
   "many": "Показать все {n} фильмов",
   "other": "Показать все {n} фильма"
  },
  "Split into {n} separate cards": {
   "one": "Разделить на {n} отдельную карточку",
   "few": "Разделить на {n} отдельные карточки",
   "many": "Разделить на {n} отдельных карточек",
   "other": "Разделить на {n} отдельной карточки"
  },
  "Start · {n} posters": {
   "one": "Старт · {n} постер",
   "few": "Старт · {n} постера",
   "many": "Старт · {n} постеров",
   "other": "Старт · {n} постера"
  },
  "Together in {n} films in your library": {
   "one": "Вместе в {n} фильме в вашей библиотеке",
   "few": "Вместе в {n} фильмах в вашей библиотеке",
   "many": "Вместе в {n} фильмах в вашей библиотеке",
   "other": "Вместе в {n} фильмах в вашей библиотеке"
  },
  "from {n} rated": {
   "one": "из {n} оцененного",
   "few": "из {n} оцененных",
   "many": "из {n} оцененных",
   "other": "из {n} оцененного"
  },
  "{n} added": {
   "one": "Добавлено: {n}",
   "few": "Добавлено: {n}",
   "many": "Добавлено: {n}",
   "other": "Добавлено: {n}"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "one": "{n} карточка находится на диске, который сейчас не подключен.",
   "few": "{n} карточки находятся на дисках, которые сейчас не подключены.",
   "many": "{n} карточек находятся на дисках, которые сейчас не подключены.",
   "other": "{n} карточки находятся на дисках, которые сейчас не подключены."
  },
  "{n} cards point at files that no longer exist": {
   "one": "{n} карточка указывает на файл, которого больше нет",
   "few": "{n} карточки указывают на файлы, которых больше нет",
   "many": "{n} карточек указывают на файлы, которых больше нет",
   "other": "{n} карточки указывают на файлы, которых больше нет"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "one": "{n} карточка будет перемещена в «Недавно удаленные», откуда вы сможете вернуть ее в течение 30 дней. Файлы на ваших дисках не затрагиваются.",
   "few": "{n} карточки будут перемещены в «Недавно удаленные», откуда вы сможете вернуть их в течение 30 дней. Файлы на ваших дисках не затрагиваются.",
   "many": "{n} карточек будут перемещены в «Недавно удаленные», откуда вы сможете вернуть их в течение 30 дней. Файлы на ваших дисках не затрагиваются.",
   "other": "{n} карточки будут перемещены в «Недавно удаленные», откуда вы сможете вернуть их в течение 30 дней. Файлы на ваших дисках не затрагиваются."
  },
  "{n} cards with missing files": {
   "one": "{n} карточка с отсутствующим файлом",
   "few": "{n} карточки с отсутствующими файлами",
   "many": "{n} карточек с отсутствующими файлами",
   "other": "{n} карточки с отсутствующими файлами"
  },
  "{n} chars": {
   "one": "{n} символ",
   "few": "{n} символа",
   "many": "{n} символов",
   "other": "{n} символа"
  },
  "{n} collections": {
   "one": "{n} коллекция",
   "few": "{n} коллекции",
   "many": "{n} коллекций",
   "other": "{n} коллекции"
  },
  "{n} days": {
   "one": "{n} день",
   "few": "{n} дня",
   "many": "{n} дней",
   "other": "{n} дня"
  },
  "{n} drives offline": {
   "one": "{n} диск отключен",
   "few": "{n} диска отключены",
   "many": "{n} дисков отключены",
   "other": "{n} диска отключены"
  },
  "{n} duplicate groups found": {
   "one": "Найдена {n} группа дубликатов",
   "few": "Найдены {n} группы дубликатов",
   "many": "Найдено {n} групп дубликатов",
   "other": "Найдено {n} группы дубликатов"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "one": "{n} запись указывает на файл, которого больше не существует (например, путь без буквы диска). В каждом случае другая карточка того же фильма указывает на настоящий файл и сохраняется. Файлы на ваших дисках не затрагиваются.",
   "few": "{n} записи указывают на файлы, которых больше не существует (например, путь без буквы диска). В каждом случае другая карточка того же фильма указывает на настоящий файл и сохраняется. Файлы на ваших дисках не затрагиваются.",
   "many": "{n} записей указывают на файлы, которых больше не существует (например, путь без буквы диска). В каждом случае другая карточка того же фильма указывает на настоящий файл и сохраняется. Файлы на ваших дисках не затрагиваются.",
   "other": "{n} записи указывают на файлы, которых больше не существует (например, путь без буквы диска). В каждом случае другая карточка того же фильма указывает на настоящий файл и сохраняется. Файлы на ваших дисках не затрагиваются."
  },
  "{n} episodes": {
   "one": "{n} серия",
   "few": "{n} серии",
   "many": "{n} серий",
   "other": "{n} серии"
  },
  "{n} file names have": {
   "one": "{n} название файла имеет",
   "few": "{n} названия файлов имеют",
   "many": "{n} названий файлов имеют",
   "other": "{n} названия файлов имеют"
  },
  "{n} files": {
   "one": "{n} файл",
   "few": "{n} файла",
   "many": "{n} файлов",
   "other": "{n} файла"
  },
  "{n} files are": {
   "one": "{n} файл является",
   "few": "{n} файла являются",
   "many": "{n} файлов являются",
   "other": "{n} файла являются"
  },
  "{n} films": {
   "one": "{n} фильм",
   "few": "{n} фильма",
   "many": "{n} фильмов",
   "other": "{n} фильма"
  },
  "{n} folder": {
   "one": "{n} папка",
   "few": "{n} папки",
   "many": "{n} папок",
   "other": "{n} папки"
  },
  "{n} folders": {
   "one": "{n} папка",
   "few": "{n} папки",
   "many": "{n} папок",
   "other": "{n} папки"
  },
  "{n} folders ticked": {
   "one": "{n} папка отмечена",
   "few": "{n} папки отмечены",
   "many": "{n} папок отмечено",
   "other": "{n} папки отмечено"
  },
  "{n} genres": {
   "one": "{n} жанр",
   "few": "{n} жанра",
   "many": "{n} жанров",
   "other": "{n} жанра"
  },
  "{n} hours": {
   "one": "{n} час",
   "few": "{n} часа",
   "many": "{n} часов",
   "other": "{n} часа"
  },
  "{n} months": {
   "one": "{n} месяц",
   "few": "{n} месяца",
   "many": "{n} месяцев",
   "other": "{n} месяца"
  },
  "{n} movies": {
   "one": "{n} фильм",
   "few": "{n} фильма",
   "many": "{n} фильмов",
   "other": "{n} фильма"
  },
  "{n} movies at ~88 min avg": {
   "one": "{n} фильм, в среднем ~88 мин",
   "few": "{n} фильма, в среднем ~88 мин",
   "many": "{n} фильмов, в среднем ~88 мин",
   "other": "{n} фильма, в среднем ~88 мин"
  },
  "{n} movies organized": {
   "one": "{n} фильм упорядочен",
   "few": "{n} фильма упорядочены",
   "many": "{n} фильмов упорядочено",
   "other": "{n} фильма упорядочено"
  },
  "{n} movies remaining": {
   "one": "Осталось фильмов: {n}",
   "few": "Осталось фильмов: {n}",
   "many": "Осталось фильмов: {n}",
   "other": "Осталось фильмов: {n}"
  },
  "{n} posters cached locally": {
   "one": "{n} постер сохранен локально",
   "few": "{n} постера сохранены локально",
   "many": "{n} постеров сохранено локально",
   "other": "{n} постера сохранено локально"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "В кэше {n} постер. Очистка удалит только URL — фильмы и метаданные останутся.",
   "few": "В кэше {n} постера. Очистка удалит только URL — фильмы и метаданные останутся.",
   "many": "В кэше {n} постеров. Очистка удалит только URL — фильмы и метаданные останутся.",
   "other": "В кэше {n} постера. Очистка удалит только URL — фильмы и метаданные останутся."
  },
  "{n} removed": {
   "one": "Удалено: {n}",
   "few": "Удалено: {n}",
   "many": "Удалено: {n}",
   "other": "Удалено: {n}"
  },
  "{n} titles": {
   "one": "{n} название",
   "few": "{n} названия",
   "many": "{n} названий",
   "other": "{n} названия"
  },
  "{n} titles · real runtimes": {
   "one": "{n} название · реальная длительность",
   "few": "{n} названия · реальная длительность",
   "many": "{n} названий · реальная длительность",
   "other": "{n} названия · реальная длительность"
  },
  "{n} weeks": {
   "one": "{n} неделя",
   "few": "{n} недели",
   "many": "{n} недель",
   "other": "{n} недели"
  },
  "~{n} years old": {
   "one": "Возраст: ~{n} год",
   "few": "Возраст: ~{n} года",
   "many": "Возраст: ~{n} лет",
   "other": "Возраст: ~{n} года"
  },
  "{n} actors": {
   "one": "{n} актер",
   "few": "{n} актера",
   "many": "{n} актеров",
   "other": "{n} актера"
  },
  "in {n} movies": {
   "one": "в {n} фильме",
   "few": "в {n} фильмах",
   "many": "в {n} фильмах",
   "other": "в {n} фильма"
  },
  "{n} cards waiting": {
   "one": "{n} карточка ожидает",
   "few": "{n} карточки ожидают",
   "many": "{n} карточек ожидают",
   "other": "{n} карточки ожидают"
  },
  "{n} drives": {
   "one": "{n} диск",
   "few": "{n} диска",
   "many": "{n} дисков",
   "other": "{n} диска"
  }
 },
 "zh": {
  "\"{title}\" now has {n} parts": {
   "other": "“{title}”现在共有{n}部"
  },
  "All {n} movies with TMDB data have cast info.": {
   "other": "所有{n}部带有 TMDB 数据的电影都有演员信息。"
  },
  "All {n} movies with TMDB data have genre info.": {
   "other": "所有{n}部带有 TMDB 数据的电影都有类型信息。"
  },
  "Appears in {n} films in your library": {
   "other": "出现在你的媒体库中的{n}部影片里"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "other": "正在通过 TMDB 自动匹配{n}个新标题…"
  },
  "Cast fetched for {n} movies": {
   "other": "已获取{n}部电影的演员阵容"
  },
  "Clear All Posters ({n})": {
   "other": "清除所有海报（{n}）"
  },
  "Directed {n} films in your library": {
   "other": "在你的媒体库中执导了{n}部影片"
  },
  "Exporting {n} movies as PDF": {
   "other": "正在将{n}部电影导出为 PDF"
  },
  "Folders skipped: {n}": {
   "other": "已跳过的文件夹：{n}"
  },
  "Found {n} video files in {s}s!": {
   "other": "在{s}秒内找到{n}个视频文件！"
  },
  "Full effects, lighter above {n} titles": {
   "other": "完整特效，超过{n}个标题时精简"
  },
  "Genres fetched for {n} movies": {
   "other": "已获取{n}部影片的类型"
  },
  "Longest ({n} chars)": {
   "other": "最长（{n}个字符）"
  },
  "Merged {n} multi-part titles into single cards": {
   "other": "已将{n}个多部分标题合并为单张卡片"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "other": "每三张海报后插入一张“即将上线”卡片，用于展示本周添加的{n}个标题"
  },
  "Moved {n} titles to {label}": {
   "other": "已将{n}个标题移动到{label}"
  },
  "Only {n} movies": {
   "other": "仅{n}部电影"
  },
  "Remove all {n}": {
   "other": "移除全部{n}项"
  },
  "Remove {n} entries": {
   "other": "移除{n}条记录"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "other": "已移除{n}条损坏的记录。你可以在 30 天内从“最近删除”中恢复。"
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "other": "已移除{n}张卡片。你可以在 30 天内从“最近删除”中恢复。"
  },
  "Removed {n} titles from your library": {
   "other": "已从你的资料库中移除{n}个标题"
  },
  "Renamed files: {n}": {
   "other": "已重命名文件：{n}"
  },
  "Shortest ({n} chars)": {
   "other": "最短（{n}个字符）"
  },
  "Show all {n} movies": {
   "other": "显示全部{n}部电影"
  },
  "Split into {n} separate cards": {
   "other": "拆分为{n}张独立卡片"
  },
  "Start · {n} posters": {
   "other": "开始 · {n}张海报"
  },
  "Together in {n} films in your library": {
   "other": "共同出现在你库中的{n}部影片里"
  },
  "from {n} rated": {
   "other": "来自{n}个评分"
  },
  "{n} added": {
   "other": "已添加{n}项"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "other": "{n}张卡片位于当前未连接的驱动器上。"
  },
  "{n} cards point at files that no longer exist": {
   "other": "{n}张卡片指向的文件已不存在"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "other": "{n}张卡片将被移至“最近删除”，30 天内你可以将其恢复。你驱动器上的文件不会受到任何影响。"
  },
  "{n} cards with missing files": {
   "other": "{n}张卡片的文件缺失"
  },
  "{n} chars": {
   "other": "{n}个字符"
  },
  "{n} collections": {
   "other": "{n}个合集"
  },
  "{n} days": {
   "other": "{n}天"
  },
  "{n} drives offline": {
   "other": "{n}个磁盘离线"
  },
  "{n} duplicate groups found": {
   "other": "找到{n}组重复项"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "other": "有{n}个条目指向已不存在的文件（例如没有盘符的路径）。在每种情况下，同一部电影的另一张卡片指向真实文件，并会被保留。你驱动器上的文件不会受到任何改动。"
  },
  "{n} episodes": {
   "other": "{n}集"
  },
  "{n} file names have": {
   "other": "{n}个文件名存在"
  },
  "{n} files": {
   "other": "{n}个文件"
  },
  "{n} files are": {
   "other": "{n}个文件为"
  },
  "{n} films": {
   "other": "{n}部电影"
  },
  "{n} folder": {
   "other": "{n}个文件夹"
  },
  "{n} folders": {
   "other": "文件夹：{n}"
  },
  "{n} folders ticked": {
   "other": "已勾选{n}个文件夹"
  },
  "{n} genres": {
   "other": "{n}种类型"
  },
  "{n} hours": {
   "other": "{n}小时"
  },
  "{n} months": {
   "other": "{n}个月"
  },
  "{n} movies": {
   "other": "{n}部电影"
  },
  "{n} movies at ~88 min avg": {
   "other": "{n}部电影，平均约 88 分钟"
  },
  "{n} movies organized": {
   "other": "已整理{n}部电影"
  },
  "{n} movies remaining": {
   "other": "剩余{n}部电影"
  },
  "{n} posters cached locally": {
   "other": "已在本地缓存{n}张海报"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "other": "已缓存{n}张海报。清除只会移除 URL，电影和元数据会保留。"
  },
  "{n} removed": {
   "other": "已移除{n}项"
  },
  "{n} titles": {
   "other": "{n}部影片"
  },
  "{n} titles · real runtimes": {
   "other": "{n}部影视作品·真实片长"
  },
  "{n} weeks": {
   "other": "{n}周"
  },
  "~{n} years old": {
   "other": "约{n}岁"
  },
  "{n} actors": {
   "other": "{n} 位演员"
  },
  "in {n} movies": {
   "other": "来自{n}部电影"
  },
  "{n} cards waiting": {
   "other": "{n}张卡片等待中"
  },
  "{n} drives": {
   "other": "{n}个驱动器"
  }
 },
 "ja": {
  "\"{title}\" now has {n} parts": {
   "other": "「{title}」は{n}パートになりました"
  },
  "All {n} movies with TMDB data have cast info.": {
   "other": "TMDBデータのある{n}本の映画すべてにキャスト情報があります。"
  },
  "All {n} movies with TMDB data have genre info.": {
   "other": "TMDBデータのある{n}本の映画すべてにジャンル情報があります。"
  },
  "Appears in {n} films in your library": {
   "other": "ライブラリ内の{n}本の作品に出演しています"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "other": "{n}件の新しいタイトルをTMDBで自動照合中…"
  },
  "Cast fetched for {n} movies": {
   "other": "{n}本の映画のキャストを取得しました"
  },
  "Clear All Posters ({n})": {
   "other": "すべてのポスターを消去 ({n})"
  },
  "Directed {n} films in your library": {
   "other": "ライブラリ内の{n}本の作品を監督しています"
  },
  "Exporting {n} movies as PDF": {
   "other": "{n}本の映画をPDFとして書き出し中"
  },
  "Folders skipped: {n}": {
   "other": "スキップしたフォルダ：{n}"
  },
  "Found {n} video files in {s}s!": {
   "other": "{s}秒で{n}個のビデオファイルが見つかりました！"
  },
  "Full effects, lighter above {n} titles": {
   "other": "すべてのエフェクトを使用、{n}タイトルを超えると軽量化"
  },
  "Genres fetched for {n} movies": {
   "other": "{n}本の映画のジャンルを取得しました"
  },
  "Longest ({n} chars)": {
   "other": "最長（{n}文字）"
  },
  "Merged {n} multi-part titles into single cards": {
   "other": "複数パートのタイトル{n}件を1枚のカードに統合しました"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "other": "今週追加された{n}タイトルの「近日公開」カードを、ポスター3枚ごとに挿入します"
  },
  "Moved {n} titles to {label}": {
   "other": "{n}件のタイトルを{label}に移動しました"
  },
  "Only {n} movies": {
   "other": "{n}本の映画のみ"
  },
  "Remove all {n}": {
   "other": "{n}件をすべて削除"
  },
  "Remove {n} entries": {
   "other": "{n}件のエントリを削除"
  },
  "Removed {n} broken entries. You can bring them back from Recently Deleted for 30 days.": {
   "other": "壊れたエントリ{n}件を削除しました。30日以内であれば「最近削除した項目」から元に戻せます。"
  },
  "Removed {n} cards. You can bring them back from Recently Deleted for 30 days.": {
   "other": "カード{n}枚を削除しました。30日以内であれば「最近削除した項目」から元に戻せます。"
  },
  "Removed {n} titles from your library": {
   "other": "ライブラリから{n}件のタイトルを削除しました"
  },
  "Renamed files: {n}": {
   "other": "名前を変更したファイル：{n}"
  },
  "Shortest ({n} chars)": {
   "other": "最短（{n}文字）"
  },
  "Show all {n} movies": {
   "other": "{n}本の映画をすべて表示"
  },
  "Split into {n} separate cards": {
   "other": "{n}枚の個別カードに分割"
  },
  "Start · {n} posters": {
   "other": "開始 · ポスター{n}枚"
  },
  "Together in {n} films in your library": {
   "other": "ライブラリ内の{n}本の作品で共演"
  },
  "from {n} rated": {
   "other": "評価済み{n}件中"
  },
  "{n} added": {
   "other": "{n}件追加"
  },
  "{n} cards are on drives that aren't connected right now.": {
   "other": "{n}枚のカードが、現在接続されていないドライブにあります。"
  },
  "{n} cards point at files that no longer exist": {
   "other": "{n}枚のカードが、存在しなくなったファイルを指しています"
  },
  "{n} cards will be moved to Recently Deleted, where you can bring them back for 30 days. No files on your drives are touched.": {
   "other": "カード{n}枚を「最近削除した項目」に移動します。30日以内であれば元に戻せます。ドライブ上のファイルには一切変更を加えません。"
  },
  "{n} cards with missing files": {
   "other": "ファイルが見つからないカード{n}枚"
  },
  "{n} chars": {
   "other": "{n}文字"
  },
  "{n} collections": {
   "other": "{n}個のコレクション"
  },
  "{n} days": {
   "other": "{n}日"
  },
  "{n} drives offline": {
   "other": "{n}台のドライブがオフライン"
  },
  "{n} duplicate groups found": {
   "other": "重複グループが{n}件見つかりました"
  },
  "{n} entries point at files that no longer exist (for example a path with no drive letter). In each case another card for the same movie points at the real file and is kept. No files on your drives are touched.": {
   "other": "{n}件のエントリが、存在しなくなったファイル（例：ドライブ文字のないパス）を指しています。いずれの場合も、同じ映画の別のカードが実際のファイルを指しており、そちらは残ります。ドライブ上のファイルには一切変更を加えません。"
  },
  "{n} episodes": {
   "other": "{n}エピソード"
  },
  "{n} file names have": {
   "other": "{n}個のファイル名に"
  },
  "{n} files": {
   "other": "{n}個のファイル"
  },
  "{n} files are": {
   "other": "{n}個のファイルが"
  },
  "{n} films": {
   "other": "{n}作品"
  },
  "{n} folder": {
   "other": "{n}個のフォルダ"
  },
  "{n} folders": {
   "other": "{n}個のフォルダ"
  },
  "{n} folders ticked": {
   "other": "{n}個のフォルダを選択中"
  },
  "{n} genres": {
   "other": "{n}ジャンル"
  },
  "{n} hours": {
   "other": "{n}時間"
  },
  "{n} months": {
   "other": "{n}か月"
  },
  "{n} movies": {
   "other": "{n}本の映画"
  },
  "{n} movies at ~88 min avg": {
   "other": "平均約88分の映画{n}本"
  },
  "{n} movies organized": {
   "other": "{n}本の映画を整理済み"
  },
  "{n} movies remaining": {
   "other": "残り{n}本の映画"
  },
  "{n} posters cached locally": {
   "other": "{n}枚のポスターをローカルにキャッシュ済み"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "other": "{n}枚のポスターをキャッシュ済み。消去してもURLが削除されるだけで、映画とメタデータは残ります。"
  },
  "{n} removed": {
   "other": "{n}件削除"
  },
  "{n} titles": {
   "other": "{n}タイトル"
  },
  "{n} titles · real runtimes": {
   "other": "{n}タイトル · 実際の上映時間"
  },
  "{n} weeks": {
   "other": "{n}週間"
  },
  "~{n} years old": {
   "other": "約{n}年前"
  },
  "{n} actors": {
   "other": "{n}人の俳優"
  },
  "in {n} movies": {
   "other": "{n}本の映画"
  },
  "{n} cards waiting": {
   "other": "{n}枚のカードが待機中"
  },
  "{n} drives": {
   "other": "{n}台のドライブ"
  }
 }
};
export default plurals;
