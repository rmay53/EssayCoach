import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { FileText, Clock, CheckCircle, AlertCircle, LogOut, User, Edit, MessageSquare } from 'lucide-react';

interface User {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role: string;
}

interface Essay {
  id: string;
  userId: string;
  studentName: string;
  essayType: string;
  prompt: string;
  fileName: string;
  fileSize: number;
  status: string;
  uploadDate: string;
  lastUpdated: string;
  feedbackNotes?: string;
  wordLimit?: number;
  dueDate?: string;
  additionalNotes?: string;
}

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

export default function AdminDashboard({ user, onLogout }: AdminDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedEssay, setSelectedEssay] = useState<Essay | null>(null);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);

  const feedbackForm = useForm({
    defaultValues: {
      status: '',
      feedbackNotes: '',
    },
  });

  // Fetch all essays
  const { data: essays = [], isLoading: essaysLoading } = useQuery<Essay[]>({
    queryKey: ['/api/admin/essays'],
  });

  // Fetch all students
  const { data: students = [], isLoading: studentsLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/students'],
  });

  // Update essay status and feedback
  const updateEssayMutation = useMutation({
    mutationFn: async (data: { essayId: string; status: string; feedbackNotes: string }) => {
      const response = await apiRequest('PUT', `/api/admin/essays/${data.essayId}`, {
        status: data.status,
        feedbackNotes: data.feedbackNotes,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Essay updated successfully!',
        description: 'The student will see the updated status and feedback.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/essays'] });
      setFeedbackDialogOpen(false);
      feedbackForm.reset();
    },
    onError: () => {
      toast({
        title: 'Update failed',
        description: 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  const handleProvideFeedback = (essay: Essay) => {
    setSelectedEssay(essay);
    feedbackForm.reset({
      status: essay.status,
      feedbackNotes: essay.feedbackNotes || '',
    });
    setFeedbackDialogOpen(true);
  };

  const handleUpdateEssay = async (data: { status: string; feedbackNotes: string }) => {
    if (!selectedEssay) return;
    
    updateEssayMutation.mutate({
      essayId: selectedEssay.id,
      status: data.status,
      feedbackNotes: data.feedbackNotes,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'under-review':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'feedback-ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
        return <Clock className="w-4 h-4" />;
      case 'under-review':
        return <AlertCircle className="w-4 h-4" />;
      case 'feedback-ready':
        return <CheckCircle className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / 1048576) + ' MB';
  };

  const getEssayStats = () => {
    const stats = {
      total: essays.length,
      submitted: essays.filter(e => e.status === 'submitted').length,
      underReview: essays.filter(e => e.status === 'under-review').length,
      feedbackReady: essays.filter(e => e.status === 'feedback-ready').length,
      completed: essays.filter(e => e.status === 'completed').length,
    };
    return stats;
  };

  const stats = getEssayStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <FileText className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  Elizabeth May College Essay Consulting
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="w-5 h-5 text-gray-500" />
                <span className="text-sm text-gray-700">
                  {user.firstName} {user.lastName} (@{user.username})
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="essays">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="essays">Essay Management</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
          </TabsList>

          <TabsContent value="essays" className="mt-6">
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                    <div className="text-sm text-gray-600">Total Essays</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.submitted}</div>
                    <div className="text-sm text-gray-600">New Submissions</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">{stats.underReview}</div>
                    <div className="text-sm text-gray-600">Under Review</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.feedbackReady}</div>
                    <div className="text-sm text-gray-600">Feedback Ready</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-gray-600">{stats.completed}</div>
                    <div className="text-sm text-gray-600">Completed</div>
                  </CardContent>
                </Card>
              </div>

              {/* Essays List */}
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">All Essays</h2>
              </div>

              {essaysLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="animate-pulse space-y-3">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : essays.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No essays submitted yet
                    </h3>
                    <p className="text-gray-600">
                      Essays submitted by students will appear here.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {essays.map((essay) => (
                    <Card key={essay.id} data-testid={`card-essay-${essay.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">
                                {essay.studentName} - {essay.essayType.charAt(0).toUpperCase() + essay.essayType.slice(1)} Essay
                              </h3>
                              <Badge className={getStatusColor(essay.status)}>
                                <div className="flex items-center space-x-1">
                                  {getStatusIcon(essay.status)}
                                  <span className="capitalize">
                                    {essay.status.replace('-', ' ')}
                                  </span>
                                </div>
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                              <strong>Prompt:</strong> {essay.prompt}
                            </p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500 mb-3">
                              <span>File: {essay.fileName}</span>
                              <span>Size: {formatFileSize(essay.fileSize)}</span>
                              <span>
                                Submitted: {new Date(essay.uploadDate).toLocaleDateString()}
                              </span>
                              {essay.wordLimit && <span>Word limit: {essay.wordLimit}</span>}
                              {essay.dueDate && <span>Due: {new Date(essay.dueDate).toLocaleDateString()}</span>}
                            </div>
                            {essay.additionalNotes && (
                              <p className="text-sm text-gray-600 mb-3">
                                <strong>Notes:</strong> {essay.additionalNotes}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleProvideFeedback(essay)}
                            data-testid={`button-feedback-${essay.id}`}
                          >
                            <MessageSquare className="w-4 h-4 mr-2" />
                            {essay.feedbackNotes ? 'Update Feedback' : 'Provide Feedback'}
                          </Button>
                        </div>

                        {essay.feedbackNotes && (
                          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <h4 className="text-sm font-medium text-blue-900 mb-2">
                              Current Feedback:
                            </h4>
                            <p className="text-sm text-blue-800">
                              {essay.feedbackNotes}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="students" className="mt-6">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Registered Students</h2>
              
              {studentsLoading ? (
                <div>Loading students...</div>
              ) : (
                <div className="grid gap-4">
                  {students.map((student) => (
                    <Card key={student.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium">
                              {student.firstName} {student.lastName}
                            </h3>
                            <p className="text-sm text-gray-600">@{student.username}</p>
                            {student.email && (
                              <p className="text-sm text-gray-600">{student.email}</p>
                            )}
                          </div>
                          <Badge variant="secondary">
                            {essays.filter(e => e.userId === student.id).length} essays
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Feedback Dialog */}
        <Dialog open={feedbackDialogOpen} onOpenChange={setFeedbackDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                Provide Feedback - {selectedEssay?.studentName}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={feedbackForm.handleSubmit(handleUpdateEssay)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={feedbackForm.watch('status')}
                  onValueChange={(value) => feedbackForm.setValue('status', value)}
                >
                  <SelectTrigger data-testid="select-essay-status">
                    <SelectValue placeholder="Update status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="submitted">Submitted</SelectItem>
                    <SelectItem value="under-review">Under Review</SelectItem>
                    <SelectItem value="feedback-ready">Feedback Ready</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedbackNotes">Feedback Notes</Label>
                <Textarea
                  {...feedbackForm.register('feedbackNotes')}
                  placeholder="Provide detailed feedback for the student..."
                  rows={6}
                  data-testid="textarea-feedback"
                />
              </div>

              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFeedbackDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateEssayMutation.isPending}
                  data-testid="button-save-feedback"
                >
                  {updateEssayMutation.isPending ? 'Saving...' : 'Save Feedback'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}