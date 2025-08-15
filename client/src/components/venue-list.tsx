import { type Venue } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Gamepad2, Star } from "lucide-react";

interface VenueListProps {
  venues: Venue[];
  onTrackSession: (venue: Venue) => void;
  onLoadVenues?: () => void;
}

export default function VenueList({ venues, onTrackSession, onLoadVenues }: VenueListProps) {
  if (venues.length === 0) {
    return (
      <section className="bg-white rounded-lg card-shadow mb-8">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Venues Near You</h2>
        </div>
        <div className="p-6 text-center">
          <div className="text-gray-400 mb-4">
            <MapPin className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No venues found</h3>
          <p className="text-gray-600 mb-4">
            Click the button below to load pokies venues from across New Zealand.
          </p>
          {onLoadVenues && (
            <Button 
              onClick={onLoadVenues}
              className="bg-primary hover:bg-primary-dark"
              data-testid="button-load-venues"
            >
              Load Pokies Venues
            </Button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white rounded-lg card-shadow mb-8">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Venues Near You</h2>
      </div>
      <div className="divide-y divide-gray-200">
        {venues.map((venue) => (
          <div 
            key={venue.id} 
            className="p-6 hover:bg-gray-50 transition-colors"
            data-testid={`venue-${venue.id}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-medium text-gray-900">{venue.name}</h3>
                  {venue.rating && (
                    <div className="flex items-center space-x-1">
                      <div className="flex text-yellow-400">
                        <Star className="h-4 w-4 fill-current" />
                      </div>
                      <span className="text-sm text-gray-600">
                        {venue.rating} {venue.reviewCount && `(${venue.reviewCount})`}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-2">{venue.address}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center">
                    <Gamepad2 className="h-4 w-4 mr-1" />
                    {venue.machineCount} machines
                  </span>
                  {venue.openingHours && (
                    <span className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {venue.openingHours}
                    </span>
                  )}
                  <span className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {venue.city}
                  </span>
                </div>
              </div>
              <div className="flex flex-col space-y-2 ml-4">
                <Button 
                  onClick={() => onTrackSession(venue)}
                  className="bg-primary hover:bg-primary-dark"
                  data-testid={`button-track-session-${venue.id}`}
                >
                  Track Session
                </Button>
                <Button 
                  variant="outline"
                  className="border-gray-300 hover:bg-gray-50"
                  data-testid={`button-view-details-${venue.id}`}
                >
                  View Details
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
