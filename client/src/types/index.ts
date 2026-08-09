export type Category =
  | "Study & Learning"
  | "Technology"
  | "Household"
  | "Accessibility"
  | "Borrow / Give Away"
  | "Errands"
  | "Other";

export type Urgency = "low" | "medium" | "high";

export type NeededBy = "Today" | "Tomorrow" | "This Week" | "Flexible";

export type RequestStatus = "OPEN" | "HELP_OFFERED" | "ACCEPTED" | "RESOLVED";

export interface HelperOffer {
  user: string;
  name: string;
  accepted: boolean;
  offeredAt: string;
}

export interface HelpRequest {
  _id: string;
  title: string;
  description: string;
  category: Category;
  tags: string[];
  urgency: Urgency;
  neededBy: NeededBy;
  community: string;
  imageUrl?: string;
  createdBy: string;
  createdByName: string;
  helpers: HelperOffer[];
  status: RequestStatus;
  aiSuggestedSkills: string[];
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  community: string;
  avatarEmoji: string;
  skills: string[];
  bio: string;
  helpGiven: number;
  requestsResolved: number;
  isDemo?: boolean;
}

export interface DashboardStats {
  requestsPosted: number;
  requestsResolved: number;
  helpGiven: number;
  communityImpact: number;
}
