import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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

export default function SchedulingSection() {
  const [selectedDate, setSelectedDate] = useState("December 10, 2024");
  const [selectedTime, setSelectedTime] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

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
      setSelectedTime("");
      queryClient.invalidateQueries({ queryKey: ["/api/consultations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to schedule consultation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const timeSlots = ["10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM"];

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    form.setValue("scheduledDate", selectedDate);
    form.setValue("scheduledTime", time);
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
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold">December 2024</h4>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">←</Button>
                      <Button variant="outline" size="sm">→</Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-7 gap-1 text-sm text-center">
                    <div className="p-2 font-semibold">Sun</div>
                    <div className="p-2 font-semibold">Mon</div>
                    <div className="p-2 font-semibold">Tue</div>
                    <div className="p-2 font-semibold">Wed</div>
                    <div className="p-2 font-semibold">Thu</div>
                    <div className="p-2 font-semibold">Fri</div>
                    <div className="p-2 font-semibold">Sat</div>
                    
                    {/* Calendar grid */}
                    <div className="p-2 text-gray-400">1</div>
                    <div className="p-2 text-gray-400">2</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">3</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">4</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">5</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">6</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">7</div>
                    
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">8</div>
                    <div className="p-2 text-gray-400">9</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded bg-accent text-white">10</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">11</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">12</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">13</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">14</div>
                    
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">15</div>
                    <div className="p-2 text-gray-400">16</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">17</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">18</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">19</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">20</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">21</div>
                    
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">22</div>
                    <div className="p-2 text-gray-400">23</div>
                    <div className="p-2 text-gray-400">24</div>
                    <div className="p-2 text-gray-400">25</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">26</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">27</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">28</div>
                    
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">29</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">30</div>
                    <div className="p-2 cursor-pointer hover:bg-accent hover:text-white rounded">31</div>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h5 className="font-semibold mb-3">Available Times for December 10th</h5>
                  <div className="grid grid-cols-2 gap-2">
                    {timeSlots.map((time) => (
                      <Button
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        className={`p-3 ${selectedTime === time ? 'bg-accent text-white' : 'hover:bg-accent hover:text-white'} transition-colors`}
                        onClick={() => handleTimeSelect(time)}
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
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
                  value={selectedTime ? `${selectedDate} at ${selectedTime}` : ""}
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
