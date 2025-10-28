import React from "react";
import { Hotel, MapPin, Star, DollarSign } from "lucide-react";
import { Card } from "./ui/card";

const HotelCard = ({ hotel }) => {
  return (
    <Card className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 border-l-4 border-purple-500 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Hotel className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-800 mb-1">{hotel.name}</p>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <MapPin className="h-3 w-3" />
              <span>{hotel.location?.address?.cityName || 'Location available'}</span>
            </div>
            {hotel.rating && (
              <div className="flex items-center space-x-1 mt-1">
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                <span className="text-sm font-medium text-gray-700">{hotel.rating}/5</span>
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-purple-600">
            {hotel.price?.currency} {hotel.price?.total}
          </p>
          <p className="text-xs text-gray-500">per night</p>
        </div>
      </div>
      
      {hotel.room && (
        <div className="bg-white rounded-lg p-3 mb-3">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Room:</span> {hotel.room.type || 'Standard'}
            {hotel.room.beds && ` • ${hotel.room.beds} bed(s)`}
          </p>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">ID: {hotel.id}</span>
        <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-lg transition">
          View Details
        </button>
      </div>
    </Card>
  );
};

export default HotelCard;
