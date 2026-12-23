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
  }
 }
};
export default plurals;
