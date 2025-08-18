import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { type Venue } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SessionForm from "@/components/session-form";
import VenueMap from "@/components/venue-map";
import { MapPin, Search, Filter, Navigation, Loader2 } from "lucide-react";

export default function MapPage() {
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const { toast } = useToast();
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

  const { data: venues = [], isLoading: venuesLoading } = useQuery<Venue[]>({
    queryKey: ["/api/venues"],
  });

  // Filter venues based on search and city
  const filteredVenues = venues.filter(venue => {
    const matchesSearch = venue.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          venue.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCity = selectedCity === "all" || venue.city === selectedCity;
    return matchesSearch && matchesCity;
  });

  // Get unique cities from venues
  const cities = Array.from(new Set(venues.map(v => v.city).filter(Boolean))).sort();

  // Handle track session from map popup
  useEffect(() => {
    const handleTrackSession = (event: CustomEvent) => {
      const venue = venues.find(v => v.id === event.detail.venueId);
      if (venue) {
        setSelectedVenue(venue);
        setShowSessionForm(true);
      }
    };
    
    window.addEventListener('trackSession' as any, handleTrackSession as any);
    return () => {
      window.removeEventListener('trackSession' as any, handleTrackSession as any);
    };
  }, [venues]);

  const handleGetLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(newLocation);
          setIsLocating(false);
          toast({
            title: "Location found",
            description: "Map centered on your current location",
          });
        },
        (error) => {
          setIsLocating(false);
          toast({
            title: "Location error",
            description: "Unable to get your location. Please enable location services.",
            variant: "destructive",
          });
        }
      );
    } else {
      setIsLocating(false);
      toast({
        title: "Not supported",
        description: "Geolocation is not supported by your browser",
        variant: "destructive",
      });
    }
  };

  if (venuesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">Venue Map</h1>
        
        {/* Search and Filter Controls */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search venues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-venues"
                />
              </div>
              
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  data-testid="select-city-filter"
                >
                  <option value="all">All Cities</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              
              <Button
                onClick={handleGetLocation}
                disabled={isLocating}
                className="bg-primary hover:bg-primary-dark"
                data-testid="button-get-location"
              >
                {isLocating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Locating...
                  </>
                ) : (
                  <>
                    <Navigation className="mr-2 h-4 w-4" />
                    Find My Location
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Map Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Venues</p>
                  <p className="text-2xl font-semibold">{venues.length}</p>
                </div>
                <MapPin className="h-8 w-8 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Showing</p>
                  <p className="text-2xl font-semibold">{filteredVenues.length}</p>
                </div>
                <Filter className="h-8 w-8 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Cities</p>
                  <p className="text-2xl font-semibold">{cities.length}</p>
                </div>
                <MapPin className="h-8 w-8 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Machines</p>
                  <p className="text-2xl font-semibold">
                    {venues.reduce((sum, v) => sum + (v.machineCount || 0), 0)}
                  </p>
                </div>
                <i className="fas fa-gamepad text-2xl text-primary opacity-20"></i>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Map Container */}
        <Card>
          <CardHeader>
            <CardTitle>Pokies Venues Near You</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[600px]">
              <VenueMap venues={filteredVenues} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session Form Dialog */}
      <Dialog open={showSessionForm} onOpenChange={setShowSessionForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Track Gambling Session</DialogTitle>
          </DialogHeader>
          <SessionForm 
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