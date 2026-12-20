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
  "Folders skipped: {n}": {
   "one": "Folder skipped: {n}",
   "other": "Folders skipped: {n}"
  },
  "Found {n} video files in {s}s!": {
   "one": "Found {n} video file in {s}!",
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
  "from {n} rated": {
   "one": "from {n} rated",
   "other": "from {n} rated"
  },
  "{n} days": {
   "one": "{n} day",
   "other": "{n} days"
  },
  "{n} drives": {
   "one": "{n} drive",
   "other": "{n} drives"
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
  "{n} folder": {
   "one": "{n} folder",
   "other": "{n} folders"
  },
  "{n} folders": {
   "one": "{n} folder",
   "other": "{n} folders"
  },
  "{n} genres": {
   "one": "{n} genre",
   "other": "{n} genres"
  },
  "{n} in the last 7 days": {
   "one": "{n} in the last 7 days",
   "other": "{n} in the last 7 days"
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
   "one": "{n} title · real runtimes",
   "other": "{n} titles · real runtimes"
  },
  "{n}% of your rated movies are 7+": {
   "one": "{n}% of your rated movie is 7+",
   "other": "{n}% of your rated movies are 7+"
  },
  "{n}% real runtimes": {
   "one": "{n}% real runtime",
   "other": "{n}% real runtimes"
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
  "Clear All Posters ({n})": {
   "one": "Alle Poster löschen ({n})",
   "other": "Alle Poster löschen ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Regie bei {n} Film in deiner Bibliothek",
   "other": "Regie bei {n} Filmen in deiner Bibliothek"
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
  "Longest ({n} chars)": {
   "one": "Längster Titel ({n} Zeichen)",
   "other": "Längster Titel ({n} Zeichen)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "{n} Mehrteiler zu einer Karte vereint",
   "other": "{n} Mehrteiler zu einzelnen Karten vereint"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Füge nach je drei Postern eine \"Demnächst\"-Karte für den {n} Titel dieser Woche hinzu",
   "other": "Füge nach je drei Postern eine \"Demnächst\"-Karte für die {n} Titel dieser Woche hinzu"
  },
  "Moved {n} titles to {label}": {
   "one": "{n} Titel nach {label} verschoben",
   "other": "{n} Titel nach {label} verschoben"
  },
  "Removed {n} titles from your library": {
   "one": "{n} Titel aus deiner Bibliothek entfernt",
   "other": "{n} Titel aus deiner Bibliothek entfernt"
  },
  "Renamed files: {n}": {
   "one": "Umbenannte Datei: {n}",
   "other": "Umbenannte Dateien: {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Kürzester Titel ({n} Zeichen)",
   "other": "Kürzester Titel ({n} Zeichen)"
  },
  "Show all {n} movies": {
   "one": "Alle {n} Filme anzeigen",
   "other": "Alle {n} Filme anzeigen"
  },
  "Split into {n} separate cards": {
   "one": "In {n} einzelne Karte aufgeteilt",
   "other": "In {n} einzelne Karten aufgeteilt"
  },
  "Start · {n} posters": {
   "one": "Start · {n} Poster",
   "other": "Start · {n} Poster"
  },
  "Together in {n} films in your library": {
   "one": "Gemeinsam in {n} Film in deiner Bibliothek",
   "other": "Gemeinsam in {n} Filmen in deiner Bibliothek"
  },
  "from {n} rated": {
   "one": "von {n} bewertet",
   "other": "von {n} bewertet"
  },
  "{n} days": {
   "one": "{n} Tag",
   "other": "{n} Tage"
  },
  "{n} drives": {
   "one": "{n} Laufwerk",
   "other": "{n} Laufwerke"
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
  "{n} folder": {
   "one": "{n} Ordner",
   "other": "{n} Ordner"
  },
  "{n} folders": {
   "one": "{n} Ordner",
   "other": "{n} Ordner"
  },
  "{n} genres": {
   "one": "{n} Genre",
   "other": "{n} Genres"
  },
  "{n} in the last 7 days": {
   "one": "{n} in den letzten 7 Tagen",
   "other": "{n} in den letzten 7 Tagen"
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
  "{n} posters cached locally": {
   "one": "{n} Poster lokal gespeichert",
   "other": "{n} Poster lokal gespeichert"
  },
  "{n} posters cached. Clearing removes URLs only — movies and metadata remain.": {
   "one": "{n} Poster gespeichert. Löschen entfernt nur URLs — Filme & Metadaten bleiben.",
   "other": "{n} Poster gespeichert. Löschen entfernt nur URLs — Filme & Metadaten bleiben."
  },
  "{n} titles": {
   "one": "{n} Titel",
   "other": "{n} Titel"
  },
  "{n} titles · real runtimes": {
   "one": "{n} Titel · echte Laufzeit",
   "other": "{n} Titel · echte Laufzeiten"
  },
  "{n}% of your rated movies are 7+": {
   "one": "{n}% deines bewerteten Films sind 7+",
   "other": "{n}% deiner bewerteten Filme sind 7+"
  },
  "{n}% real runtimes": {
   "one": "{n}% echte Laufzeit",
   "other": "{n}% echte Laufzeiten"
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
  "{n} days": {
   "one": "{n} día",
   "other": "{n} días"
  },
  "{n} drives": {
   "one": "{n} unidad",
   "other": "{n} unidades"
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
  "{n} folder": {
   "one": "{n} carpeta",
   "other": "{n} carpetas"
  },
  "{n} folders": {
   "one": "{n} carpeta",
   "other": "{n} carpetas"
  },
  "{n} genres": {
   "one": "{n} género",
   "other": "{n} géneros"
  },
  "{n} in the last 7 days": {
   "one": "{n} en el último 7 días",
   "other": "{n} en los últimos 7 días"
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
  "{n} titles": {
   "one": "{n} título",
   "other": "{n} títulos"
  },
  "{n} titles · real runtimes": {
   "one": "{n} título · duración real",
   "other": "{n} títulos · duración real"
  },
  "{n}% of your rated movies are 7+": {
   "one": "{n}% de tus valoradas es 7+",
   "other": "{n}% de tus valoradas son 7+"
  },
  "{n}% real runtimes": {
   "one": "{n}% duración real",
   "other": "{n}% duraciones reales"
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
  "Longest ({n} chars)": {
   "one": "Le plus long ({n} car.)",
   "other": "Le plus long ({n} car.)"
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
  "Removed {n} titles from your library": {
   "one": "{n} titre supprimé de ta bibliothèque",
   "other": "{n} titres supprimés de ta bibliothèque"
  },
  "Renamed files: {n}": {
   "one": "Fichier renommé : {n}",
   "other": "Fichiers renommés : {n}"
  },
  "Shortest ({n} chars)": {
   "one": "Le plus court ({n} car.)",
   "other": "Le plus court ({n} car.)"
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
  "{n} days": {
   "one": "{n} jour",
   "other": "{n} jours"
  },
  "{n} drives": {
   "one": "{n} disque",
   "other": "{n} disques"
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
  "{n} folder": {
   "one": "{n} dossier",
   "other": "{n} dossiers"
  },
  "{n} folders": {
   "one": "{n} dossier",
   "other": "{n} dossiers"
  },
  "{n} genres": {
   "one": "{n} genre",
   "other": "{n} genres"
  },
  "{n} in the last 7 days": {
   "one": "{n} ce 7 dernier jour",
   "other": "{n} ces 7 derniers jours"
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
   "one": "{n} affiche en cache. Vider supprime juste l’URL — films et infos restent.",
   "other": "{n} affiches en cache. Vider supprime juste les URL — films et infos restent."
  },
  "{n} titles": {
   "one": "{n} titre",
   "other": "{n} titres"
  },
  "{n} titles · real runtimes": {
   "one": "{n} titre · durée réelle",
   "other": "{n} titres · durées réelles"
  },
  "{n}% of your rated movies are 7+": {
   "one": "{n}% de tes films notés a 7+",
   "other": "{n}% de tes films notés ont 7+"
  },
  "{n}% real runtimes": {
   "one": "{n} % durée réelle",
   "other": "{n} % durées réelles"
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
   "other": "У всіх {n} фільма з даними TMDB є інформація про акторів."
  },
  "All {n} movies with TMDB data have genre info.": {
   "one": "У всьому {n} фільмі з даними TMDB є інформація про жанри.",
   "few": "У всіх {n} фільмах з даними TMDB є інформація про жанри.",
   "many": "У всіх {n} фільмах з даними TMDB є інформація про жанри.",
   "other": "У всіх {n} фільма з даними TMDB є інформація про жанри."
  },
  "Appears in {n} films in your library": {
   "one": "Зустрічається у {n} фільмі у твоїй бібліотеці",
   "few": "Зустрічається у {n} фільмах у твоїй бібліотеці",
   "many": "Зустрічається у {n} фільмах у твоїй бібліотеці",
   "other": "Зустрічається у {n} фільма у твоїй бібліотеці"
  },
  "Auto-matching {n} new titles with TMDB…": {
   "one": "Автоматичне розпізнавання {n} нової назви через TMDB…",
   "few": "Автоматичне розпізнавання {n} нових назв через TMDB…",
   "many": "Автоматичне розпізнавання {n} нових назв через TMDB…",
   "other": "Автоматичне розпізнавання {n} нової назви через TMDB…"
  },
  "Cast fetched for {n} movies": {
   "one": "Акторський склад отримано для {n} фільму",
   "few": "Акторський склад отримано для {n} фільмів",
   "many": "Акторський склад отримано для {n} фільмів",
   "other": "Акторський склад отримано для {n} фільма"
  },
  "Clear All Posters ({n})": {
   "one": "Очистити всі постери ({n})",
   "few": "Очистити всі постери ({n})",
   "many": "Очистити всі постери ({n})",
   "other": "Очистити всі постери ({n})"
  },
  "Directed {n} films in your library": {
   "one": "Зняв(ла) {n} фільм у твоїй бібліотеці",
   "few": "Зняв(ла) {n} фільми у твоїй бібліотеці",
   "many": "Зняв(ла) {n} фільмів у твоїй бібліотеці",
   "other": "Зняв(ла) {n} фільма у твоїй бібліотеці"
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
   "other": "Усі ефекти, легкі при понад {n} назви"
  },
  "Genres fetched for {n} movies": {
   "one": "Жанри отримано для {n} фільму",
   "few": "Жанри отримано для {n} фільмів",
   "many": "Жанри отримано для {n} фільмів",
   "other": "Жанри отримано для {n} фільма"
  },
  "Longest ({n} chars)": {
   "one": "Найдовше ({n} символ)",
   "few": "Найдовше ({n} символи)",
   "many": "Найдовше ({n} символів)",
   "other": "Найдовше ({n} символа)"
  },
  "Merged {n} multi-part titles into single cards": {
   "one": "Обʼєднано {n} багаточастинну назву у одну картку",
   "few": "Обʼєднано {n} багаточастинні назви у одні картки",
   "many": "Обʼєднано {n} багаточастинних назв у одні картки",
   "other": "Обʼєднано {n} багаточастинної назви у одну картку"
  },
  "Mix in a \"Coming Soon\" card for the {n} titles added this week, after every three posters": {
   "one": "Додавай картку «Скоро» для {n} назви цього тижня після кожних трьох постерів",
   "few": "Додавай картку «Скоро» для {n} назв цього тижня після кожних трьох постерів",
   "many": "Додавай картку «Скоро» для {n} назв цього тижня після кожних трьох постерів",
   "other": "Додавай картку «Скоро» для {n} назви цього тижня після кожних трьох постерів"
  },
  "Moved {n} titles to {label}": {
   "one": "Переміщено {n} назву у {label}",
   "few": "Переміщено {n} назви у {label}",
   "many": "Переміщено {n} назв у {label}",
   "other": "Переміщено {n} назви у {label}"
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
   "other": "Разом у {n} фільма у твоїй бібліотеці"
  },
  "from {n} rated": {
   "one": "із {n} з рейтингом",
   "few": "із {n} з рейтингом",
   "many": "із {n} з рейтингом",
   "other": "із {n} з рейтингом"
  },
  "{n} days": {
   "one": "{n} день",
   "few": "{n} дні",
   "many": "{n} днів",
   "other": "{n} дня"
  },
  "{n} drives": {
   "one": "{n} диск",
   "few": "{n} диски",
   "many": "{n} дисків",
   "other": "{n} диска"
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
  "{n} genres": {
   "one": "{n} жанр",
   "few": "{n} жанри",
   "many": "{n} жанрів",
   "other": "{n} жанра"
  },
  "{n} in the last 7 days": {
   "one": "{n} за останній 7 днів",
   "few": "{n} за останні 7 днів",
   "many": "{n} за останні 7 днів",
   "other": "{n} за останнього 7 днів"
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
   "one": "{n} назва · реальні хронометражі",
   "few": "{n} назви · реальні хронометражі",
   "many": "{n} назв · реальні хронометражі",
   "other": "{n} назви · реальні хронометражі"
  },
  "{n}% of your rated movies are 7+": {
   "one": "{n}% твоїх фільмів оцінений на 7+",
   "few": "{n}% твоїх фільмів оцінені на 7+",
   "many": "{n}% твоїх фільмів оцінено на 7+",
   "other": "{n}% твоїх фільмів оціненого на 7+"
  },
  "{n}% real runtimes": {
   "one": "{n}% реальної тривалості",
   "few": "{n}% реальних тривалостей",
   "many": "{n}% реальних тривалостей",
   "other": "{n}% реальної тривалості"
  },
  "~{n} years old": {
   "one": "прибл. {n} рік",
   "few": "прибл. {n} роки",
   "many": "прибл. {n} років",
   "other": "прибл. {n} року"
  }
 }
};
export default plurals;
