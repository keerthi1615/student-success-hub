import { PropertySubmission, Recommendation, SavedIdea, UserAccount, AuthUser, EngagementMetric } from '@/types';

const USERS_KEY = 'propwise_users';
const CURRENT_USER_KEY = 'propwise_current_user';
const SUBMISSIONS_KEY = 'propwise_submissions';
const RECOMMENDATIONS_KEY = 'propwise_recommendations';
const SAVED_IDEAS_KEY = 'propwise_saved_ideas';
const METRICS_KEY = 'propwise_metrics';

// Users
export const getUsers = (): UserAccount[] => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: UserAccount[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const addUser = (user: UserAccount): void => {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
};

export const getUserByUsername = (username: string): UserAccount | undefined => {
  return getUsers().find(u => u.username === username);
};

// Auth
export const getCurrentUser = (): AuthUser | null => {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const setCurrentUser = (user: AuthUser | null): void => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

// Property Submissions
export const getSubmissions = (): PropertySubmission[] => {
  const data = localStorage.getItem(SUBMISSIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveSubmissions = (subs: PropertySubmission[]): void => {
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(subs));
};

export const addSubmission = (sub: PropertySubmission): void => {
  const subs = getSubmissions();
  subs.push(sub);
  saveSubmissions(subs);
};

export const updateSubmission = (id: string, updated: PropertySubmission): void => {
  const subs = getSubmissions();
  const idx = subs.findIndex(s => s.id === id);
  if (idx !== -1) { subs[idx] = updated; saveSubmissions(subs); }
};

export const deleteSubmission = (id: string): void => {
  saveSubmissions(getSubmissions().filter(s => s.id !== id));
};

export const getSubmissionsByUser = (userId: string): PropertySubmission[] => {
  return getSubmissions().filter(s => s.userId === userId);
};

// Recommendations
export const getRecommendations = (): Recommendation[] => {
  const data = localStorage.getItem(RECOMMENDATIONS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRecommendations = (recs: Recommendation[]): void => {
  localStorage.setItem(RECOMMENDATIONS_KEY, JSON.stringify(recs));
};

export const addRecommendation = (rec: Recommendation): void => {
  const recs = getRecommendations();
  recs.push(rec);
  saveRecommendations(recs);
};

export const updateRecommendation = (id: string, updated: Recommendation): void => {
  const recs = getRecommendations();
  const idx = recs.findIndex(r => r.id === id);
  if (idx !== -1) { recs[idx] = updated; saveRecommendations(recs); }
};

export const deleteRecommendation = (id: string): void => {
  saveRecommendations(getRecommendations().filter(r => r.id !== id));
};

// Saved Ideas
export const getSavedIdeas = (): SavedIdea[] => {
  const data = localStorage.getItem(SAVED_IDEAS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveSavedIdeas = (ideas: SavedIdea[]): void => {
  localStorage.setItem(SAVED_IDEAS_KEY, JSON.stringify(ideas));
};

export const addSavedIdea = (idea: SavedIdea): void => {
  const ideas = getSavedIdeas();
  ideas.push(idea);
  saveSavedIdeas(ideas);
};

export const removeSavedIdea = (id: string): void => {
  saveSavedIdeas(getSavedIdeas().filter(i => i.id !== id));
};

export const getSavedIdeasByUser = (userId: string): SavedIdea[] => {
  return getSavedIdeas().filter(i => i.userId === userId);
};

// Metrics
export const getMetrics = (): EngagementMetric[] => {
  const data = localStorage.getItem(METRICS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveMetrics = (metrics: EngagementMetric[]): void => {
  localStorage.setItem(METRICS_KEY, JSON.stringify(metrics));
};

export const trackView = (recommendationId: string): void => {
  const metrics = getMetrics();
  const existing = metrics.find(m => m.recommendationId === recommendationId);
  if (existing) {
    existing.views++;
    existing.lastViewed = new Date().toISOString();
  } else {
    metrics.push({ recommendationId, views: 1, saves: 0, lastViewed: new Date().toISOString() });
  }
  saveMetrics(metrics);
};

export const trackSave = (recommendationId: string): void => {
  const metrics = getMetrics();
  const existing = metrics.find(m => m.recommendationId === recommendationId);
  if (existing) {
    existing.saves++;
  } else {
    metrics.push({ recommendationId, views: 0, saves: 1, lastViewed: new Date().toISOString() });
  }
  saveMetrics(metrics);
};

// Initialize defaults
export const initializeDefaults = (): void => {
  const users = getUsers();
  if (!users.find(u => u.role === 'admin')) {
    addUser({
      id: 'admin-default',
      username: 'admin',
      password: 'admin123',
      name: 'Admin',
      email: 'admin@propwise.com',
      phone: '9999999999',
      role: 'admin',
      createdAt: new Date().toISOString(),
    });
  }

  const recs = getRecommendations();
  if (recs.length === 0) {
    const defaults: Recommendation[] = [
      {
        id: 'rec-1', title: 'Modular Kitchen', description: 'Transform your kitchen with sleek modular designs featuring soft-close drawers, granite countertops, and efficient storage solutions.',
        category: 'modular-kitchen', estimatedCost: 250000, valueIncrease: 8, tags: ['kitchen', 'modern', 'storage'], isActive: true, createdAt: new Date().toISOString(),
      },
      {
        id: 'rec-2', title: 'Rooftop Solar Panels', description: 'Install 5kW solar panel system to reduce electricity bills by up to 80% and increase property value significantly.',
        category: 'solar', estimatedCost: 350000, valueIncrease: 12, tags: ['energy', 'green', 'savings'], isActive: true, createdAt: new Date().toISOString(),
      },
      {
        id: 'rec-3', title: 'Smart Home Lighting', description: 'Automated LED lighting system with app control, motion sensors, and mood settings for every room.',
        category: 'smart-lighting', estimatedCost: 80000, valueIncrease: 5, tags: ['smart', 'automation', 'LED'], isActive: true, createdAt: new Date().toISOString(),
      },
      {
        id: 'rec-4', title: 'Landscape Garden', description: 'Professional landscaping with native plants, drip irrigation, and a patio area for outdoor living.',
        category: 'landscaping', estimatedCost: 150000, valueIncrease: 7, tags: ['outdoor', 'garden', 'green'], isActive: true, createdAt: new Date().toISOString(),
      },
      {
        id: 'rec-5', title: 'Smart Security System', description: 'CCTV cameras, smart locks, video doorbell, and 24/7 monitoring integration for complete home safety.',
        category: 'security', estimatedCost: 120000, valueIncrease: 6, tags: ['safety', 'smart', 'cameras'], isActive: true, createdAt: new Date().toISOString(),
      },
      {
        id: 'rec-6', title: 'Rainwater Harvesting', description: 'Sustainable rainwater collection system with underground tank and filtration for garden and non-potable use.',
        category: 'eco-friendly', estimatedCost: 60000, valueIncrease: 4, tags: ['water', 'sustainable', 'eco'], isActive: true, createdAt: new Date().toISOString(),
      },
    ];
    saveRecommendations(defaults);
  }
};
