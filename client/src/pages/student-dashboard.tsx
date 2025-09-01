import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Upload, FileText, Clock, CheckCircle, AlertCircle, LogOut, User } from 'lucide-react';

interface User {
  id: string;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
}

interface Essay {
  id: string;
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

interface ProgressStep {
  id: string;
  step: string;
  description: string;
  completedAt: string;
  isActive: boolean;
}

const essayUploadSchema = z.object({
  essayType: z.string().min(1, 'Essay type is required'),
  prompt: z.string().min(10, 'Please provide a detailed prompt'),
  wordLimit: z.string().optional(),
  dueDate: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type EssayUploadData = z.infer<typeof essayUploadSchema>;

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

export default function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState('essays');

  const essayForm = useForm<EssayUploadData>({
    resolver: zodResolver(essayUploadSchema),
    defaultValues: {
      essayType: '',
      prompt: '',
      wordLimit: '',
      dueDate: '',
      additionalNotes: '',
    },
  });

  // Fetch user's essays
  const { data: essays = [], isLoading: essaysLoading } = useQuery<Essay[]>({
    queryKey: ['/api/student/essays'],
  });

  // Upload essay mutation
  const uploadEssayMutation = useMutation({
    mutationFn: async (data: EssayUploadData & { file: File }) => {
      const formData = new FormData();
      formData.append('essayFile', data.file);
      formData.append('essayType', data.essayType);
      formData.append('prompt', data.prompt);
      if (data.wordLimit) formData.append('wordLimit', data.wordLimit);
      if (data.dueDate) formData.append('dueDate', data.dueDate);
      if (data.additionalNotes) formData.append('additionalNotes', data.additionalNotes);
      
      const response = await fetch('/api/student/essays', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Essay uploaded successfully!',
        description: 'Your essay has been submitted for review.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/student/essays'] });
      essayForm.reset();
      setSelectedFile(null);
    },
    onError: () => {
      toast({
        title: 'Upload failed',
        description: 'Please try again or contact support.',
        variant: 'destructive',
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload a PDF, Word document, or text file.',
          variant: 'destructive',
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleEssayUpload = async (data: EssayUploadData) => {
    if (!selectedFile) {
      toast({
        title: 'No file selected',
        description: 'Please select a file to upload.',
        variant: 'destructive',
      });
      return;
    }

    uploadEssayMutation.mutate({ ...data, file: selectedFile });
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
                  Student Dashboard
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
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="essays">My Essays</TabsTrigger>
            <TabsTrigger value="upload">Upload Essay</TabsTrigger>
          </TabsList>

          <TabsContent value="essays" className="mt-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">My Essays</h2>
                <Badge variant="secondary" data-testid="badge-essay-count">
                  {essays.length} total
                </Badge>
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
                      No essays yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Upload your first essay to get started with the review process.
                    </p>
                    <Button
                      onClick={() => setActiveTab('upload')}
                      data-testid="button-upload-first-essay"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Essay
                    </Button>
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
                                {essay.essayType.charAt(0).toUpperCase() + essay.essayType.slice(1)} Essay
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
                              {essay.prompt}
                            </p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span>File: {essay.fileName}</span>
                              <span>Size: {formatFileSize(essay.fileSize)}</span>
                              <span>
                                Submitted: {new Date(essay.uploadDate).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        {essay.feedbackNotes && (
                          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <h4 className="text-sm font-medium text-blue-900 mb-2">
                              Feedback from Elizabeth:
                            </h4>
                            <p className="text-sm text-blue-800">
                              {essay.feedbackNotes}
                            </p>
                          </div>
                        )}

                        {essay.wordLimit && (
                          <div className="mt-2 text-xs text-gray-500">
                            Word limit: {essay.wordLimit} words
                          </div>
                        )}

                        {essay.dueDate && (
                          <div className="mt-1 text-xs text-gray-500">
                            Due date: {new Date(essay.dueDate).toLocaleDateString()}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="upload" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Upload className="w-5 h-5" />
                  <span>Upload New Essay</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={essayForm.handleSubmit(handleEssayUpload)} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="essayType">Essay Type *</Label>
                    <Select
                      value={essayForm.watch('essayType')}
                      onValueChange={(value) => essayForm.setValue('essayType', value)}
                    >
                      <SelectTrigger data-testid="select-essay-type">
                        <SelectValue placeholder="Select essay type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="common-app">Common Application Essay</SelectItem>
                        <SelectItem value="supplemental">Supplemental Essay</SelectItem>
                        <SelectItem value="scholarship">Scholarship Essay</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {essayForm.formState.errors.essayType && (
                      <p className="text-sm text-red-600">
                        {essayForm.formState.errors.essayType.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prompt">Essay Prompt *</Label>
                    <Textarea
                      id="prompt"
                      placeholder="Paste the full essay prompt here..."
                      rows={4}
                      data-testid="textarea-essay-prompt"
                      {...essayForm.register('prompt')}
                    />
                    {essayForm.formState.errors.prompt && (
                      <p className="text-sm text-red-600">
                        {essayForm.formState.errors.prompt.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="wordLimit">Word Limit</Label>
                      <Input
                        id="wordLimit"
                        type="number"
                        placeholder="e.g., 650"
                        data-testid="input-word-limit"
                        {...essayForm.register('wordLimit')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dueDate">Due Date</Label>
                      <Input
                        id="dueDate"
                        type="date"
                        data-testid="input-due-date"
                        {...essayForm.register('dueDate')}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="additionalNotes">Additional Notes</Label>
                    <Textarea
                      id="additionalNotes"
                      placeholder="Any additional context or specific requests..."
                      rows={3}
                      data-testid="textarea-additional-notes"
                      {...essayForm.register('additionalNotes')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="essayFile">Essay File *</Label>
                    <div className="flex items-center space-x-4">
                      <Input
                        id="essayFile"
                        type="file"
                        accept=".pdf,.doc,.docx,.txt"
                        onChange={handleFileSelect}
                        data-testid="input-essay-file"
                        className="flex-1"
                      />
                      {selectedFile && (
                        <Badge variant="secondary" data-testid="badge-selected-file">
                          {selectedFile.name} ({formatFileSize(selectedFile.size)})
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Accepted formats: PDF, Word Document (.doc, .docx), Text (.txt)
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={uploadEssayMutation.isPending || !selectedFile}
                    data-testid="button-submit-essay"
                  >
                    {uploadEssayMutation.isPending ? (
                      'Uploading...'
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Submit Essay for Review
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}