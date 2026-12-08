export type Country = "South Korea" | "Türkiye" | "Spain" | "China" | "Taiwan";

export interface Title {
  id: string;
  title: string;
  country: Country;
  language: string;
  episodes: number;
  genres: string[];
  poster: string;
}

const img = (p: string, size = "w500") => `https://image.tmdb.org/t/p/${size}/${p}.jpg`;

export const COUNTRIES: Country[] = ["South Korea", "Türkiye", "Spain", "China", "Taiwan"];

export const CATALOG: Title[] = [
  { id: "cloy", title: "Crash Landing on You", country: "South Korea", language: "Korean", episodes: 16, genres: ["Romance", "Comedy", "Melodrama"], poster: img("fgBNLPr6mC8pxuR79ENAJY4nBmj") },
  { id: "sunshine", title: "Mr. Sunshine", country: "South Korea", language: "Korean", episodes: 24, genres: ["Historical", "Romance", "Action"], poster: img("p7ljjykSsiyWstGVAwIkbdfPzRV") },
  { id: "kingdom", title: "Kingdom", country: "South Korea", language: "Korean", episodes: 12, genres: ["Historical", "Horror", "Thriller"], poster: img("AsICtiVtz4icMQQRwDvOzfaTzjK") },
  { id: "sencal", title: "Sen Çal Kapımı", country: "Türkiye", language: "Turkish", episodes: 52, genres: ["Romance", "Comedy", "Drama"], poster: img("bE71f9A3eztjcd5JT3MmHB8MbzA") },
  { id: "pera", title: "Midnight at the Pera Palace", country: "Türkiye", language: "Turkish", episodes: 16, genres: ["Historical", "Mystery", "Thriller"], poster: img("esrggEWrlpjncn6y4tyHBJ0syLn") },
  { id: "cable", title: "Cable Girls", country: "Spain", language: "Spanish", episodes: 42, genres: ["Historical", "Romance", "Melodrama"], poster: img("lAwLmgq1zy0xJnusszmvWTLjFlO") },
  { id: "coins", title: "30 Coins", country: "Spain", language: "Spanish", episodes: 16, genres: ["Horror", "Mystery", "Supernatural"], poster: img("nueyd0FDfX9aUDD1UrxbjdjIvC") },
  { id: "fairy", title: "Love Between Fairy and Devil", country: "China", language: "Mandarin", episodes: 36, genres: ["Fantasy", "Romance", "Historical"], poster: img("mNgUuTGkOj19Z09zKa76bE6J5Di") },
  { id: "untamed", title: "The Untamed", country: "China", language: "Mandarin", episodes: 50, genres: ["Fantasy", "Historical", "Mystery"], poster: img("8TZbpPpLQVS2i7P7yUVhrFlFsmW") },
  { id: "victims", title: "The Victims’ Game", country: "Taiwan", language: "Mandarin", episodes: 16, genres: ["Crime", "Mystery", "Thriller"], poster: img("gGINJfhBDzUNEYx3fUKooSlgITe") },
];

export const byId = (id: string) => CATALOG.find((t) => t.id === id)!;
