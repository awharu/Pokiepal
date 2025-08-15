import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { insertSessionSchema, type Venue, type InsertSession } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

const sessionFormSchema = insertSessionSchema.extend({
  date: z.string().min(1, "Date is required"),
  amountSpent: z.string().min(1, "Amount spent is required"),
  amountWon: z.string().optional(),
});

type SessionFormData = z.infer<typeof sessionFormSchema>;

interface SessionFormProps {
  venues: Venue[];
  onSuccess?: () => void;
  selectedVenue?: Venue | null;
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

export default function SessionForm({ venues, onSuccess, selectedVenue }: SessionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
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
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: InsertSession) => {
      return await apiRequest("POST", "/api/sessions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      toast({
        title: "Session recorded",
        description: "Your gambling session has been successfully tracked.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to record session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: SessionFormData) => {
    setIsSubmitting(true);
    
    try {
      // Convert the date string to ISO format for the server
      const dateObj = new Date(data.date);
      dateObj.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues
      
      const sessionData: InsertSession = {
        venueId: data.venueId,
        date: dateObj.toISOString(),
        startTime: data.startTime,
        gameType: data.gameType,
        amountSpent: data.amountSpent,
        amountWon: data.amountWon || "0",
        durationHours: data.durationHours || 0,
        durationMinutes: data.durationMinutes || 0,
        notes: data.notes || "",
      };
      
      await createSessionMutation.mutateAsync(sessionData);
    } catch (error) {
      console.error("Error creating session:", error);
    } finally {
      setIsSubmitting(false);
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
              <FormLabel>Venue</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-venue">
                    <SelectValue placeholder="Select a venue..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {venues.map((venue) => (
                    <SelectItem key={venue.id} value={venue.id}>
                      {venue.name}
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
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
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
                <FormLabel>Start Time</FormLabel>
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
              <FormLabel>Game Type</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-game-type">
                    <SelectValue placeholder="Select game type..." />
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
                <FormLabel>Amount Spent ($)</FormLabel>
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
            onClick={() => onSuccess?.()} 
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
