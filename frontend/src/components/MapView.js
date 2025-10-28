import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, Layers } from "lucide-react";

const MapView = ({ data }) => {
  const mapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    // Simple map placeholder - in production, integrate with Google Maps or Mapbox
    setMapLoaded(true);
  }, []);

  if (!data) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50">
        <MapPin className="h-16 w-16 text-blue-300 mb-4" />
        <p className="text-gray-600 text-center">Map will appear here</p>
        <p className="text-sm text-gray-500 text-center mt-2">
          Share your destination to see the interactive map
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
        <h2 className="text-lg font-bold mb-1">Interactive Map</h2>
        <p className="text-sm text-white/80">Explore your destinations</p>
      </div>

      <div ref={mapRef} className="flex-1 bg-gradient-to-br from-blue-100 via-cyan-100 to-teal-100 relative">
        {/* Map placeholder */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="relative w-64 h-64 mx-auto mb-4">
              {/* Animated map marker */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500 rounded-full opacity-20 animate-ping"></div>
                  <MapPin className="h-16 w-16 text-blue-600 relative z-10" />
                </div>
              </div>
              
              {/* Decorative circles */}
              <div className="absolute top-8 left-12 w-12 h-12 bg-purple-400 rounded-full opacity-40 animate-pulse"></div>
              <div className="absolute bottom-12 right-8 w-16 h-16 bg-pink-400 rounded-full opacity-30 animate-pulse delay-75"></div>
              <div className="absolute top-20 right-16 w-10 h-10 bg-cyan-400 rounded-full opacity-35 animate-pulse delay-150"></div>
            </div>
            
            <p className="text-gray-700 font-medium mb-2">Map Integration</p>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">
              Interactive map with destination markers, routes, and nearby attractions
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="space-y-2">
          <button className="w-full flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition text-sm">
            <div className="flex items-center space-x-2">
              <Navigation className="h-4 w-4 text-blue-600" />
              <span className="text-gray-700 font-medium">Get Directions</span>
            </div>
          </button>
          
          <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition text-sm">
            <div className="flex items-center space-x-2">
              <Layers className="h-4 w-4 text-gray-600" />
              <span className="text-gray-700 font-medium">View Layers</span>
            </div>
          </button>
        </div>
        
        <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
          <p className="text-xs text-gray-600">
            <MapPin className="h-3 w-3 inline mr-1" />
            Map synced with conversation
          </p>
        </div>
      </div>
    </div>
  );
};

export default MapView;