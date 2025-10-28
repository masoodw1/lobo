import React from "react";
import { MapPin, Calendar, Clock, DollarSign } from "lucide-react";

const ItineraryCanvas = ({ data }) => {
  if (!data) {
    return (
      <div className="p-6 text-center text-gray-500">
        <MapPin className="h-12 w-12 mx-auto mb-3 text-gray-300" />
        <p>No itinerary data yet</p>
        <p className="text-sm mt-2">Ask me to create an itinerary for your trip!</p>
      </div>
    );
  }

  // Parse the itinerary data if it's a string
  const renderItinerary = () => {
    if (typeof data === "string") {
      // Split by day markers
      const days = data.split(/Day \d+/gi).filter(Boolean);
      
      return (
        <div className="p-4 space-y-4">
          {days.map((day, index) => (
            <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 shadow-sm border border-purple-100">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>
                <h3 className="font-bold text-gray-800">Day {index + 1}</h3>
              </div>
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {day.trim()}
              </p>
            </div>
          ))}
        </div>
      );
    }
    
    return (
      <div className="p-4">
        <pre className="text-sm text-gray-700 whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  };

  return (
    <div className="h-full">
      <div className="p-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
        <h2 className="text-lg font-bold mb-1">Your Personalized Itinerary</h2>
        <p className="text-sm text-white/80">AI-generated travel plan</p>
      </div>
      
      {renderItinerary()}
      
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>Multi-day plan</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Clock className="h-4 w-4" />
            <span>Time optimized</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>Location based</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <DollarSign className="h-4 w-4" />
            <span>Budget friendly</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItineraryCanvas;