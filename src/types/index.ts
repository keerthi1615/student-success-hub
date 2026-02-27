export interface PropertySubmission {
  id: string;
  userId: string;
  location: string;
  size: number; // sq ft
  budget: number;
  bedrooms: number;
  propertyType: 'apartment' | 'villa' | 'house' | 'plot';
  preferences: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: 'modular-kitchen' | 'solar' | 'smart-lighting' | 'landscaping' | 'interior' | 'security' | 'eco-friendly';
  estimatedCost: number;
  valueIncrease: number; // percentage
  imageUrl?: string;
  tags: string[];
  isActive: boolean;
  createdAt: string;
}

export interface SavedIdea {
  id: string;
  userId: string;
  recommendationId: string;
  notes: string;
  savedAt: string;
}

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface EngagementMetric {
  recommendationId: string;
  views: number;
  saves: number;
  lastViewed: string;
}

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  name: string;
}
