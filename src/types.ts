export interface Film {
  id: string;
  title: string;
  year: number;
  director: string;
  thumbnail: string;
  backdrop: string;
  rating: string;
  duration: string;
  genres: string[];
  description: string;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  image: string;
  filmCount: number;
}

export interface Editorial {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  date: string;
  image: string;
  category: string;
}
