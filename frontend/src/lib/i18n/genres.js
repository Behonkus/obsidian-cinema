// TMDB's built-in movie and TV genre names per language
const G = (de, es, fr, uk) => ({ de, es, fr, uk });
const LIST = {
  "Action": G("Action", "Acción", "Action", "Бойовик"),
  "Adventure": G("Abenteuer", "Aventura", "Aventure", "Пригоди"),
  "Animation": G("Animation", "Animación", "Animation", "Мультфільм"),
  "Comedy": G("Komödie", "Comedia", "Comédie", "Комедія"),
  "Crime": G("Krimi", "Crimen", "Crime", "Кримінал"),
  "Documentary": G("Dokumentarfilm", "Documental", "Documentaire", "Документальний"),
  "Drama": G("Drama", "Drama", "Drame", "Драма"),
  "Family": G("Familie", "Familia", "Familial", "Сімейний"),
  "Fantasy": G("Fantasy", "Fantasía", "Fantastique", "Фентезі"),
  "History": G("Historie", "Historia", "Histoire", "Історичний"),
  "Horror": G("Horror", "Terror", "Horreur", "Жахи"),
  "Music": G("Musik", "Música", "Musique", "Музика"),
  "Mystery": G("Mystery", "Misterio", "Mystère", "Детектив"),
  "Romance": G("Liebesfilm", "Romance", "Romance", "Мелодрама"),
  "Science Fiction": G("Science Fiction", "Ciencia ficción", "Science-Fiction", "Фантастика"),
  "TV Movie": G("TV-Film", "Película de TV", "Téléfilm", "Телефільм"),
  "Thriller": G("Thriller", "Suspense", "Thriller", "Трилер"),
  "War": G("Kriegsfilm", "Bélica", "Guerre", "Військовий"),
  "Western": G("Western", "Western", "Western", "Вестерн"),
  "Action & Adventure": G("Action & Adventure", "Acción y Aventura", "Action & Aventure", "Бойовик і Пригоди"),
  "Kids": G("Kinder", "Infantil", "Enfants", "Дитячий"),
  "News": G("News", "Noticias", "Actualités", "Новини"),
  "Reality": G("Reality", "Reality", "Téléréalité", "Реаліті"),
  "Sci-Fi & Fantasy": G("Sci-Fi & Fantasy", "Ciencia ficción y fantasía", "Science-Fiction & Fantastique", "Фантастика і Фентезі"),
  "Soap": G("Soap", "Telenovela", "Feuilleton", "Мильна опера"),
  "Talk": G("Talkshow", "Entrevistas", "Talk-show", "Ток-шоу"),
  "War & Politics": G("Krieg & Politik", "Guerra y política", "Guerre & Politique", "Війна і Політика"),
};
const out = { de: {}, es: {}, fr: {}, uk: {} };
Object.entries(LIST).forEach(([en, tr]) => Object.keys(out).forEach((l) => { out[l][en] = tr[l]; }));
export default out;
