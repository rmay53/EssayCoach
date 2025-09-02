import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CalendarDays, Clock } from "lucide-react";

const bookingSchema = z.object({
  studentName: z.string().min(1, "Student name is required"),
  parentName: z.string().min(1, "Parent/Guardian name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone number is required"),
  sessionType: z.enum(["in-person", "virtual"], {
    required_error: "Please select a session preference",
  }),
  scheduledDate: z.string().min(1, "Please select a date"),
  scheduledTime: z.string().min(1, "Please select a time"),
});

type BookingFormData = z.infer<typeof bookingSchema>;

interface AvailableSlot {
  id: string;
  date: string;
  time: string;
  isBooked: boolean;
}

export default function SchedulingSection() {
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch available slots from Elizabeth's schedule
  const { data: availableSlots = [], isLoading: slotsLoading } = useQuery<AvailableSlot[]>({
    queryKey: ['/api/available-slots'],
  });

  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      studentName: "",
      parentName: "",
      email: "",
      phone: "",
      sessionType: undefined,
      scheduledDate: "",
      scheduledTime: "",
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const response = await apiRequest("POST", "/api/consultations", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Consultation Scheduled!",
        description: "You will receive a confirmation email shortly.",
      });
      form.reset();
      setSelectedSlot(null);
      queryClient.invalidateQueries({ queryKey: ["/api/consultations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/available-slots"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to schedule consultation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSlotSelect = (slot: AvailableSlot) => {
    setSelectedSlot(slot);
    form.setValue("scheduledDate", slot.date);
    form.setValue("scheduledTime", slot.time);
  };

  const onSubmit = (data: BookingFormData) => {
    bookingMutation.mutate(data);
  };

  return (
    <section id="schedule" className="py-16 px-6 bg-muted">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold uppercase tracking-wide mb-12 text-center">Schedule Your Initial Consultation</h2>
        
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-semibold mb-6">Available Time Slots</h3>
            <Card>
              <CardContent className="p-6">
                {slotsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading available times...</p>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="text-center py-8">
                    <CalendarDays className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No Available Times</h4>
                    <p className="text-gray-600">Elizabeth hasn't added any consultation times yet. Please check back soon or contact us directly.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold">Choose Your Consultation Time</h4>
                    <div className="space-y-3">
                      {availableSlots.map((slot) => (
                        <Button
                          key={slot.id}
                          variant={selectedSlot?.id === slot.id ? "default" : "outline"}
                          className={`w-full p-4 text-left justify-start ${
                            selectedSlot?.id === slot.id 
                              ? 'bg-accent text-white' 
                              : 'hover:bg-accent hover:text-white'
                          } transition-colors`}
                          onClick={() => handleSlotSelect(slot)}
                          data-testid={`button-select-slot-${slot.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <CalendarDays className="w-5 h-5" />
                            <div>
                              <div className="font-medium">
                                {new Date(slot.date + 'T00:00:00').toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </div>
                              <div className="text-sm opacity-80">
                                {new Date(`2024-01-01T${slot.time}`).toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                              </div>
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-6">Booking Information</h3>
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
                <Label htmlFor="parentName">Parent/Guardian Name</Label>
                <Input
                  id="parentName"
                  {...form.register("parentName")}
                  className="focus:border-accent"
                />
                {form.formState.errors.parentName && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.parentName.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  {...form.register("email")}
                  className="focus:border-accent"
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.email.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  {...form.register("phone")}
                  className="focus:border-accent"
                />
                {form.formState.errors.phone && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.phone.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="sessionType">Session Preference</Label>
                <Select onValueChange={(value) => form.setValue("sessionType", value as "in-person" | "virtual")}>
                  <SelectTrigger className="focus:border-accent">
                    <SelectValue placeholder="Select preference" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in-person">In-Person (Pittsburgh area)</SelectItem>
                    <SelectItem value="virtual">Virtual (Zoom/Teams)</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.sessionType && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.sessionType.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="selectedTime">Selected Time</Label>
                <Input
                  id="selectedTime"
                  value={selectedSlot ? 
                    `${new Date(selectedSlot.date + 'T00:00:00').toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })} at ${new Date(`2024-01-01T${selectedSlot.time}`).toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}` : ""
                  }
                  readOnly
                  className="bg-gray-50"
                  placeholder="Please select a time slot above"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-accent text-white py-3 font-semibold hover:bg-accent/90 transition-colors"
                disabled={bookingMutation.isPending}
              >
                {bookingMutation.isPending ? "Scheduling..." : "Schedule Consultation"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
