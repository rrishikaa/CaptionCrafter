
export interface Caption {
  type: 'caption';
  content: string;
}

export interface SongSuggestion {
  type: 'song_suggestion';
  title: string;
  artist: string;
}

export interface Hashtags {
  type: 'hashtags';
  content: string[];
}

export type ApiResponseItem = Caption | SongSuggestion | Hashtags;
