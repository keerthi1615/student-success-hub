import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { PropertySubmission, Recommendation, SavedIdea } from '@/types';
import {
  getSubmissionsByUser, addSubmission, deleteSubmission,
  getRecommendations, getSavedIdeasByUser, addSavedIdea, removeSavedIdea,
  trackView, trackSave,
} from '@/lib/localStorage';
import {
  Home, LogOut, Plus, Bookmark, BookmarkCheck, TrendingUp, MapPin, DollarSign,
  Lightbulb, Trash2, ArrowUpRight, Zap, Leaf, Shield, ChefHat, Sun, Palette,
} from 'lucide-react';

const categoryIcons: Record<string, React.ReactNode> = {
  'modular-kitchen': <ChefHat className="w-5 h-5" />,
  'solar': <Sun className="w-5 h-5" />,
  'smart-lighting': <Zap className="w-5 h-5" />,
  'landscaping': <Leaf className="w-5 h-5" />,
  'interior': <Palette className="w-5 h-5" />,
  'security': <Shield className="w-5 h-5" />,
  'eco-friendly': <Leaf className="w-5 h-5" />,
};

const categoryColors: Record<string, string> = {
  'modular-kitchen': 'bg-primary/10 text-primary',
  'solar': 'bg-warning/20 text-foreground',
  'smart-lighting': 'bg-info/20 text-foreground',
  'landscaping': 'bg-success/20 text-foreground',
  'interior': 'bg-primary/10 text-primary',
  'security': 'bg-destructive/10 text-destructive',
  'eco-friendly': 'bg-success/20 text-foreground',
};

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [submissions, setSubmissions] = useState<PropertySubmission[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [savedIdeas, setSavedIdeas] = useState<SavedIdea[]>([]);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  // Form state
  const [location, setLocation] = useState('');
  const [size, setSize] = useState('');
  const [budget, setBudget] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [propertyType, setPropertyType] = useState<string>('apartment');
  const [preferences, setPreferences] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'user') { navigate('/'); return; }
    refreshData();
  }, [user]);

  const refreshData = () => {
    if (!user) return;
    setSubmissions(getSubmissionsByUser(user.id));
    setRecommendations(getRecommendations().filter(r => r.isActive));
    setSavedIdeas(getSavedIdeasByUser(user.id));
  };

  const handleSubmitProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim() || !size || !budget) {
      toast({ title: 'Error', description: 'Please fill required fields', variant: 'destructive' });
      return;
    }
    const sub: PropertySubmission = {
      id: `sub-${Date.now()}`, userId: user!.id,
      location: location.trim(), size: Number(size), budget: Number(budget),
      bedrooms: Number(bedrooms) || 1, propertyType: propertyType as PropertySubmission['propertyType'],
      preferences: preferences.split(',').map(p => p.trim()).filter(Boolean),
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    addSubmission(sub);
    toast({ title: 'Success', description: 'Property submitted!' });
    setShowSubmitForm(false);
    setLocation(''); setSize(''); setBudget(''); setBedrooms(''); setPreferences('');
    refreshData();
  };

  const handleDeleteSubmission = (id: string) => {
    deleteSubmission(id);
    toast({ title: 'Deleted', description: 'Property removed' });
    refreshData();
  };

  const isSaved = (recId: string) => savedIdeas.some(i => i.recommendationId === recId);

  const toggleSave = (rec: Recommendation) => {
    const existing = savedIdeas.find(i => i.recommendationId === rec.id);
    if (existing) {
      removeSavedIdea(existing.id);
      toast({ title: 'Removed', description: 'Idea removed from bookmarks' });
    } else {
      addSavedIdea({ id: `idea-${Date.now()}`, userId: user!.id, recommendationId: rec.id, notes: '', savedAt: new Date().toISOString() });
      trackSave(rec.id);
      toast({ title: 'Saved!', description: 'Idea bookmarked' });
    }
    refreshData();
  };

  const getPersonalizedRecs = () => {
    if (submissions.length === 0) return recommendations;
    const allPrefs = submissions.flatMap(s => s.preferences).map(p => p.toLowerCase());
    const avgBudget = submissions.reduce((s, sub) => s + sub.budget, 0) / submissions.length;
    return [...recommendations].sort((a, b) => {
      const aMatch = a.tags.some(t => allPrefs.some(p => t.includes(p) || p.includes(t)));
      const bMatch = b.tags.some(t => allPrefs.some(p => t.includes(p) || p.includes(t)));
      if (aMatch && !bMatch) return -1;
      if (!aMatch && bMatch) return 1;
      const aBudget = a.estimatedCost <= avgBudget * 0.3 ? 1 : 0;
      const bBudget = b.estimatedCost <= avgBudget * 0.3 ? 1 : 0;
      return bBudget - aBudget;
    });
  };

  const totalValueIncrease = savedIdeas.reduce((sum, idea) => {
    const rec = recommendations.find(r => r.id === idea.recommendationId);
    return sum + (rec?.valueIncrease || 0);
  }, 0);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-display font-bold">PropWise</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">Hi, {user?.name}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 animate-fade-in">
          <Card className="shadow-soft">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold">{submissions.length}</p>
                <p className="text-xs text-muted-foreground">Properties</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Bookmark className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold">{savedIdeas.length}</p>
                <p className="text-xs text-muted-foreground">Saved Ideas</p>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold">+{totalValueIncrease}%</p>
                <p className="text-xs text-muted-foreground">Est. Value Boost</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="recommendations" className="animate-slide-up">
          <TabsList className="mb-4">
            <TabsTrigger value="recommendations"><Lightbulb className="w-4 h-4 mr-1" /> Recommendations</TabsTrigger>
            <TabsTrigger value="properties"><MapPin className="w-4 h-4 mr-1" /> My Properties</TabsTrigger>
            <TabsTrigger value="saved"><BookmarkCheck className="w-4 h-4 mr-1" /> Saved Ideas</TabsTrigger>
            <TabsTrigger value="tracker"><TrendingUp className="w-4 h-4 mr-1" /> Value Tracker</TabsTrigger>
          </TabsList>

          {/* Recommendations */}
          <TabsContent value="recommendations">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getPersonalizedRecs().map(rec => {
                trackView(rec.id);
                return (
                  <Card key={rec.id} className="shadow-soft hover:shadow-medium transition-shadow group">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${categoryColors[rec.category] || 'bg-muted'}`}>
                          {categoryIcons[rec.category] || <Lightbulb className="w-5 h-5" />}
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleSave(rec)}>
                          {isSaved(rec.id) ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
                        </Button>
                      </div>
                      <CardTitle className="text-lg font-display">{rec.title}</CardTitle>
                      <CardDescription className="text-xs line-clamp-2">{rec.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Est. Cost</span>
                        <span className="font-semibold">₹{rec.estimatedCost.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Value Increase</span>
                        <Badge variant="secondary" className="bg-success/15 text-success border-0">
                          <ArrowUpRight className="w-3 h-3 mr-1" />+{rec.valueIncrease}%
                        </Badge>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <div className="flex flex-wrap gap-1">
                        {rec.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0">{tag}</Badge>
                        ))}
                      </div>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* My Properties */}
          <TabsContent value="properties">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-display font-semibold">My Properties</h2>
              <Dialog open={showSubmitForm} onOpenChange={setShowSubmitForm}>
                <DialogTrigger asChild>
                  <Button className="gradient-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Add Property</Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader><DialogTitle className="font-display">Submit Property Details</DialogTitle></DialogHeader>
                  <form onSubmit={handleSubmitProperty} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5 col-span-2">
                        <Label>Location *</Label>
                        <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Whitefield, Bangalore" maxLength={200} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Size (sq ft) *</Label>
                        <Input type="number" value={size} onChange={e => setSize(e.target.value)} placeholder="1200" min={1} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Budget (₹) *</Label>
                        <Input type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="5000000" min={1} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Bedrooms</Label>
                        <Input type="number" value={bedrooms} onChange={e => setBedrooms(e.target.value)} placeholder="3" min={1} max={10} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Property Type</Label>
                        <Select value={propertyType} onValueChange={setPropertyType}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="apartment">Apartment</SelectItem>
                            <SelectItem value="villa">Villa</SelectItem>
                            <SelectItem value="house">House</SelectItem>
                            <SelectItem value="plot">Plot</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5 col-span-2">
                        <Label>Preferences (comma separated)</Label>
                        <Textarea value={preferences} onChange={e => setPreferences(e.target.value)} placeholder="modern kitchen, garden, solar panels" maxLength={500} />
                      </div>
                    </div>
                    <Button type="submit" className="w-full gradient-primary text-primary-foreground">Submit Property</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {submissions.length === 0 ? (
              <Card className="shadow-soft text-center py-12">
                <CardContent>
                  <MapPin className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-muted-foreground">No properties yet. Add your first property to get personalized recommendations!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {submissions.map(sub => (
                  <Card key={sub.id} className="shadow-soft">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-base font-display">{sub.location}</CardTitle>
                          <CardDescription className="text-xs">{sub.propertyType} • {sub.bedrooms} BHK</CardDescription>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteSubmission(sub.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div><span className="text-muted-foreground">Size:</span> {sub.size.toLocaleString()} sq ft</div>
                        <div><span className="text-muted-foreground">Budget:</span> ₹{sub.budget.toLocaleString()}</div>
                      </div>
                      {sub.preferences.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {sub.preferences.map(p => (
                            <Badge key={p} variant="secondary" className="text-[10px]">{p}</Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Saved Ideas */}
          <TabsContent value="saved">
            {savedIdeas.length === 0 ? (
              <Card className="shadow-soft text-center py-12">
                <CardContent>
                  <Bookmark className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-muted-foreground">No saved ideas yet. Bookmark recommendations to see them here!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedIdeas.map(idea => {
                  const rec = recommendations.find(r => r.id === idea.recommendationId);
                  if (!rec) return null;
                  return (
                    <Card key={idea.id} className="shadow-soft">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-md flex items-center justify-center ${categoryColors[rec.category]}`}>
                              {categoryIcons[rec.category]}
                            </div>
                            <CardTitle className="text-base font-display">{rec.title}</CardTitle>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toggleSave(rec)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
                        <div className="flex justify-between text-sm">
                          <span>₹{rec.estimatedCost.toLocaleString()}</span>
                          <Badge className="bg-success/15 text-success border-0">+{rec.valueIncrease}%</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Value Tracker */}
          <TabsContent value="tracker">
            <Card className="shadow-soft mb-4">
              <CardHeader>
                <CardTitle className="font-display">Property Value Estimation</CardTitle>
                <CardDescription>Based on your saved improvement ideas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {savedIdeas.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">Save some recommendations to see value estimates here.</p>
                ) : (
                  <>
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground mb-1">Total Estimated Value Increase</p>
                      <p className="text-5xl font-display font-bold text-primary">+{totalValueIncrease}%</p>
                      <p className="text-xs text-muted-foreground mt-1">from {savedIdeas.length} improvement{savedIdeas.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="space-y-3">
                      {savedIdeas.map(idea => {
                        const rec = recommendations.find(r => r.id === idea.recommendationId);
                        if (!rec) return null;
                        return (
                          <div key={idea.id} className="flex items-center gap-3">
                            <span className="text-sm flex-1 truncate">{rec.title}</span>
                            <Progress value={rec.valueIncrease * 5} className="w-32 h-2" />
                            <span className="text-sm font-semibold text-success w-12 text-right">+{rec.valueIncrease}%</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="pt-4 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        Total estimated investment: ₹{savedIdeas.reduce((s, idea) => {
                          const rec = recommendations.find(r => r.id === idea.recommendationId);
                          return s + (rec?.estimatedCost || 0);
                        }, 0).toLocaleString()}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default UserDashboard;
