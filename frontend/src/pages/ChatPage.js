import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Send, Plus, Clock, MapPin, Plane, Hotel, Sparkles, ChevronRight, ChevronLeft, Map as MapIcon, FileText } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card } from "../components/ui/card";
import ItineraryCanvas from "../components/ItineraryCanvas";
import MapView from "../components/MapView";
import FlightCard from "../components/FlightCard";
import HotelCard from "../components/HotelCard";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ChatPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [selectedMode, setSelectedMode] = useState(null);
  const [showItinerary, setShowItinerary] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [itineraryData, setItineraryData] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [flightResults, setFlightResults] = useState([]);
  const [hotelResults, setHotelResults] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const serviceCards = [
    {
      id: "itinerary",
      title: "Build Itinerary",
      subtitle: "Tailored for You",
      icon: "🗺️",
      bgColor: "from-yellow-300 to-yellow-400",
      iconBg: "bg-yellow-500",
    },
    {
      id: "flights",
      title: "Find Flights",
      subtitle: "Smart Deals from Multiple Sources",
      icon: "✈️",
      bgColor: "from-blue-300 to-blue-400",
      iconBg: "bg-blue-500",
    },
    {
      id: "hotels",
      title: "Find Hotels",
      subtitle: "Perfect Match Your Needs",
      icon: "🏨",
      bgColor: "from-purple-300 to-purple-400",
      iconBg: "bg-purple-500",
    },
    {
      id: "chat",
      title: "Not sure?",
      subtitle: "Let our AI suggest step by step",
      icon: "🎨",
      bgColor: "from-pink-200 to-purple-200",
      iconBg: "bg-gradient-to-br from-pink-400 to-purple-400",
    },
  ];

  const handleCardClick = (mode) => {
    setSelectedMode(mode);
    let message = "";
    
    switch(mode) {
      case "itinerary":
        message = "I'd like to build a travel itinerary";
        break;
      case "flights":
        message = "I need help finding flights";
        break;
      case "hotels":
        message = "I'm looking for hotels";
        break;
      default:
        message = "Help me plan my trip";
    }
    
    sendMessage(message, mode);
  };

  const sendMessage = async (text, mode = selectedMode || "chat") => {
    if (!text.trim()) return;

    const userMessage = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          conversation_id: conversationId,
          mode: mode,
        }),
      });

      const data = await response.json();
      
      if (!conversationId) {
        setConversationId(data.conversation_id);
      }

      const assistantMessage = {
        role: "assistant",
        content: data.response,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Check if response contains itinerary data
      if (mode === "itinerary" && data.response) {
        setItineraryData(data.response);
        setShowItinerary(true);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage = {
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleNewChat = () => {
    setMessages([]);
    setConversationId(null);
    setSelectedMode(null);
    setShowItinerary(false);
    setShowMap(false);
    setItineraryData(null);
    setMapData(null);
    setFlightResults([]);
    setHotelResults([]);
  };

  const searchFlights = async (origin, destination, departureDate) => {
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/flights/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          origin,
          destination,
          departure_date: departureDate,
          adults: 1,
          max_results: 5,
        }),
      });

      const data = await response.json();
      if (data.flights && data.flights.length > 0) {
        setFlightResults(data.flights);
        const flightMessage = {
          role: "assistant",
          content: `Found ${data.flights.length} flights from ${origin} to ${destination}:`,
          timestamp: new Date().toISOString(),
          type: "flights",
          data: data.flights,
        };
        setMessages((prev) => [...prev, flightMessage]);
      } else {
        const noFlightMessage = {
          role: "assistant",
          content: "Sorry, no flights found for your search criteria. Please try different dates or destinations.",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, noFlightMessage]);
      }
    } catch (error) {
      console.error("Error searching flights:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchHotels = async (cityCode, checkIn, checkOut) => {
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/hotels/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city_code: cityCode,
          check_in: checkIn,
          check_out: checkOut,
          adults: 1,
        }),
      });

      const data = await response.json();
      if (data.hotels && data.hotels.length > 0) {
        setHotelResults(data.hotels);
        const hotelMessage = {
          role: "assistant",
          content: `Found ${data.hotels.length} hotels in ${cityCode}:`,
          timestamp: new Date().toISOString(),
          type: "hotels",
          data: data.hotels,
        };
        setMessages((prev) => [...prev, hotelMessage]);
      } else {
        const noHotelMessage = {
          role: "assistant",
          content: "Sorry, no hotels found for your search criteria. Please try different dates or locations.",
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, noHotelMessage]);
      }
    } catch (error) {
      console.error("Error searching hotels:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (action) => {
    const today = new Date();
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + 30);
    const checkOutDate = new Date(futureDate);
    checkOutDate.setDate(futureDate.getDate() + 3);

    const formatDate = (date) => date.toISOString().split("T")[0];

    switch (action) {
      case "flights-nyc-london":
        searchFlights("NYC", "LON", formatDate(futureDate));
        break;
      case "hotels-paris":
        searchHotels("PAR", formatDate(futureDate), formatDate(checkOutDate));
        break;
      case "itinerary-tokyo":
        sendMessage("Create a 7-day itinerary for Tokyo with cultural activities, food tours, and temples", "itinerary");
        break;
      default:
        break;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100">
      {/* Top Bar */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate("/")}>
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
            <span className="text-white text-lg">✈️</span>
          </div>
          <span className="text-xl font-bold text-gray-800">TripCraft.AI</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600 mr-2">🇺🇸 USD</span>
          <Button variant="outline" className="bg-orange-500 hover:bg-orange-600 text-white border-none">
            Login
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-16 bg-white/50 backdrop-blur-sm border-r border-gray-200 flex flex-col items-center py-6 space-y-6">
          <button
            onClick={handleNewChat}
            className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center text-white transition-all hover:scale-110 shadow-lg"
            title="New chat"
          >
            <Plus className="h-5 w-5" />
          </button>
          
          <button
            className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-700 transition-all hover:scale-110"
            title="History"
          >
            <Clock className="h-5 w-5" />
          </button>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {messages.length === 0 ? (
            // Welcome Screen
            <div className="flex-1 flex items-center justify-center px-6">
              <div className="max-w-4xl w-full">
                <h1 className="text-5xl font-bold text-center mb-4 bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">
                  Begin Your Next Adventure 🎒
                </h1>
                <p className="text-center text-gray-700 text-lg mb-3">
                  👋 Hi! I'm your AI Trip Partner, here to make trip planning easy. Share your travel details, and I'll make your ideal plan! Happy Travels! ✈️
                </p>
                <p className="text-center text-gray-600 mb-12">
                  Start by choosing your priority service or just describing your needs below!
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {serviceCards.map((card) => (
                    <Card
                      key={card.id}
                      onClick={() => handleCardClick(card.id)}
                      className={`cursor-pointer bg-gradient-to-br ${card.bgColor} border-none p-6 hover:scale-105 transition-all shadow-lg hover:shadow-2xl`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">
                            {card.title}
                          </h3>
                          <p className="text-gray-700">{card.subtitle}</p>
                        </div>
                        <div className={`w-20 h-20 ${card.iconBg} rounded-2xl flex items-center justify-center text-4xl shadow-lg`}>
                          {card.icon}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // Chat Messages
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {messages.map((message, index) => (
                <div key={index}>
                  <div
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-3xl px-6 py-4 rounded-2xl ${
                        message.role === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-white text-gray-800 shadow-md"
                      }`}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                    </div>
                  </div>
                  
                  {/* Render flight cards if available */}
                  {message.type === "flights" && message.data && (
                    <div className="mt-4 space-y-3 max-w-3xl">
                      {message.data.slice(0, 3).map((flight, idx) => (
                        <FlightCard key={idx} flight={flight} />
                      ))}
                    </div>
                  )}
                  
                  {/* Render hotel cards if available */}
                  {message.type === "hotels" && message.data && (
                    <div className="mt-4 space-y-3 max-w-3xl">
                      {message.data.slice(0, 3).map((hotel, idx) => (
                        <HotelCard key={idx} hotel={hotel} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white px-6 py-4 rounded-2xl shadow-md">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Input Area */}
          <div className="bg-white/80 backdrop-blur-sm border-t border-gray-200 px-6 py-4">
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
              <div className="relative flex items-center space-x-3">
                <div className="flex-1 relative">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your needs"
                    className="w-full pl-12 pr-4 py-6 text-lg rounded-2xl border-2 border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-200 transition-all"
                    disabled={loading}
                  />
                  <Sparkles className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-orange-500" />
                </div>
                
                <div className="flex items-center space-x-2 bg-gray-100 rounded-2xl px-3 py-2">
                  <button
                    type="button"
                    className={`px-4 py-2 rounded-xl font-medium transition-all ${
                      selectedMode === "itinerary"
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                        : "text-gray-600 hover:bg-gray-200"
                    }`}
                    onClick={() => setSelectedMode("itinerary")}
                  >
                    <MapPin className="h-4 w-4 inline mr-1" />
                    Deep Planning
                  </button>
                  <button
                    type="button"
                    className={`px-4 py-2 rounded-xl font-medium transition-all ${
                      selectedMode === "chat"
                        ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
                        : "text-gray-600 hover:bg-gray-200"
                    }`}
                    onClick={() => setSelectedMode("chat")}
                  >
                    <Sparkles className="h-4 w-4 inline mr-1" />
                    Itinerary Generate
                  </button>
                </div>

                <Button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-6 rounded-2xl transition-all hover:scale-105 disabled:opacity-50 shadow-lg"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Panel - Itinerary Canvas */}
        {showItinerary && (
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col relative">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-purple-600" />
                <h3 className="font-semibold text-gray-800">Itinerary</h3>
              </div>
              <button
                onClick={() => setShowItinerary(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ItineraryCanvas data={itineraryData} />
            </div>
          </div>
        )}

        {/* Right Panel - Map View */}
        {showMap && (
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col relative">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <MapIcon className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-800">Map</h3>
              </div>
              <button
                onClick={() => setShowMap(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition"
              >
                <ChevronRight className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            <div className="flex-1">
              <MapView data={mapData} />
            </div>
          </div>
        )}

        {/* Toggle Buttons for Collapsed Panels */}
        {!showItinerary && (
          <button
            onClick={() => setShowItinerary(true)}
            className="absolute right-4 top-20 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-l-xl shadow-lg transition-all hover:scale-105 z-10"
            title="Show Itinerary"
          >
            <FileText className="h-5 w-5" />
          </button>
        )}
        
        {!showMap && (
          <button
            onClick={() => setShowMap(true)}
            className="absolute right-4 top-36 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-l-xl shadow-lg transition-all hover:scale-105 z-10"
            title="Show Map"
          >
            <MapIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
