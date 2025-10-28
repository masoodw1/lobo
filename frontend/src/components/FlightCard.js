import React from "react";
import { Plane, Clock, DollarSign } from "lucide-react";
import { Card } from "./ui/card";

const FlightCard = ({ flight }) => {
  const firstItinerary = flight.itineraries?.[0];
  const firstSegment = firstItinerary?.segments?.[0];
  const lastSegment = firstItinerary?.segments?.[firstItinerary.segments.length - 1];

  if (!firstSegment || !lastSegment) return null;

  return (
    <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-l-4 border-blue-500 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
            <Plane className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-800">{firstSegment.carrier} {firstSegment.flight_number}</p>
            <p className="text-sm text-gray-600">
              {firstSegment.departure.airport} → {lastSegment.arrival.airport}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-600">{flight.price.currency} {flight.price.total}</p>
          <p className="text-xs text-gray-500">per person</p>
        </div>
      </div>
      
      <div className="flex items-center justify-between text-sm text-gray-600 bg-white rounded-lg p-3">
        <div className="flex items-center space-x-2">
          <Clock className="h-4 w-4" />
          <span>{new Date(firstSegment.departure.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
        <div className="text-gray-400">→</div>
        <div className="flex items-center space-x-2">
          <Clock className="h-4 w-4" />
          <span>{new Date(lastSegment.arrival.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
        </div>
      </div>
      
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">Duration: {firstItinerary.duration}</span>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition">
          Book Now
        </button>
      </div>
    </Card>
  );
};

export default FlightCard;
