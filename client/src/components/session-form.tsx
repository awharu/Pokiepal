import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type Venue } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

const sessionFormSchema = z.object({
  venueId: z.string().min(1, "Please select a venue"),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  gameType: z.string().optional().or(z.literal("")),
  amountSpent: z.string().min(1, "Amount spent is required"),
  amountWon: z.string().optional(),
  durationHours: z.number().optional(),
  durationMinutes: z.number().optional(),
  notes: z.string().optional(),
  customVenueName: z.string().optional(),
  customVenueAddress: z.string().optional(),
}).refine((data) => {
  if (data.venueId === "custom") {
    return data.customVenueName && data.customVenueName.trim() !== "" && 
           data.customVenueAddress && data.customVenueAddress.trim() !== "";
  }
  return true;
}, {
  message: "Custom venue name and address are required",
  path: ["customVenueName"],
});

type SessionFormData = z.infer<typeof sessionFormSchema>;

interface SessionFormProps {
  venues?: (Venue & { distance?: number })[];
  onSuccess?: () => void;
  onCancel?: () => void;
  selectedVenue?: Venue | null;
  editingSession?: any;
}

const gameTypes = [
  "Lightning Link",
  "Buffalo",
  "Queen of the Nile",
  "Wild Ways",
  "Dragon Emperor",
  "Aristocrat",
  "IGT",
  "Konami",
  "Other"
];

export default function SessionForm({ venues = [], onSuccess, onCancel, selectedVenue, editingSession }: SessionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCustomLocation, setIsCustomLocation] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      venueId: selectedVenue?.id || "",
      date: new Date().toISOString().split('T')[0],
      startTime: new Date().toTimeString().slice(0, 5),
      amountSpent: "",
      amountWon: "0",
      durationHours: 0,
      durationMinutes: 0,
      notes: "",
      customVenueName: "",
      customVenueAddress: "",
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/sessions", data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create session");
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      toast({
        title: "Success!",
        description: "Your gambling session has been successfully tracked.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      console.error("Session creation error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to record session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: SessionFormData) => {
    setIsSubmitting(true);
    
    try {
      let venueId = data.venueId;
      
      // If custom location, create the venue first
      if (data.venueId === "custom" && data.customVenueName && data.customVenueAddress) {
        const response = await apiRequest("POST", "/api/venues/custom", {
          name: data.customVenueName,
          address: data.customVenueAddress,
        });
        const customVenue = await response.json();
        venueId = customVenue.id;
        
        // Invalidate venues query to refresh the list
        queryClient.invalidateQueries({ queryKey: ["/api/venues"] });
      }
      
      // Convert the date string to ISO format for the server
      const dateObj = new Date(data.date);
      dateObj.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues
      
      const sessionData: any = {
        venueId: venueId,
        date: dateObj,
        startTime: data.startTime,
        gameType: data.gameType || "",
        amountSpent: data.amountSpent,
        amountWon: data.amountWon || "0",
        durationHours: data.durationHours || 0,
        durationMinutes: data.durationMinutes || 0,
        notes: data.notes || "",
      };
      
      await createSessionMutation.mutateAsync(sessionData);
      setIsSubmitting(false);
    } catch (error: any) {
      console.error("Error creating session:", error);
      setIsSubmitting(false);
      toast({
        title: "Error",
        description: error.message || "Failed to record session. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="venueId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Venue *</FormLabel>
              <Select 
                onValueChange={(value) => {
                  field.onChange(value);
                  setIsCustomLocation(value === "custom");
                }} 
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger data-testid="select-venue">
                    <SelectValue placeholder="Select a venue..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="custom" className="font-semibold text-orange-600">
                    + Add Custom Location
                  </SelectItem>
                  {venues && venues.length > 0 ? (
                    venues.map((venue) => (
                      <SelectItem key={venue.id} value={venue.id}>
                        {venue.name}
                        {venue.distance !== undefined && venue.distance < 999999 && 
                          ` (${venue.distance.toFixed(1)}km)`
                        }
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="_no_venues" disabled>
                      No venues available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {isCustomLocation && (
          <div className="space-y-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <FormField
              control={form.control}
              name="customVenueName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom Venue Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. Local RSA Club" 
                      {...field} 
                      data-testid="input-custom-venue-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="customVenueAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. 123 Main Street, Auckland" 
                      {...field}
                      data-testid="input-custom-venue-address"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} data-testid="input-date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Time *</FormLabel>
                <FormControl>
                  <Input type="time" {...field} data-testid="input-start-time" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="gameType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Game Type (Optional)</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || undefined}>
                <FormControl>
                  <SelectTrigger data-testid="select-game-type">
                    <SelectValue placeholder="Select game type (optional)..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {gameTypes.map((game) => (
                    <SelectItem key={game} value={game}>
                      {game}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amountSpent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount Spent ($) *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.01" 
                    min="0" 
                    placeholder="0.00"
                    {...field} 
                    data-testid="input-amount-spent"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amountWon"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount Won ($)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.01" 
                    min="0" 
                    placeholder="0.00"
                    {...field} 
                    data-testid="input-amount-won"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">Session Duration</Label>
          <div className="grid grid-cols-2 gap-2">
            <FormField
              control={form.control}
              name="durationHours"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0" 
                      max="23" 
                      placeholder="Hours"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      data-testid="input-duration-hours"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="durationMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input 
                      type="number" 
                      min="0" 
                      max="59" 
                      placeholder="Minutes"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      data-testid="input-duration-minutes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  rows={3} 
                  placeholder="Any additional notes about this session..."
                  {...field}
                  value={field.value || ""}
                  data-testid="textarea-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-end space-x-4 pt-4">
          <Button 
            type="button" 
            variant="outline"
            onClick={() => onCancel?.()} 
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary-dark"
            data-testid="button-save-session"
          >
            {isSubmitting ? "Saving..." : "Save Session"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
