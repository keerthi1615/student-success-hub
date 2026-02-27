import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Recommendation, PropertySubmission, EngagementMetric } from '@/types';
import {
  getRecommendations, addRecommendation, updateRecommendation, deleteRecommendation,
  getSubmissions, deleteSubmission, getMetrics, getUsers,
} from '@/lib/localStorage';
import {
  Home, LogOut, Plus, Settings, BarChart3, Users, FileText, Trash2, Pencil,
  Eye, Bookmark, TrendingUp, Layers,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['hsl(25, 75%, 55%)', 'hsl(160, 40%, 45%)', 'hsl(210, 70%, 55%)', 'hsl(38, 92%, 60%)', 'hsl(0, 70%, 55%)', 'hsl(280, 50%, 55%)'];

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [submissions, setSubmissions] = useState<PropertySubmission[]>([]);
  const [metrics, setMetrics] = useState<EngagementMetric[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [showRecForm, setShowRecForm] = useState(false);
  const [editingRec, setEditingRec] = useState<Recommendation | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('modular-kitchen');
  const [estimatedCost, setEstimatedCost] = useState('');
  const [valueIncrease, setValueIncrease] = useState('');
  const [tags, setTags] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    refreshData();
  }, [user]);

  const refreshData = () => {
    setRecommendations(getRecommendations());
    setSubmissions(getSubmissions());
    setMetrics(getMetrics());
    setUserCount(getUsers().filter(u => u.role === 'user').length);
  };

  const resetForm = () => {
    setTitle(''); setDescription(''); setCategory('modular-kitchen');
    setEstimatedCost(''); setValueIncrease(''); setTags(''); setIsActive(true);
    setEditingRec(null);
  };

  const openEditForm = (rec: Recommendation) => {
    setEditingRec(rec);
    setTitle(rec.title); setDescription(rec.description); setCategory(rec.category);
    setEstimatedCost(String(rec.estimatedCost)); setValueIncrease(String(rec.valueIncrease));
    setTags(rec.tags.join(', ')); setIsActive(rec.isActive);
    setShowRecForm(true);
  };

  const handleSaveRec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !estimatedCost || !valueIncrease) {
      toast({ title: 'Error', description: 'Fill all required fields', variant: 'destructive' });
      return;
    }
    const recData: Recommendation = {
      id: editingRec?.id || `rec-${Date.now()}`,
      title: title.trim(), description: description.trim(),
      category: category as Recommendation['category'],
      estimatedCost: Number(estimatedCost), valueIncrease: Number(valueIncrease),
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      isActive, createdAt: editingRec?.createdAt || new Date().toISOString(),
    };
    if (editingRec) {
      updateRecommendation(editingRec.id, recData);
      toast({ title: 'Updated', description: 'Recommendation updated' });
    } else {
      addRecommendation(recData);
      toast({ title: 'Added', description: 'Recommendation created' });
    }
    setShowRecForm(false); resetForm(); refreshData();
  };

  const handleDeleteRec = (id: string) => {
    deleteRecommendation(id);
    toast({ title: 'Deleted', description: 'Recommendation removed' });
    refreshData();
  };

  const handleDeleteSub = (id: string) => {
    deleteSubmission(id);
    toast({ title: 'Deleted', description: 'Submission removed' });
    refreshData();
  };

  // Chart data
  const viewsData = recommendations.map(r => {
    const m = metrics.find(met => met.recommendationId === r.id);
    return { name: r.title.substring(0, 15), views: m?.views || 0, saves: m?.saves || 0 };
  });

  const categoryData = recommendations.reduce((acc, r) => {
    const existing = acc.find(a => a.name === r.category);
    if (existing) existing.value++;
    else acc.push({ name: r.category, value: 1 });
    return acc;
  }, [] as { name: string; value: number }[]);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-display font-bold">PropWise</span>
            <Badge variant="secondary" className="text-[10px]">Admin</Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">{user?.name}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 animate-fade-in">
          {[
            { icon: Users, label: 'Users', value: userCount, color: 'bg-primary/10 text-primary' },
            { icon: Layers, label: 'Recommendations', value: recommendations.length, color: 'bg-accent/10 text-accent' },
            { icon: FileText, label: 'Submissions', value: submissions.length, color: 'bg-info/20 text-info' },
            { icon: Eye, label: 'Total Views', value: metrics.reduce((s, m) => s + m.views, 0), color: 'bg-warning/20 text-warning' },
          ].map(stat => (
            <Card key={stat.label} className="shadow-soft">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-display font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="recommendations" className="animate-slide-up">
          <TabsList className="mb-4">
            <TabsTrigger value="recommendations"><Settings className="w-4 h-4 mr-1" /> Recommendations</TabsTrigger>
            <TabsTrigger value="submissions"><FileText className="w-4 h-4 mr-1" /> Submissions</TabsTrigger>
            <TabsTrigger value="analytics"><BarChart3 className="w-4 h-4 mr-1" /> Analytics</TabsTrigger>
          </TabsList>

          {/* Recommendations Management */}
          <TabsContent value="recommendations">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-display font-semibold">Manage Recommendations</h2>
              <Dialog open={showRecForm} onOpenChange={(o) => { setShowRecForm(o); if (!o) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button className="gradient-primary text-primary-foreground"><Plus className="w-4 h-4 mr-1" /> Add New</Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle className="font-display">{editingRec ? 'Edit' : 'Add'} Recommendation</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSaveRec} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>Title *</Label>
                      <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Modular Kitchen" maxLength={100} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Description *</Label>
                      <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the improvement..." maxLength={500} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>Category</Label>
                        <Select value={category} onValueChange={setCategory}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="modular-kitchen">Modular Kitchen</SelectItem>
                            <SelectItem value="solar">Solar</SelectItem>
                            <SelectItem value="smart-lighting">Smart Lighting</SelectItem>
                            <SelectItem value="landscaping">Landscaping</SelectItem>
                            <SelectItem value="interior">Interior</SelectItem>
                            <SelectItem value="security">Security</SelectItem>
                            <SelectItem value="eco-friendly">Eco-Friendly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Est. Cost (₹) *</Label>
                        <Input type="number" value={estimatedCost} onChange={e => setEstimatedCost(e.target.value)} min={0} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Value Increase (%) *</Label>
                        <Input type="number" value={valueIncrease} onChange={e => setValueIncrease(e.target.value)} min={0} max={100} />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Tags (comma-separated)</Label>
                        <Input value={tags} onChange={e => setTags(e.target.value)} placeholder="modern, smart" maxLength={200} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={isActive} onCheckedChange={setIsActive} />
                      <Label>Active</Label>
                    </div>
                    <Button type="submit" className="w-full gradient-primary text-primary-foreground">
                      {editingRec ? 'Update' : 'Create'} Recommendation
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden sm:table-cell">Category</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>Value +</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recommendations.map(rec => (
                    <TableRow key={rec.id}>
                      <TableCell className="font-medium">{rec.title}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant="secondary" className="text-[10px]">{rec.category}</Badge>
                      </TableCell>
                      <TableCell>₹{rec.estimatedCost.toLocaleString()}</TableCell>
                      <TableCell>+{rec.valueIncrease}%</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={rec.isActive ? 'default' : 'secondary'}>{rec.isActive ? 'Active' : 'Inactive'}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditForm(rec)}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteRec(rec.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* Submissions */}
          <TabsContent value="submissions">
            <h2 className="text-lg font-display font-semibold mb-4">User Property Submissions</h2>
            {submissions.length === 0 ? (
              <Card className="shadow-soft text-center py-12">
                <CardContent><p className="text-muted-foreground">No submissions yet.</p></CardContent>
              </Card>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Location</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead className="hidden sm:table-cell">Budget</TableHead>
                      <TableHead className="hidden sm:table-cell">Submitted</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {submissions.map(sub => (
                      <TableRow key={sub.id}>
                        <TableCell className="font-medium">{sub.location}</TableCell>
                        <TableCell><Badge variant="secondary" className="text-[10px]">{sub.propertyType}</Badge></TableCell>
                        <TableCell>{sub.size.toLocaleString()} sqft</TableCell>
                        <TableCell className="hidden sm:table-cell">₹{sub.budget.toLocaleString()}</TableCell>
                        <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
                          {new Date(sub.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteSub(sub.id)}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle className="text-base font-display">Views & Saves by Recommendation</CardTitle>
                </CardHeader>
                <CardContent>
                  {viewsData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={viewsData}>
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="views" fill="hsl(25, 75%, 55%)" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="saves" fill="hsl(160, 40%, 45%)" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No engagement data yet</p>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-soft">
                <CardHeader>
                  <CardTitle className="text-base font-display">Recommendations by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  {categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, value }) => `${name} (${value})`}>
                          {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No data</p>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-soft lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base font-display">Top Performing Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recommendations
                      .map(r => ({ ...r, metric: metrics.find(m => m.recommendationId === r.id) }))
                      .sort((a, b) => (b.metric?.views || 0) - (a.metric?.views || 0))
                      .slice(0, 5)
                      .map((r, i) => (
                        <div key={r.id} className="flex items-center gap-3">
                          <span className="text-lg font-display font-bold text-muted-foreground w-6">#{i + 1}</span>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{r.title}</p>
                            <p className="text-xs text-muted-foreground">{r.metric?.views || 0} views • {r.metric?.saves || 0} saves</p>
                          </div>
                          <Badge className="bg-success/15 text-success border-0">+{r.valueIncrease}%</Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
