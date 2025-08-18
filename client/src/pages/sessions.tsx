import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type Session, type Venue } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import SessionForm from "@/components/session-form";
import { Calendar, Clock, TrendingUp, TrendingDown, MapPin, Trash2, Plus, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function SessionsPage() {
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: sessions, isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: venues } = useQuery<Venue[]>({
    queryKey: ["/api/venues"],
  });

  const { data: analytics } = useQuery<{
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netProfit: number;
  }>({
    queryKey: ["/api/analytics"],
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      return await apiRequest("DELETE", `/api/sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
      toast({
        title: "Session deleted",
        description: "The gambling session has been removed from your history.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const calculateProfit = (session: Session) => {
    const spent = parseFloat(session.amountSpent || "0");
    const won = parseFloat(session.amountWon || "0");
    return won - spent;
  };

  const getVenueName = (venueId: string) => {
    const venue = venues?.find(v => v.id === venueId);
    return venue?.name || "Unknown Venue";
  };

  const getSessionDuration = (session: Session) => {
    const hours = session.durationHours || 0;
    const minutes = session.durationMinutes || 0;
    if (hours === 0 && minutes === 0) return "Not recorded";
    return `${hours > 0 ? `${hours}h ` : ''}${minutes > 0 ? `${minutes}m` : ''}`;
  };

  const sortedSessions = sessions?.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  ) || [];

  // Group sessions by month
  const sessionsByMonth = sortedSessions.reduce((acc, session) => {
    const monthKey = format(new Date(session.date), "MMMM yyyy");
    if (!acc[monthKey]) {
      acc[monthKey] = [];
    }
    acc[monthKey].push(session);
    return acc;
  }, {} as Record<string, Session[]>);

  if (sessionsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header and Stats */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gambling Sessions</h1>
            <p className="text-gray-600 mt-2">Track and analyze your pokies sessions</p>
          </div>
          <Button 
            onClick={() => setShowSessionForm(true)}
            className="bg-primary hover:bg-primary-dark"
            data-testid="button-new-session"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Session
          </Button>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics?.totalSessions || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Spent</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                ${analytics?.totalSpent?.toFixed(2) || "0.00"}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Total Won</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ${analytics?.totalWon?.toFixed(2) || "0.00"}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardDescription>Net Profit/Loss</CardDescription>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${(analytics?.netProfit ?? 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${(analytics?.netProfit ?? 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Warning if significant losses */}
        {analytics && analytics.netProfit && analytics.netProfit < -100 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 mr-3" />
              <div>
                <h3 className="font-medium text-amber-900">Gambling Awareness</h3>
                <p className="text-amber-700 text-sm mt-1">
                  You've lost ${Math.abs(analytics.netProfit).toFixed(2)} overall. Consider setting limits or seeking help if needed.
                  Call 0800 654 655 for free support.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Session History */}
      {sortedSessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions recorded</h3>
            <p className="text-gray-600 mb-4">Start tracking your gambling sessions to see analytics</p>
            <Button 
              onClick={() => setShowSessionForm(true)}
              className="bg-primary hover:bg-primary-dark"
              data-testid="button-start-tracking"
            >
              Track Your First Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(sessionsByMonth).map(([month, monthSessions]) => (
            <div key={month}>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">{month}</h2>
              <div className="grid gap-4">
                {monthSessions.map((session) => {
                  const profit = calculateProfit(session);
                  return (
                    <Card key={session.id} className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h3 className="font-semibold text-lg flex items-center">
                                  <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                                  {getVenueName(session.venueId)}
                                </h3>
                                <div className="flex items-center mt-2 text-sm text-gray-600">
                                  <Calendar className="h-4 w-4 mr-1" />
                                  {format(new Date(session.date), "EEEE, MMMM d, yyyy")}
                                  {session.startTime && (
                                    <>
                                      <Clock className="h-4 w-4 ml-3 mr-1" />
                                      {session.startTime}
                                    </>
                                  )}
                                  {getSessionDuration(session) !== "Not recorded" && (
                                    <span className="ml-3">Duration: {getSessionDuration(session)}</span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      data-testid={`button-delete-${session.id}`}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Delete Session</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Are you sure you want to delete this gambling session? This action cannot be undone.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction 
                                        onClick={() => deleteSessionMutation.mutate(session.id)}
                                        className="bg-red-600 hover:bg-red-700"
                                      >
                                        Delete
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                              <div>
                                <p className="text-sm text-gray-500">Spent</p>
                                <p className="font-semibold text-red-600">${parseFloat(session.amountSpent || "0").toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">Won</p>
                                <p className="font-semibold text-green-600">${parseFloat(session.amountWon || "0").toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500">Net Result</p>
                                <p className={`font-semibold flex items-center ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {profit >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                                  ${Math.abs(profit).toFixed(2)}
                                </p>
                              </div>
                              {session.gameType && (
                                <div>
                                  <p className="text-sm text-gray-500">Game</p>
                                  <Badge variant="outline">{session.gameType}</Badge>
                                </div>
                              )}
                            </div>

                            {session.notes && (
                              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">{session.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Session Form Dialog */}
      <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Record Gambling Session</DialogTitle>
            <DialogDescription>
              Track your pokies session details for better awareness of your gambling habits
            </DialogDescription>
          </DialogHeader>
          <SessionForm 
            venues={venues || []} 
            onSuccess={() => setShowSessionForm(false)}
            selectedVenue={selectedVenue}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}