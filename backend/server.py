from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path
import os
import logging
import uuid

# Import AI services
from services.ai_agent import TravelAIAgent
from services.amadeus_service import AmadeusService
from services.pexels_service import PexelsService

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize services
ai_agent = TravelAIAgent(os.environ['HF_API_KEY'])
amadeus_service = AmadeusService(
    os.environ['AMADEUS_API_KEY'],
    os.environ['AMADEUS_API_SECRET']
)
pexels_service = PexelsService(os.environ['PEXELS_API_KEY'])

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class ChatMessage(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    mode: str = "chat"  # 'chat', 'itinerary', 'flights', 'hotels'

class ChatResponse(BaseModel):
    conversation_id: str
    response: str
    mode: str
    data: Optional[dict] = None

class FlightSearchRequest(BaseModel):
    origin: str
    destination: str
    departure_date: str
    adults: int = 1
    max_results: int = 5

class HotelSearchRequest(BaseModel):
    city_code: str
    check_in: str
    check_out: str
    adults: int = 1

class ItineraryRequest(BaseModel):
    destination: str
    num_days: int
    travel_style: str
    budget: str
    interests: List[str]

class DestinationImageRequest(BaseModel):
    query: str
    per_page: int = 5

# Routes
@api_router.get("/")
async def root():
    return {"message": "TripCraft AI - Travel Planning Assistant"}

@api_router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # Generate or use existing conversation ID
        conversation_id = request.conversation_id or str(uuid.uuid4())
        
        # Get or create conversation history
        conversation = await db.conversations.find_one({"_id": conversation_id})
        if not conversation:
            conversation = {
                "_id": conversation_id,
                "messages": [],
                "created_at": datetime.utcnow()
            }
        
        # Add user message to history
        user_message = ChatMessage(role="user", content=request.message)
        conversation["messages"].append(user_message.dict())
        
        # Get AI response based on mode
        if request.mode == "itinerary":
            ai_response = await ai_agent.generate_itinerary(request.message, conversation["messages"])
        elif request.mode == "flights":
            ai_response = await ai_agent.search_flights_conversational(request.message, conversation["messages"])
        elif request.mode == "hotels":
            ai_response = await ai_agent.search_hotels_conversational(request.message, conversation["messages"])
        else:
            ai_response = await ai_agent.chat(request.message, conversation["messages"])
        
        # Add assistant message to history
        assistant_message = ChatMessage(role="assistant", content=ai_response)
        conversation["messages"].append(assistant_message.dict())
        conversation["updated_at"] = datetime.utcnow()
        
        # Save conversation
        await db.conversations.replace_one(
            {"_id": conversation_id},
            conversation,
            upsert=True
        )
        
        return ChatResponse(
            conversation_id=conversation_id,
            response=ai_response,
            mode=request.mode
        )
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/flights/search")
async def search_flights(request: FlightSearchRequest):
    try:
        flights = await amadeus_service.search_flights(
            origin=request.origin,
            destination=request.destination,
            departure_date=request.departure_date,
            adults=request.adults,
            max_results=request.max_results
        )
        return {"flights": flights}
    except Exception as e:
        logging.error(f"Flight search error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/hotels/search")
async def search_hotels(request: HotelSearchRequest):
    try:
        hotels = await amadeus_service.search_hotels(
            city_code=request.city_code,
            check_in=request.check_in,
            check_out=request.check_out,
            adults=request.adults
        )
        return {"hotels": hotels}
    except Exception as e:
        logging.error(f"Hotel search error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/itinerary/generate")
async def generate_itinerary(request: ItineraryRequest):
    try:
        itinerary = await ai_agent.generate_detailed_itinerary(
            destination=request.destination,
            num_days=request.num_days,
            travel_style=request.travel_style,
            budget=request.budget,
            interests=request.interests
        )
        return {"itinerary": itinerary}
    except Exception as e:
        logging.error(f"Itinerary generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/images/destination")
async def get_destination_images(request: DestinationImageRequest):
    try:
        images = await pexels_service.search_photos(
            query=request.query,
            per_page=request.per_page
        )
        return {"images": images}
    except Exception as e:
        logging.error(f"Image search error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/conversations")
async def get_conversations():
    try:
        conversations = await db.conversations.find().sort("updated_at", -1).to_list(50)
        return {"conversations": conversations}
    except Exception as e:
        logging.error(f"Get conversations error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str):
    try:
        conversation = await db.conversations.find_one({"_id": conversation_id})
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
        return conversation
    except Exception as e:
        logging.error(f"Get conversation error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()