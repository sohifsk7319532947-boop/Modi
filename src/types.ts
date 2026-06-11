export interface FacebookPage {
  id: string; // Facebook Page ID representation
  name: string; // Name of the Facebook Page
  category: string; // Category, e.g., Sports Club, Football News, etc.
  accessToken: string; // Page access token placeholder
  likes: number; // Likes count
  followers: number; // Followers count
  userId: string; // Owner UID
  photo?: string; // Base64 or placeholder initials
  createdAt?: string;
}

export interface Post {
  id: string; // Post ID
  caption: string; // caption text
  images: string[]; // Base64 data strings of uploaded images (up to 24)
  pages: string[]; // Page IDs selected for publishing
  scheduledAt: string | null; // Null if posted now, ISO string if scheduled
  status: 'published' | 'scheduled' | 'failed';
  createdAt: string; // Creation timestamp ISO
  userId: string; // Author UID
  fbPostIds?: Record<string, string>; // Maps Page ID to mock Facebook Post ID
}

export interface LogEntry {
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
}

export interface PublishSession {
  active: boolean;
  progress: number; // 0 to 100
  currentStep: string;
  logs: LogEntry[];
}
