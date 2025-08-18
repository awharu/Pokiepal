import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type Venue, type Session } from "@shared/schema";
import StatsCards from "@/components/stats-cards";
import VenueMap from "@/components/venue-map";
import VenueList from "@/components/venue-list";
import SessionForm from "@/components/session-form";
import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export default function Home() {
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [venues, setVenues] = useState<Venue[]>([]);
  const [sortedVenuesForForm, setSortedVenuesForForm] = useState<Venue[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedRadius, setSelectedRadius] = useState(20); // Default 20km
  const queryClient = useQueryClient();

  const { data: venuesData, isLoading: venuesLoading } = useQuery<Venue[]>({
    queryKey: ["/api/venues"],
  });

  const { data: sessionsData, isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  const { data: analytics } = useQuery<{
    totalSessions: number;
    totalSpent: number;
    totalWon: number;
    netLoss: number;
    uniqueVenues: number;
    bestWin: number;
    monthlySpent: number;
  }>({
    queryKey: ["/api/analytics"],
  });

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          // Default to Auckland if geolocation fails
          setUserLocation({
            lat: -36.8485,
            lng: 174.7633
          });
        }
      );
    } else {
      // Default to Auckland
      setUserLocation({
        lat: -36.8485,
        lng: 174.7633
      });
    }
  }, []);

  // Filter venues based on distance and sort them
  useEffect(() => {
    if (venuesData && userLocation) {
      // Add distance to each venue
      const venuesWithDistance = venuesData.map(venue => {
        const venueLat = parseFloat(venue.latitude);
        const venueLng = parseFloat(venue.longitude);
        
        if (isNaN(venueLat) || isNaN(venueLng)) {
          return { ...venue, distance: 999999 }; // Put invalid locations at the end
        }
        
        const distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          venueLat,
          venueLng
        );
        
        return { ...venue, distance };
      });
      
      // Sort all venues by distance for the form dropdown
      const sortedAll = [...venuesWithDistance].sort((a, b) => a.distance - b.distance);
      setSortedVenuesForForm(sortedAll);
      
      // Filter venues for map display based on selected radius
      const filteredVenues = venuesWithDistance
        .filter(venue => venue.distance <= selectedRadius)
        .sort((a, b) => a.distance - b.distance);
      
      setVenues(filteredVenues);
    } else if (venuesData) {
      setVenues(venuesData);
      setSortedVenuesForForm(venuesData);
    }
  }, [venuesData, userLocation, selectedRadius]);

  const recentSessions = sessionsData?.slice(0, 3) || [];

  const handleScrapeVenues = () => {
    fetch("/api/venues/scrape", { method: "GET" })
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/venues"] });
      })
      .catch(console.error);
  };

  if (venuesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading venues...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <StatsCards analytics={analytics} />
      
      <section className="bg-white rounded-lg card-shadow mb-8">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-xl font-semibold text-gray-900">Nearby Pokies Venues</h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Radius:</label>
                <select 
                  className="rounded-md border-gray-300 text-sm focus:border-primary focus:ring-primary"
                  data-testid="select-radius"
                  value={selectedRadius}
                  onChange={(e) => setSelectedRadius(parseInt(e.target.value))}
                >
                  <option value="5">5 km</option>
                  <option value="10">10 km</option>
                  <option value="20">20 km</option>
                  <option value="50">50 km</option>
                </select>
              </div>
              <span className="text-sm text-gray-600">
                Showing {venues.length} venue{venues.length !== 1 ? 's' : ''} within {selectedRadius}km
              </span>
            </div>
          </div>
        </div>
        <VenueMap venues={venues} />
      </section>

      <VenueList 
        venues={venues} 
        onTrackSession={(venue) => {
          setSelectedVenue(venue);
          setShowSessionForm(true);
        }} 
        onLoadVenues={handleScrapeVenues} 
      />

      {recentSessions.length > 0 && (
        <section className="bg-white rounded-lg card-shadow mb-8">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Recent Sessions</h2>
            <button 
              className="text-primary hover:text-primary-dark font-medium text-sm"
              data-testid="link-view-all-sessions"
            >
              View All <i className="fas fa-arrow-right ml-1"></i>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Venue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Game</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Result</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentSessions.map((session) => {
                  const venue = venues.find(v => v.id === session.venueId);
                  const spent = parseFloat(session.amountSpent || "0");
                  const won = parseFloat(session.amountWon || "0");
                  const net = won - spent;
                  
                  return (
                    <tr key={session.id} data-testid={`row-session-${session.id}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{venue?.name || 'Unknown Venue'}</div>
                        <div className="text-sm text-gray-500">{venue?.address}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{new Date(session.date).toLocaleDateString()}</div>
                        <div className="text-sm text-gray-500">{session.startTime}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{session.gameType}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          net >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {net >= 0 ? '+' : ''}${net.toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {session.durationHours || 0}h {session.durationMinutes || 0}m
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
        <DialogTrigger asChild>
          <Button 
            className="fixed bottom-24 right-6 w-14 h-14 bg-accent hover:bg-orange-700 text-white rounded-full floating-action-btn p-0 z-40"
            data-testid="button-add-session"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto z-[100]">
          <DialogHeader>
            <DialogTitle>Track New Session</DialogTitle>
          </DialogHeader>
          <SessionForm 
            venues={sortedVenuesForForm} 
            selectedVenue={selectedVenue}
            onSuccess={() => {
              setShowSessionForm(false);
              setSelectedVenue(null);
            }}
            onCancel={() => {
              setShowSessionForm(false);
              setSelectedVenue(null);
            }} 
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
