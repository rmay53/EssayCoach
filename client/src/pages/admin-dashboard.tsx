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
import { FileText, Clock, CheckCircle, AlertCircle, LogOut, User, Edit, MessageSquare, Calendar, Plus, Trash2, Bell, BellDot } from 'lucide-react';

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

interface AvailableSlot {
  id: string;
  date: string;
  time: string;
  isBooked: boolean;
  consultationId?: string;
  createdAt: string;
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  relatedId?: string;
  createdAt: string;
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
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);

  const feedbackForm = useForm({
    defaultValues: {
      status: '',
      feedbackNotes: '',
    },
  });

  const scheduleForm = useForm({
    defaultValues: {
      date: '',
      time: '',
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

  // Fetch available slots
  const { data: availableSlots = [], isLoading: slotsLoading } = useQuery<AvailableSlot[]>({
    queryKey: ['/api/admin/available-slots'],
  });

  // Fetch notifications
  const { data: notifications = [], isLoading: notificationsLoading } = useQuery<Notification[]>({
    queryKey: ['/api/admin/notifications'],
  });

  // Fetch unread notifications count
  const { data: unreadNotifications = [] } = useQuery<Notification[]>({
    queryKey: ['/api/admin/notifications/unread'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch pending users
  const { data: pendingUsers = [], isLoading: pendingUsersLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/pending-users'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Create available slot mutation
  const createSlotMutation = useMutation({
    mutationFn: async (data: { date: string; time: string }) => {
      const response = await apiRequest('POST', '/api/admin/available-slots', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Time slot added!',
        description: 'The new consultation time is now available for booking.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/available-slots'] });
      setScheduleDialogOpen(false);
      scheduleForm.reset();
    },
    onError: () => {
      toast({
        title: 'Failed to add time slot',
        description: 'Please try again.',
        variant: 'destructive',
      });
    },
  });

  // Mark notification as read mutation
  const markNotificationReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await apiRequest('PUT', `/api/admin/notifications/${notificationId}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notifications/unread'] });
    },
  });

  // Mark all notifications as read mutation
  const markAllNotificationsReadMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('PUT', '/api/admin/notifications/read-all');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notifications'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notifications/unread'] });
    },
  });

  // Delete available slot mutation
  const deleteSlotMutation = useMutation({
    mutationFn: async (slotId: string) => {
      const response = await apiRequest('DELETE', `/api/admin/available-slots/${slotId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Time slot removed',
        description: 'The consultation time is no longer available.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/available-slots'] });
    },
    onError: () => {
      toast({
        title: 'Failed to remove time slot',
        description: 'Please try again.',
        variant: 'destructive',
      });
    },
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

  const handleCreateSlot = async (data: { date: string; time: string }) => {
    createSlotMutation.mutate(data);
  };

  const handleDeleteSlot = (slotId: string) => {
    if (confirm('Are you sure you want to delete this time slot?')) {
      deleteSlotMutation.mutate(slotId);
    }
  };

  const handleMarkNotificationRead = (notificationId: string) => {
    markNotificationReadMutation.mutate(notificationId);
  };

  const handleMarkAllNotificationsRead = () => {
    markAllNotificationsReadMutation.mutate();
  };

  // Approve user mutation
  const approveUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest('PUT', `/api/admin/approve-user/${userId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pending-users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/students'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/notifications'] });
      toast({
        title: "User Approved",
        description: "Student account has been approved and can now access the platform.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve user account.",
        variant: "destructive",
      });
    },
  });

  const handleApproveUser = (userId: string) => {
    approveUserMutation.mutate(userId);
  };

  // Pending users indicator component
  const PendingUsersIndicator = () => {
    if (pendingUsers.length === 0) return null;
    return (
      <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
        {pendingUsers.length}
      </span>
    );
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
              {/* Notification Bell */}
              <div className="relative">
                {unreadNotifications.length > 0 ? (
                  <BellDot className="w-6 h-6 text-blue-600" />
                ) : (
                  <Bell className="w-6 h-6 text-gray-400" />
                )}
                {unreadNotifications.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {unreadNotifications.length}
                  </span>
                )}
              </div>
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
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="essays">Essay Management</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="approvals" className="relative">
              User Approvals
              <PendingUsersIndicator />
            </TabsTrigger>
            <TabsTrigger value="schedule">Schedule Management</TabsTrigger>
            <TabsTrigger value="notifications" className="relative">
              Notifications
              {unreadNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {unreadNotifications.length}
                </span>
              )}
            </TabsTrigger>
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

          <TabsContent value="schedule" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Schedule Management</h2>
                <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-time-slot">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Time Slot
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Available Time Slot</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={scheduleForm.handleSubmit(handleCreateSlot)} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="date">Date</Label>
                        <Input
                          id="date"
                          type="date"
                          min={new Date().toISOString().split('T')[0]}
                          {...scheduleForm.register('date', { required: true })}
                          data-testid="input-slot-date"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="time">Time</Label>
                        <Input
                          id="time"
                          type="time"
                          {...scheduleForm.register('time', { required: true })}
                          data-testid="input-slot-time"
                        />
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setScheduleDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={createSlotMutation.isPending}
                          data-testid="button-save-slot"
                        >
                          {createSlotMutation.isPending ? 'Adding...' : 'Add Time Slot'}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {slotsLoading ? (
                <div>Loading available slots...</div>
              ) : (
                <div className="grid gap-4">
                  {availableSlots.length === 0 ? (
                    <Card>
                      <CardContent className="p-12 text-center">
                        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          No consultation times scheduled
                        </h3>
                        <p className="text-gray-600 mb-4">
                          Add available time slots for students to book consultations.
                        </p>
                        <Button onClick={() => setScheduleDialogOpen(true)}>
                          <Plus className="w-4 h-4 mr-2" />
                          Add Your First Time Slot
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-4">
                      {availableSlots.map((slot) => (
                        <Card key={slot.id} data-testid={`card-slot-${slot.id}`}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <Calendar className="w-5 h-5 text-blue-600" />
                                <div>
                                  <div className="font-medium">
                                    {new Date(slot.date + 'T00:00:00').toLocaleDateString('en-US', {
                                      weekday: 'long',
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric'
                                    })}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {new Date(`2024-01-01T${slot.time}`).toLocaleTimeString('en-US', {
                                      hour: 'numeric',
                                      minute: '2-digit',
                                      hour12: true
                                    })}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Badge variant={slot.isBooked ? "default" : "secondary"}>
                                  {slot.isBooked ? "Booked" : "Available"}
                                </Badge>
                                {!slot.isBooked && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDeleteSlot(slot.id)}
                                    disabled={deleteSlotMutation.isPending}
                                    data-testid={`button-delete-slot-${slot.id}`}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="approvals" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">User Approvals</h2>
                <div className="text-sm text-gray-600">
                  {pendingUsers.length} pending approval{pendingUsers.length !== 1 ? 's' : ''}
                </div>
              </div>

              {pendingUsersLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="animate-pulse space-y-3">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : pendingUsers.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No pending approvals</h3>
                    <p className="text-gray-600">
                      All student accounts have been approved. New registrations will appear here for your review.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {pendingUsers.map((user) => (
                    <Card key={user.id} className="border-orange-200 bg-orange-50" data-testid={`card-pending-user-${user.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <User className="w-5 h-5 text-orange-600" />
                              <h3 className="font-semibold text-gray-900">
                                {user.firstName && user.lastName 
                                  ? `${user.firstName} ${user.lastName}` 
                                  : user.username}
                              </h3>
                              <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                                Pending Approval
                              </Badge>
                            </div>
                            
                            <div className="space-y-1 text-sm text-gray-600">
                              <div>
                                <span className="font-medium">Username:</span> {user.username}
                              </div>
                              {user.email && (
                                <div>
                                  <span className="font-medium">Email:</span> {user.email}
                                </div>
                              )}
                              <div>
                                <span className="font-medium">Registered:</span>{' '}
                                {new Date(user.createdAt!).toLocaleString('en-US', {
                                  weekday: 'short',
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => handleApproveUser(user.id)}
                              disabled={approveUserMutation.isPending}
                              className="bg-green-600 hover:bg-green-700"
                              data-testid={`button-approve-user-${user.id}`}
                            >
                              {approveUserMutation.isPending ? 'Approving...' : 'Approve'}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="notifications" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Notifications</h2>
                {unreadNotifications.length > 0 && (
                  <Button
                    onClick={handleMarkAllNotificationsRead}
                    variant="outline"
                    size="sm"
                    disabled={markAllNotificationsReadMutation.isPending}
                    data-testid="button-mark-all-read"
                  >
                    Mark All as Read
                  </Button>
                )}
              </div>

              {notificationsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="animate-pulse space-y-3">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : notifications.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                    <p className="text-gray-600">
                      When students schedule consultations or submit essays, you'll see notifications here.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <Card 
                      key={notification.id} 
                      className={notification.isRead ? 'opacity-60' : 'border-blue-200 bg-blue-50'}
                      data-testid={`card-notification-${notification.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              {notification.type === 'consultation_scheduled' && (
                                <Calendar className="w-5 h-5 text-blue-600" />
                              )}
                              <h3 className="font-semibold text-gray-900">
                                {notification.title}
                              </h3>
                              {!notification.isRead && (
                                <Badge variant="default" className="bg-blue-600">
                                  New
                                </Badge>
                              )}
                            </div>
                            <p className="text-gray-700 mb-3">
                              {notification.message}
                            </p>
                            <div className="text-sm text-gray-500">
                              {new Date(notification.createdAt).toLocaleString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true
                              })}
                            </div>
                          </div>
                          {!notification.isRead && (
                            <Button
                              onClick={() => handleMarkNotificationRead(notification.id)}
                              variant="outline"
                              size="sm"
                              disabled={markNotificationReadMutation.isPending}
                              data-testid={`button-mark-read-${notification.id}`}
                            >
                              Mark as Read
                            </Button>
                          )}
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