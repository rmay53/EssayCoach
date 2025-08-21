import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Upload, FileText, Clock, CheckCircle } from "lucide-react";

const essaySchema = z.object({
  studentName: z.string().min(1, "Student name is required"),
  essayType: z.enum(["common-app", "supplemental", "scholarship", "other"], {
    required_error: "Please select essay type",
  }),
  prompt: z.string().min(1, "Essay prompt is required"),
  wordLimit: z.string().optional(),
  dueDate: z.string().optional(),
  additionalNotes: z.string().optional(),
});

type EssayFormData = z.infer<typeof essaySchema>;

export default function UploadSection() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EssayFormData>({
    resolver: zodResolver(essaySchema),
    defaultValues: {
      studentName: "",
      essayType: undefined,
      prompt: "",
      wordLimit: "",
      dueDate: "",
      additionalNotes: "",
    },
  });

  // Sample essays for dashboard display
  const { data: essays = [] } = useQuery({
    queryKey: ["/api/essays"],
    enabled: false, // Disable automatic fetching for demo
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 20;
        });
      }, 200);

      try {
        const response = await apiRequest("POST", "/api/essays", formData);
        clearInterval(progressInterval);
        setUploadProgress(100);
        return response.json();
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    onSuccess: () => {
      toast({
        title: "Essay Uploaded Successfully!",
        description: "Elizabeth will review your essay within 2-3 business days.",
      });
      form.reset();
      setSelectedFile(null);
      setUploadProgress(0);
      queryClient.invalidateQueries({ queryKey: ["/api/essays"] });
    },
    onError: () => {
      toast({
        title: "Upload Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
      setUploadProgress(0);
    },
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    const allowedTypes = ['.doc', '.docx', '.pdf', '.txt'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.includes(fileExtension)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload DOC, DOCX, PDF, or TXT files only.",
        variant: "destructive",
      });
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "File Too Large",
        description: "Please upload files smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedFile(file);
  };

  const onSubmit = (data: EssayFormData) => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select an essay file to upload.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('essayFile', selectedFile);
    formData.append('studentName', data.studentName);
    formData.append('essayType', data.essayType);
    formData.append('prompt', data.prompt);
    if (data.wordLimit) formData.append('wordLimit', data.wordLimit);
    if (data.dueDate) formData.append('dueDate', data.dueDate);
    if (data.additionalNotes) formData.append('additionalNotes', data.additionalNotes);

    uploadMutation.mutate(formData);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
      case 'under-review':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'feedback-ready':
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
      case 'under-review':
        return 'bg-yellow-100 text-yellow-800';
      case 'feedback-ready':
      case 'completed':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section id="upload" className="py-16 px-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold uppercase tracking-wide mb-12 text-center">Upload Your College Essay</h2>
        
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-semibold mb-6">Essay Submission</h3>
            <div 
              className={`bg-white border-2 border-dashed ${dragActive ? 'border-accent' : 'border-gray-300'} p-8 text-center hover:border-accent transition-colors cursor-pointer`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('essay-file')?.click()}
            >
              <div className="mb-4">
                <Upload className="w-12 h-12 mx-auto text-gray-400" />
              </div>
              <p className="text-lg mb-2">
                {selectedFile ? selectedFile.name : "Drag and drop your essay here"}
              </p>
              <p className="text-sm text-gray-600 mb-4">or</p>
              <input 
                type="file" 
                id="essay-file" 
                accept=".doc,.docx,.pdf,.txt" 
                className="hidden" 
                onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              />
              <Button className="bg-accent text-white px-6 py-2 hover:bg-accent/90 transition-colors">
                Choose File
              </Button>
              <p className="text-xs text-gray-500 mt-4">Accepted formats: DOC, DOCX, PDF, TXT (Max 10MB)</p>
            </div>
            
            {(isUploading || uploadProgress > 0) && (
              <div className="mt-6">
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-sm text-gray-600 mt-2">
                  {isUploading ? "Uploading..." : uploadProgress === 100 ? "Upload complete!" : `Uploading... ${Math.round(uploadProgress)}%`}
                </p>
              </div>
            )}
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-6">Submission Details</h3>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <Label htmlFor="studentName">Student Name</Label>
                <Input
                  id="studentName"
                  {...form.register("studentName")}
                  className="focus:border-accent"
                />
                {form.formState.errors.studentName && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.studentName.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="essayType">Essay Type</Label>
                <Select onValueChange={(value) => form.setValue("essayType", value as any)}>
                  <SelectTrigger className="focus:border-accent">
                    <SelectValue placeholder="Select essay type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="common-app">Common Application Essay</SelectItem>
                    <SelectItem value="supplemental">Supplemental Essay</SelectItem>
                    <SelectItem value="scholarship">Scholarship Essay</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.essayType && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.essayType.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="prompt">Essay Prompt/Question</Label>
                <Textarea
                  id="prompt"
                  {...form.register("prompt")}
                  rows={3}
                  className="focus:border-accent"
                  placeholder="Please paste the essay prompt or question here"
                />
                {form.formState.errors.prompt && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.prompt.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="wordLimit">Word Limit</Label>
                <Input
                  id="wordLimit"
                  type="number"
                  {...form.register("wordLimit")}
                  className="focus:border-accent"
                  placeholder="e.g., 650"
                />
              </div>
              
              <div>
                <Label htmlFor="dueDate">Application Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  {...form.register("dueDate")}
                  className="focus:border-accent"
                />
              </div>
              
              <div>
                <Label htmlFor="additionalNotes">Additional Notes</Label>
                <Textarea
                  id="additionalNotes"
                  {...form.register("additionalNotes")}
                  rows={3}
                  className="focus:border-accent"
                  placeholder="Any specific concerns or areas you'd like feedback on"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-accent text-white py-3 font-semibold hover:bg-accent/90 transition-colors"
                disabled={uploadMutation.isPending}
              >
                {uploadMutation.isPending ? "Submitting..." : "Submit Essay for Review"}
              </Button>
            </form>
          </div>
        </div>
        
        {/* Client Dashboard Preview */}
        <div className="mt-16">
          <h3 className="text-xl font-semibold mb-6">Your Essay Dashboard</h3>
          <Card>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="border border-gray-200 rounded p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    {getStatusIcon('under-review')}
                    <h4 className="font-semibold">Common App Essay</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">Submitted: Dec 1, 2024</p>
                  <div className={`px-2 py-1 rounded text-xs inline-block mb-2 ${getStatusColor('under-review')}`}>
                    Under Review
                  </div>
                  <p className="text-xs">First draft feedback expected by Dec 5</p>
                </div>
                
                <div className="border border-gray-200 rounded p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    {getStatusIcon('feedback-ready')}
                    <h4 className="font-semibold">Stanford Supplement</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">Submitted: Nov 28, 2024</p>
                  <div className={`px-2 py-1 rounded text-xs inline-block mb-2 ${getStatusColor('feedback-ready')}`}>
                    Feedback Ready
                  </div>
                  <Button variant="link" className="text-xs text-accent hover:underline p-0 h-auto">
                    Download Comments
                  </Button>
                </div>
                
                <div className="border border-gray-200 rounded p-4 opacity-50">
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="w-4 h-4 text-gray-400" />
                    <h4 className="font-semibold">Submit New Essay</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">Ready for next submission</p>
                  <Button 
                    size="sm" 
                    className="bg-accent text-white px-3 py-1 text-xs"
                    onClick={() => document.getElementById('essay-file')?.click()}
                  >
                    Upload Essay
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
