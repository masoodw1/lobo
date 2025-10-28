from amadeus import Client, ResponseError
import logging
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

class AmadeusService:
    def __init__(self, api_key: str, api_secret: str):
        self.client = Client(
            client_id=api_key,
            client_secret=api_secret
        )
    
    async def search_flights(self, origin: str, destination: str, 
                           departure_date: str, adults: int = 1,
                           max_results: int = 5) -> List[Dict]:
        """Search for flights using Amadeus API"""
        try:
            response = self.client.shopping.flight_offers_search.get(
                originLocationCode=origin,
                destinationLocationCode=destination,
                departureDate=departure_date,
                adults=adults,
                max=max_results
            )
            
            flights = []
            for offer in response.data:
                flight_data = {
                    "id": offer["id"],
                    "price": {
                        "total": offer["price"]["total"],
                        "currency": offer["price"]["currency"]
                    },
                    "itineraries": []
                }
                
                for itinerary in offer["itineraries"]:
                    segments = []
                    for segment in itinerary["segments"]:
                        segments.append({
                            "departure": {
                                "airport": segment["departure"]["iataCode"],
                                "time": segment["departure"]["at"]
                            },
                            "arrival": {
                                "airport": segment["arrival"]["iataCode"],
                                "time": segment["arrival"]["at"]
                            },
                            "carrier": segment["carrierCode"],
                            "flight_number": segment["number"],
                            "duration": segment.get("duration", "")
                        })
                    
                    flight_data["itineraries"].append({
                        "duration": itinerary["duration"],
                        "segments": segments
                    })
                
                flights.append(flight_data)
            
            return flights
        except ResponseError as e:
            logger.error(f"Amadeus flight search error: {str(e)}")
            return []
        except Exception as e:
            logger.error(f"Flight search error: {str(e)}")
            return []
    
    async def search_hotels(self, city_code: str, check_in: str, 
                          check_out: str, adults: int = 1) -> List[Dict]:
        """Search for hotels using Amadeus API"""
        try:
            # First, get hotel offers by city
            response = self.client.shopping.hotel_offers_search.get(
                cityCode=city_code,
                checkInDate=check_in,
                checkOutDate=check_out,
                adults=adults,
                radius=50,
                radiusUnit="KM"
            )
            
            hotels = []
            for offer in response.data[:10]:  # Limit to 10 results
                hotel = offer.get("hotel", {})
                offers_data = offer.get("offers", [])
                
                if offers_data:
                    best_offer = offers_data[0]
                    hotels.append({
                        "id": hotel.get("hotelId"),
                        "name": hotel.get("name", "Unknown Hotel"),
                        "rating": hotel.get("rating"),
                        "location": {
                            "latitude": hotel.get("latitude"),
                            "longitude": hotel.get("longitude"),
                            "address": hotel.get("address", {})
                        },
                        "price": {
                            "total": best_offer.get("price", {}).get("total"),
                            "currency": best_offer.get("price", {}).get("currency")
                        },
                        "room": {
                            "type": best_offer.get("room", {}).get("typeEstimated", {}).get("category"),
                            "beds": best_offer.get("room", {}).get("typeEstimated", {}).get("beds")
                        }
                    })
            
            return hotels
        except ResponseError as e:
            logger.error(f"Amadeus hotel search error: {str(e)}")
            return []
        except Exception as e:
            logger.error(f"Hotel search error: {str(e)}")
            return []