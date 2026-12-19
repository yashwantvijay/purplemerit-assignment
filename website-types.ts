export interface CreatorProfile {
  firstName: string;
  lastName: string;
  username: string;
  photo: string;
}

export type WebsiteColor = 'Purple' | 'Charcoal' | 'Orange' | 'Red';
export type WebsiteFont = 'Geist' | 'Figtree' | 'DM Sans' | 'Urbanist';

export interface WebsitePreferences {
  color: WebsiteColor;
  font: WebsiteFont;
  completed: boolean;
}
