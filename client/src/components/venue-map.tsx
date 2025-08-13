import { useEffect, useRef } from "react";
import { type Venue } from "@shared/schema";
import L from "leaflet";

interface VenueMapProps {
  venues: Venue[];
}

export default function VenueMap({ venues }: VenueMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current).setView([-36.8485, 174.7633], 12); // Auckland coordinates
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    // Get user location if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        
        // Add user location marker
        const userIcon = L.divIcon({
          html: `<div style="
            width: 20px;
            height: 20px;
            background: #1976D2;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          "></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });
        
        L.marker([userLat, userLng], { icon: userIcon })
          .addTo(map)
          .bindPopup('Your Location');
        
        // Center map on user location if no venues nearby
        if (venues.length === 0) {
          map.setView([userLat, userLng], 13);
        }
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    
    // Clear existing venue markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker && layer.options.venue) {
        map.removeLayer(layer);
      }
    });

    // Add venue markers
    venues.forEach(venue => {
      const lat = parseFloat(venue.latitude);
      const lng = parseFloat(venue.longitude);
      
      if (isNaN(lat) || isNaN(lng)) return;

      const marker = L.marker([lat, lng], { venue: true } as any).addTo(map);
      
      marker.bindPopup(`
        <div class="p-3 min-w-[200px]">
          <h3 class="font-semibold text-lg mb-1">${venue.name}</h3>
          <p class="text-sm text-gray-600 mb-2">${venue.address}</p>
          <div class="flex items-center justify-between text-sm mb-3">
            <span><i class="fas fa-gamepad mr-1"></i>${venue.machineCount} machines</span>
            ${venue.rating ? `<span><i class="fas fa-star mr-1 text-yellow-400"></i>${venue.rating}</span>` : ''}
          </div>
          <button 
            class="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
            onclick="window.dispatchEvent(new CustomEvent('trackSession', { detail: { venueId: '${venue.id}' } }))"
          >
            Track Session
          </button>
        </div>
      `);
    });

    // Fit map to show all venues if any exist
    if (venues.length > 0) {
      const validVenues = venues.filter(v => {
        const lat = parseFloat(v.latitude);
        const lng = parseFloat(v.longitude);
        return !isNaN(lat) && !isNaN(lng);
      });
      
      if (validVenues.length > 0) {
        const group = new L.FeatureGroup(
          validVenues.map(venue => 
            L.marker([parseFloat(venue.latitude), parseFloat(venue.longitude)])
          )
        );
        map.fitBounds(group.getBounds().pad(0.1));
      }
    }
  }, [venues]);

  return <div ref={mapRef} className="map-container w-full" data-testid="venue-map" />;
}
