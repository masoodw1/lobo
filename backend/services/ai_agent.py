from huggingface_hub import InferenceClient
import logging
from typing import List, Dict

logger = logging.getLogger(__name__)

class TravelAIAgent:
    def __init__(self, api_key: str):
        self.client = InferenceClient(provider="together", api_key=api_key)
        self.model = "meta-llama/Llama-4-Scout-17B-16E-Instruct"
    
    async def chat(self, message: str, history: List[Dict]) -> str:
        """General chat for travel queries"""
        try:
            messages = [
                {
                    "role": "system",
                    "content": "You are an expert AI travel assistant. Help users plan their trips, answer travel questions, and provide personalized recommendations. Be friendly, helpful, and concise."
                }
            ]
            
            # Add conversation history (last 10 messages)
            for msg in history[-10:]:
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })
            
            completion = self.client.chat_completion(
                messages=messages,
                max_tokens=1024,
                model=self.model
            )
            
            return completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Chat error: {str(e)}")
            return f"I apologize, but I encountered an error. Please try again."
    
    async def generate_itinerary(self, message: str, history: List[Dict]) -> str:
        """Generate travel itinerary based on user requirements"""
        try:
            messages = [
                {
                    "role": "system",
                    "content": """You are a professional travel itinerary planner. Create detailed, day-by-day itineraries that include:
                    - Morning, afternoon, and evening activities
                    - Specific attractions and locations
                    - Dining recommendations
                    - Transportation suggestions
                    - Time estimates
                    - Budget considerations
                    
                    Format the itinerary clearly with day numbers, times, and activity descriptions."""
                }
            ]
            
            # Add conversation history
            for msg in history[-10:]:
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })
            
            completion = self.client.chat_completion(
                messages=messages,
                max_tokens=2048,
                model=self.model
            )
            
            return completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Itinerary generation error: {str(e)}")
            return "I encountered an error generating your itinerary. Please try again with more specific details."
    
    async def search_flights_conversational(self, message: str, history: List[Dict]) -> str:
        """Extract flight search parameters from conversation and provide guidance"""
        try:
            messages = [
                {
                    "role": "system",
                    "content": """You are a flight search assistant. Help users find flights by:
                    1. Extracting departure city, destination, and travel dates from their message
                    2. Asking for missing information if needed
                    3. Providing helpful flight search tips
                    4. Suggesting optimal travel times and booking strategies
                    
                    Be conversational and helpful. If the user provides complete information, confirm the search parameters."""
                }
            ]
            
            for msg in history[-10:]:
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })
            
            completion = self.client.chat_completion(
                messages=messages,
                max_tokens=512,
                model=self.model
            )
            
            return completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Flight search conversational error: {str(e)}")
            return "I can help you find flights. Please provide your departure city, destination, and travel dates."
    
    async def search_hotels_conversational(self, message: str, history: List[Dict]) -> str:
        """Extract hotel search parameters from conversation and provide guidance"""
        try:
            messages = [
                {
                    "role": "system",
                    "content": """You are a hotel search assistant. Help users find accommodations by:
                    1. Extracting destination, check-in, check-out dates from their message
                    2. Understanding their preferences (budget, amenities, location)
                    3. Asking for missing information
                    4. Providing hotel recommendations and booking tips
                    
                    Be helpful and personalized in your responses."""
                }
            ]
            
            for msg in history[-10:]:
                messages.append({
                    "role": msg["role"],
                    "content": msg["content"]
                })
            
            completion = self.client.chat_completion(
                messages=messages,
                max_tokens=512,
                model=self.model
            )
            
            return completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Hotel search conversational error: {str(e)}")
            return "I can help you find hotels. Please tell me your destination and travel dates."
    
    async def generate_detailed_itinerary(self, destination: str, num_days: int, 
                                         travel_style: str, budget: str, 
                                         interests: List[str]) -> str:
        """Generate comprehensive itinerary based on structured input"""
        try:
            prompt = f"""Create a detailed {num_days}-day itinerary for {destination}.
            
            Travel Style: {travel_style}
            Budget: {budget}
            Interests: {', '.join(interests)}
            
            Provide a day-by-day breakdown with:
            - Specific activities and attractions
            - Timing for each activity
            - Dining recommendations
            - Transportation between locations
            - Estimated costs
            - Local tips and insights
            
            Make the itinerary practical, exciting, and tailored to the specified interests and budget.
            """
            
            messages = [
                {"role": "system", "content": "You are an expert travel planner creating personalized itineraries."},
                {"role": "user", "content": prompt}
            ]
            
            completion = self.client.chat_completion(
                messages=messages,
                max_tokens=2048,
                model=self.model
            )
            
            return completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Detailed itinerary error: {str(e)}")
            return "Error generating itinerary. Please try again."