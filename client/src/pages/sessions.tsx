import { useQuery } from "@tanstack/react-query";
import { type Session, type Venue } from "@shared/schema";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import SessionForm from "@/components/session-form";
import { Plus, Search, Filter } from "lucide-react";

export default function Sessions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVenue, setFilterVenue] = useState<string>("all");
  const [showSessionForm, setShowSessionForm] = useState(false);

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: venues = [] } = useQuery<Venue[]>({
    queryKey: ["/api/venues"],
  });

  const filteredSessions = sessions.filter(session => {
    const venue = venues.find(v => v.id === session.venueId);
    const matchesSearch = !searchTerm || 
      venue?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.gameType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesVenue = filterVenue === "all" || session.venueId === filterVenue;
    
    return matchesSearch && matchesVenue;
  });

  if (sessionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading sessions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Gambling Sessions</h1>
        
        <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
          <DialogTrigger asChild>
            <Button 
              className="bg-primary hover:bg-primary-dark"
              data-testid="button-add-session"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Session
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Track New Session</DialogTitle>
            </DialogHeader>
            <SessionForm 
              venues={venues} 
              onSuccess={() => setShowSessionForm(false)} 
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search venues or games..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-sessions"
                />
              </div>
            </div>
            <div className="sm:w-64">
              <Select value={filterVenue} onValueChange={setFilterVenue}>
                <SelectTrigger data-testid="select-venue-filter">
                  <SelectValue placeholder="Filter by venue" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Venues</SelectItem>
                  {venues.map(venue => (
                    <SelectItem key={venue.id} value={venue.id}>
                      {venue.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredSessions.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <i className="fas fa-calendar-times text-6xl"></i>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions found</h3>
            <p className="text-gray-600 mb-4">
              {sessions.length === 0 
                ? "Start tracking your gambling sessions to see them here."
                : "Try adjusting your search or filter criteria."
              }
            </p>
            <Button 
              onClick={() => setShowSessionForm(true)}
              className="bg-primary hover:bg-primary-dark"
              data-testid="button-add-first-session"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Session
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredSessions.map((session) => {
            const venue = venues.find(v => v.id === session.venueId);
            const spent = parseFloat(session.amountSpent || "0");
            const won = parseFloat(session.amountWon || "0");
            const net = won - spent;
            
            return (
              <Card key={session.id} data-testid={`card-session-${session.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-medium text-gray-900">
                          {venue?.name || 'Unknown Venue'}
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          net >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {net >= 0 ? '+' : ''}${net.toFixed(2)}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-3">{venue?.address}</p>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Date:</span>
                          <p className="font-medium">{new Date(session.date).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Time:</span>
                          <p className="font-medium">{session.startTime}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Game:</span>
                          <p className="font-medium">{session.gameType}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Duration:</span>
                          <p className="font-medium">
                            {session.durationHours || 0}h {session.durationMinutes || 0}m
                          </p>
                        </div>
                      </div>
                      
                      {session.notes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                          <span className="text-gray-500 text-sm">Notes:</span>
                          <p className="text-sm mt-1">{session.notes}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="text-right ml-4">
                      <div className="text-sm text-gray-500 mb-1">Spent</div>
                      <div className="text-lg font-semibold text-red-600">${spent.toFixed(2)}</div>
                      <div className="text-sm text-gray-500 mb-1 mt-2">Won</div>
                      <div className="text-lg font-semibold text-green-600">${won.toFixed(2)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
