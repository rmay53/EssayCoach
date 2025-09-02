import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle, AlertCircle, Mail, Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error' | 'resend'>('loading');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (token) {
      verifyEmail(token);
    } else {
      setVerificationStatus('resend');
      setMessage('No verification token provided. You can request a new verification email below.');
    }
  }, []);

  const verifyEmail = async (token: string) => {
    try {
      const response = await apiRequest('GET', `/api/auth/verify-email?token=${token}`);
      const data = await response.json();
      
      setVerificationStatus('success');
      setMessage(data.message);
    } catch (error: any) {
      setVerificationStatus('error');
      setMessage(error.message || 'Verification failed. The token may be invalid or expired.');
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }

    setIsResending(true);
    try {
      const response = await apiRequest('POST', '/api/auth/resend-verification', { email });
      const data = await response.json();
      
      toast({
        title: "Email Sent",
        description: data.message,
      });
      setMessage("Verification email sent! Please check your inbox and spam folder.");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send verification email",
        variant: "destructive",
      });
    }
    setIsResending(false);
  };

  const getIcon = () => {
    switch (verificationStatus) {
      case 'loading':
        return <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-12 h-12 text-green-600" />;
      case 'error':
      case 'resend':
        return <AlertCircle className="w-12 h-12 text-orange-600" />;
      default:
        return <Mail className="w-12 h-12 text-gray-400" />;
    }
  };

  const getTitle = () => {
    switch (verificationStatus) {
      case 'loading':
        return 'Verifying Email...';
      case 'success':
        return 'Email Verified!';
      case 'error':
        return 'Verification Failed';
      case 'resend':
        return 'Resend Verification Email';
      default:
        return 'Email Verification';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Elizabeth May</h1>
          <p className="text-gray-600">College Essay Consulting</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col items-center space-y-4">
              {getIcon()}
              <CardTitle className="text-center">{getTitle()}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-gray-600">
              {message}
            </p>

            {verificationStatus === 'success' && (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 mb-2">What's Next?</h3>
                  <ol className="text-sm text-green-700 space-y-1 list-decimal list-inside">
                    <li>Your email has been verified successfully</li>
                    <li>Elizabeth will review and approve your account</li>
                    <li>You'll receive access to the student portal once approved</li>
                  </ol>
                </div>
                <Button 
                  onClick={() => setLocation('/auth')} 
                  className="w-full"
                  data-testid="button-go-to-login"
                >
                  Go to Login
                </Button>
              </div>
            )}

            {(verificationStatus === 'error' || verificationStatus === 'resend') && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    data-testid="input-email"
                  />
                </div>
                <Button 
                  onClick={handleResendVerification}
                  disabled={isResending}
                  className="w-full"
                  data-testid="button-resend-verification"
                >
                  {isResending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Resend Verification Email'
                  )}
                </Button>
                <Button 
                  onClick={() => setLocation('/auth')} 
                  variant="outline"
                  className="w-full"
                  data-testid="button-back-to-login"
                >
                  Back to Login
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}