import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Plane, MapPin, Hotel, Calendar } from "lucide-react";
import { Button } from "../components/ui/button";

const HomePage = () => {
  const navigate = useNavigate();
  const [heroImage, setHeroImage] = useState("");

  useEffect(() => {
    // Fetch hero image
    fetchHeroImage();
  }, []);

  const fetchHeroImage = async () => {
    try {
      const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
      const response = await fetch(`${BACKEND_URL}/api/images/destination`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: "mountain adventure hiking travel",
          per_page: 1,
        }),
      });
      const data = await response.json();
      if (data.images && data.images.length > 0) {
        setHeroImage(data.images[0].src.large);
      }
    } catch (error) {
      console.error("Error fetching hero image:", error);
      // Fallback image
      setHeroImage("https://images.pexels.com/photos/1562/italian-landscape-mountains-nature.jpg?auto=compress&cs=tinysrgb&w=1920");
    }
  };

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-cyan-400/90 to-blue-400/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
                <span className="text-2xl">✈️</span>
              </div>
              <span className="text-white text-2xl font-bold">TripCraft.AI</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#planner" className="text-white hover:text-white/80 font-medium transition">
                Trip Planner
              </a>
              <a href="#flights" className="text-white hover:text-white/80 font-medium transition">
                Plan Flights
              </a>
              <a href="#cheap" className="text-white hover:text-white/80 font-medium transition">
                Cheap Flights
              </a>
              <a href="#hotel" className="text-white hover:text-white/80 font-medium transition">
                Hotel
              </a>
            </div>
            
            <Button
              onClick={() => navigate("/chat")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-all hover:scale-105 shadow-lg"
            >
              Start Planning Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div
        className="relative h-screen flex items-center justify-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(${heroImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-4xl mx-auto px-6 text-center text-white z-10">
          <h1 className="text-6xl md:text-7xl font-bold mb-6 animate-fade-in">
            AI Trip Planner
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-3xl mx-auto">
            Plan Your Perfect Trip with AI—Flights, Hotels, and More, All in One Place! 
            Get personalized travel itinerary and explore with ease.
          </p>
          <Button
            onClick={() => navigate("/chat")}
            className="bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-500 hover:to-teal-500 text-gray-900 px-8 py-4 text-lg rounded-xl font-semibold transition-all hover:scale-105 shadow-2xl"
          >
            Start Planning Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>

        {/* Video Demo Section */}
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-6">
          <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-4 shadow-2xl">
            <div className="aspect-video bg-gray-800 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Plane className="w-16 h-16 text-cyan-400 mx-auto mb-4 animate-bounce" />
                <p className="text-white text-lg">Experience AI-Powered Travel Planning</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
            Everything You Need for Perfect Travel
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-l-4 border-yellow-400">
              <div className="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center mb-6">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Build Itinerary</h3>
              <p className="text-gray-700 text-lg">
                AI-powered personalized itineraries tailored to your interests and travel style.
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-l-4 border-blue-400">
              <div className="w-16 h-16 bg-blue-400 rounded-2xl flex items-center justify-center mb-6">
                <Plane className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Find Flights</h3>
              <p className="text-gray-700 text-lg">
                Smart flight deals from multiple sources with real-time pricing and availability.
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border-l-4 border-purple-400">
              <div className="w-16 h-16 bg-purple-400 rounded-2xl flex items-center justify-center mb-6">
                <Hotel className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">Find Hotels</h3>
              <p className="text-gray-700 text-lg">
                Perfect accommodation matches based on your needs, budget, and preferences.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 px-6 bg-gradient-to-r from-cyan-500 to-blue-500">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
            Ready to Start Your Adventure?
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Let AI plan your perfect trip in seconds
          </p>
          <Button
            onClick={() => navigate("/chat")}
            className="bg-white hover:bg-gray-100 text-blue-600 px-10 py-5 text-xl rounded-xl font-bold transition-all hover:scale-105 shadow-2xl"
          >
            <Calendar className="mr-3 h-6 w-6" />
            Start Planning Free
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
