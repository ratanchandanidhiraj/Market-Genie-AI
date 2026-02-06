
export interface BrandInfo {
  name: string;
  domain: string;
  tone: string;
  colors: string[];
  description: string;
  targetAudience: string;
  websiteUrl?: string;
  logoDescription?: string;
  logoData?: string; // Base64 string of the actual logo provided by user
}

export interface MarketingPost {
  id: string;
  platform: 'Instagram' | 'LinkedIn' | 'X' | 'Facebook';
  caption: string;
  hashtags: string[];
  imageUrl?: string;
  scheduledTime: string;
  status: 'Draft' | 'Scheduled' | 'Published';
}

export interface AnalyticsData {
  totalReach: number;
  engagementRate: number;
  postsCreated: number;
  bestTime: string;
}
