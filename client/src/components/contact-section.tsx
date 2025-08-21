import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Mail, Phone, MapPin } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  message: z.string().min(1, "Message is required"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactSection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      const response = await apiRequest("POST", "/api/contact", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Message Sent!",
        description: "Elizabeth will respond within 24 hours.",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/contact"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactFormData) => {
    contactMutation.mutate(data);
  };

  return (
    <section id="contact" className="py-16 px-6 bg-muted">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold uppercase tracking-wide mb-12 text-center">Contact Information</h2>
        
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <div className="w-full h-64 md:h-80 bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-lg flex items-center justify-center">
              {/* Adult working with high school student */}
              <svg width="300" height="200" viewBox="0 0 300 200" className="text-green-700">
                {/* Desk/table */}
                <rect x="70" y="120" width="160" height="50" fill="currentColor" opacity="0.2" rx="5" />
                {/* Adult mentor (Elizabeth) - larger, more professional */}
                <circle cx="180" cy="75" r="24" fill="currentColor" opacity="0.8" />
                <rect x="158" y="92" width="44" height="55" fill="currentColor" opacity="0.8" rx="22" />
                {/* High school student - younger appearance */}
                <circle cx="120" cy="80" r="18" fill="currentColor" opacity="0.6" />
                <rect x="105" y="95" width="30" height="45" fill="currentColor" opacity="0.6" rx="15" />
                {/* Laptop/materials on desk */}
                <rect x="130" y="130" width="50" height="30" fill="white" stroke="currentColor" strokeWidth="1" rx="2" />
                <rect x="135" y="135" width="40" height="20" fill="currentColor" opacity="0.3" rx="1" />
                {/* Papers/notes */}
                <rect x="190" y="135" width="25" height="20" fill="white" stroke="currentColor" strokeWidth="1" rx="1" />
                <text x="150" y="185" textAnchor="middle" className="text-xs fill-current">Mentoring Students</text>
              </svg>
            </div>
          </div>
          
          <div>
            <Card>
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold mb-6">Get in Touch</h3>
                
                <div className="space-y-4 mb-8">
                  <div className="flex items-center space-x-4">
                    <Mail className="w-5 h-5 text-accent" />
                    <span>elizabethamaywriter@gmail.com</span>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <Phone className="w-5 h-5 text-accent" />
                    <span>412-401-1064</span>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <MapPin className="w-5 h-5 text-accent" />
                    <span>Pittsburgh Region, PA</span>
                  </div>
                </div>
                
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Your Name</Label>
                    <Input
                      id="name"
                      {...form.register("name")}
                      className="focus:border-accent"
                      placeholder="Your Name"
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.name.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("email")}
                      className="focus:border-accent"
                      placeholder="Email Address"
                    />
                    {form.formState.errors.email && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.email.message}</p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="message">Your Message</Label>
                    <Textarea
                      id="message"
                      {...form.register("message")}
                      rows={4}
                      className="focus:border-accent"
                      placeholder="Your Message"
                    />
                    {form.formState.errors.message && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.message.message}</p>
                    )}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-accent text-white py-3 font-semibold hover:bg-accent/90 transition-colors"
                    disabled={contactMutation.isPending}
                  >
                    {contactMutation.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
