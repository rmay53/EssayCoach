import { useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

const CheckoutForm = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate payment processing
    setTimeout(() => {
      toast({
        title: "Payment System Coming Soon",
        description: "Please contact Elizabeth directly at elizabethamaywriter@gmail.com or 412-401-1064 to arrange payment.",
      });
      setIsLoading(false);
    }, 1000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="p-6 border border-gray-200 rounded-lg bg-gray-50">
        <p className="text-center text-gray-700 mb-4">
          Online payment processing is being set up. In the meantime, please contact Elizabeth directly to arrange payment for the $400 Complete Essay Package.
        </p>
        <div className="space-y-2 text-sm">
          <p><strong>Email:</strong> elizabethamaywriter@gmail.com</p>
          <p><strong>Phone:</strong> 412-401-1064</p>
        </div>
      </div>
      <Button 
        type="submit" 
        disabled={isLoading} 
        className="w-full bg-accent hover:bg-accent/90 text-white font-semibold py-3"
      >
        {isLoading ? "Processing..." : "Contact for Payment - $400"}
      </Button>
    </form>
  );
};

export default function Checkout() {
  return (
    <div className="min-h-screen bg-muted flex items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center space-x-2 mb-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
          <CardTitle className="text-2xl font-bold text-center">Complete Essay Package</CardTitle>
          <p className="text-center text-muted-foreground">$400 - Contact for Payment</p>
        </CardHeader>
        <CardContent>
          <CheckoutForm />
        </CardContent>
      </Card>
    </div>
  );
}
