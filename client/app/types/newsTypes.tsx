interface Author {
  name: string;
  socials:{
    x: string;
    youtube: string;
    instragram: string;
    linkedin: string;
    mastodon: string;
    bluesky: string;
  }
}

interface Launch {
  // biome-ignore lint/style/useNamingConvention: the api called it that, nothing we can do
  launch_id: string;
  provider: string;
}

interface Article {
  id: number;
  title: string;
  authors: Author[];
  url: string;
  // biome-ignore lint/style/useNamingConvention: same above
  image_url: string;
  // biome-ignore lint/style/useNamingConvention: same above
  news_site: string;
  summary: string;
  // biome-ignore lint/style/useNamingConvention: same above
  published_at: string;
  // biome-ignore lint/style/useNamingConvention: same above
  updated_at: string;
  featured: boolean;
  launches: Launch[];
  // biome-ignore lint/suspicious/noExplicitAny: api made it empty array
  events: any[];
}

interface ArticleProps {
  article: Article
}

export type { Article, ArticleProps };