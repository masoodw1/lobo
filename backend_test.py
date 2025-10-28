#!/usr/bin/env python3
"""
TripCraft AI Backend Test Suite
Tests all backend endpoints and integrations
"""

import asyncio
import aiohttp
import json
import logging
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('/app/frontend/.env')

# Get backend URL from frontend env
BACKEND_URL = os.getenv('REACT_APP_BACKEND_URL', 'http://localhost:8001')
API_BASE_URL = f"{BACKEND_URL}/api"

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class TripCraftBackendTester:
    def __init__(self):
        self.session = None
        self.test_results = {}
        self.conversation_id = None
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def test_health_check(self):
        """Test root endpoint health check"""
        logger.info("Testing health check endpoint...")
        try:
            async with self.session.get(f"{API_BASE_URL}/") as response:
                if response.status == 200:
                    data = await response.json()
                    logger.info(f"✅ Health check passed: {data}")
                    self.test_results['health_check'] = {'status': 'PASS', 'response': data}
                    return True
                else:
                    logger.error(f"❌ Health check failed with status: {response.status}")
                    self.test_results['health_check'] = {'status': 'FAIL', 'error': f'Status {response.status}'}
                    return False
        except Exception as e:
            logger.error(f"❌ Health check error: {str(e)}")
            self.test_results['health_check'] = {'status': 'FAIL', 'error': str(e)}
            return False
    
    async def test_chat_endpoint(self):
        """Test chat endpoint with different modes"""
        logger.info("Testing chat endpoints...")
        
        test_cases = [
            {
                "name": "General Chat",
                "payload": {"message": "Plan a trip to Tokyo", "mode": "chat"},
                "expected_fields": ["conversation_id", "response", "mode"]
            },
            {
                "name": "Itinerary Mode",
                "payload": {"message": "Create 7-day itinerary for Bali", "mode": "itinerary"},
                "expected_fields": ["conversation_id", "response", "mode"]
            },
            {
                "name": "Flights Mode",
                "payload": {"message": "Find flights from NYC to London", "mode": "flights"},
                "expected_fields": ["conversation_id", "response", "mode"]
            },
            {
                "name": "Hotels Mode",
                "payload": {"message": "Find hotels in Paris", "mode": "hotels"},
                "expected_fields": ["conversation_id", "response", "mode"]
            }
        ]
        
        chat_results = {}
        
        for test_case in test_cases:
            try:
                logger.info(f"Testing {test_case['name']}...")
                
                # Add conversation_id if we have one from previous tests
                if self.conversation_id:
                    test_case["payload"]["conversation_id"] = self.conversation_id
                
                async with self.session.post(
                    f"{API_BASE_URL}/chat",
                    json=test_case["payload"],
                    headers={"Content-Type": "application/json"}
                ) as response:
                    
                    if response.status == 200:
                        data = await response.json()
                        
                        # Store conversation_id for subsequent tests
                        if "conversation_id" in data:
                            self.conversation_id = data["conversation_id"]
                        
                        # Verify expected fields
                        missing_fields = [field for field in test_case["expected_fields"] if field not in data]
                        
                        if not missing_fields and data.get("response"):
                            logger.info(f"✅ {test_case['name']} passed")
                            logger.info(f"   Response preview: {data['response'][:100]}...")
                            chat_results[test_case['name']] = {
                                'status': 'PASS',
                                'conversation_id': data.get('conversation_id'),
                                'response_length': len(data.get('response', ''))
                            }
                        else:
                            logger.error(f"❌ {test_case['name']} failed - Missing fields: {missing_fields}")
                            chat_results[test_case['name']] = {
                                'status': 'FAIL',
                                'error': f'Missing fields: {missing_fields}',
                                'response': data
                            }
                    else:
                        error_text = await response.text()
                        logger.error(f"❌ {test_case['name']} failed with status {response.status}: {error_text}")
                        chat_results[test_case['name']] = {
                            'status': 'FAIL',
                            'error': f'Status {response.status}: {error_text}'
                        }
                        
            except Exception as e:
                logger.error(f"❌ {test_case['name']} error: {str(e)}")
                chat_results[test_case['name']] = {'status': 'FAIL', 'error': str(e)}
        
        self.test_results['chat_endpoints'] = chat_results
        return all(result['status'] == 'PASS' for result in chat_results.values())
    
    async def test_flight_search(self):
        """Test flight search endpoint"""
        logger.info("Testing flight search endpoint...")
        
        payload = {
            "origin": "NYC",
            "destination": "LON", 
            "departure_date": "2025-12-01",
            "adults": 2,
            "max_results": 5
        }
        
        try:
            async with self.session.post(
                f"{API_BASE_URL}/flights/search",
                json=payload,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    if "flights" in data:
                        flights = data["flights"]
                        logger.info(f"✅ Flight search passed - Found {len(flights)} flights")
                        
                        # Log sample flight data if available
                        if flights:
                            sample_flight = flights[0]
                            logger.info(f"   Sample flight: {sample_flight.get('price', 'No price')} - {sample_flight.get('id', 'No ID')}")
                        
                        self.test_results['flight_search'] = {
                            'status': 'PASS',
                            'flights_count': len(flights),
                            'sample_data': flights[0] if flights else None
                        }
                        return True
                    else:
                        logger.error("❌ Flight search failed - No 'flights' field in response")
                        self.test_results['flight_search'] = {
                            'status': 'FAIL',
                            'error': 'No flights field in response',
                            'response': data
                        }
                        return False
                else:
                    error_text = await response.text()
                    logger.error(f"❌ Flight search failed with status {response.status}: {error_text}")
                    self.test_results['flight_search'] = {
                        'status': 'FAIL',
                        'error': f'Status {response.status}: {error_text}'
                    }
                    return False
                    
        except Exception as e:
            logger.error(f"❌ Flight search error: {str(e)}")
            self.test_results['flight_search'] = {'status': 'FAIL', 'error': str(e)}
            return False
    
    async def test_hotel_search(self):
        """Test hotel search endpoint"""
        logger.info("Testing hotel search endpoint...")
        
        payload = {
            "city_code": "PAR",
            "check_in": "2025-12-01",
            "check_out": "2025-12-05",
            "adults": 2
        }
        
        try:
            async with self.session.post(
                f"{API_BASE_URL}/hotels/search",
                json=payload,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    if "hotels" in data:
                        hotels = data["hotels"]
                        logger.info(f"✅ Hotel search passed - Found {len(hotels)} hotels")
                        
                        # Log sample hotel data if available
                        if hotels:
                            sample_hotel = hotels[0]
                            logger.info(f"   Sample hotel: {sample_hotel.get('name', 'No name')} - {sample_hotel.get('price', {}).get('total', 'No price')}")
                        
                        self.test_results['hotel_search'] = {
                            'status': 'PASS',
                            'hotels_count': len(hotels),
                            'sample_data': hotels[0] if hotels else None
                        }
                        return True
                    else:
                        logger.error("❌ Hotel search failed - No 'hotels' field in response")
                        self.test_results['hotel_search'] = {
                            'status': 'FAIL',
                            'error': 'No hotels field in response',
                            'response': data
                        }
                        return False
                else:
                    error_text = await response.text()
                    logger.error(f"❌ Hotel search failed with status {response.status}: {error_text}")
                    self.test_results['hotel_search'] = {
                        'status': 'FAIL',
                        'error': f'Status {response.status}: {error_text}'
                    }
                    return False
                    
        except Exception as e:
            logger.error(f"❌ Hotel search error: {str(e)}")
            self.test_results['hotel_search'] = {'status': 'FAIL', 'error': str(e)}
            return False
    
    async def test_itinerary_generation(self):
        """Test itinerary generation endpoint"""
        logger.info("Testing itinerary generation endpoint...")
        
        payload = {
            "destination": "Barcelona",
            "num_days": 5,
            "travel_style": "Adventure",
            "budget": "Mid-range",
            "interests": ["Food", "Culture", "History"]
        }
        
        try:
            async with self.session.post(
                f"{API_BASE_URL}/itinerary/generate",
                json=payload,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    if "itinerary" in data and data["itinerary"]:
                        itinerary = data["itinerary"]
                        logger.info(f"✅ Itinerary generation passed")
                        logger.info(f"   Itinerary preview: {itinerary[:150]}...")
                        
                        self.test_results['itinerary_generation'] = {
                            'status': 'PASS',
                            'itinerary_length': len(itinerary),
                            'preview': itinerary[:200]
                        }
                        return True
                    else:
                        logger.error("❌ Itinerary generation failed - No itinerary content")
                        self.test_results['itinerary_generation'] = {
                            'status': 'FAIL',
                            'error': 'No itinerary content',
                            'response': data
                        }
                        return False
                else:
                    error_text = await response.text()
                    logger.error(f"❌ Itinerary generation failed with status {response.status}: {error_text}")
                    self.test_results['itinerary_generation'] = {
                        'status': 'FAIL',
                        'error': f'Status {response.status}: {error_text}'
                    }
                    return False
                    
        except Exception as e:
            logger.error(f"❌ Itinerary generation error: {str(e)}")
            self.test_results['itinerary_generation'] = {'status': 'FAIL', 'error': str(e)}
            return False
    
    async def test_image_search(self):
        """Test destination image search endpoint"""
        logger.info("Testing image search endpoint...")
        
        payload = {
            "query": "Paris Eiffel Tower",
            "per_page": 5
        }
        
        try:
            async with self.session.post(
                f"{API_BASE_URL}/images/destination",
                json=payload,
                headers={"Content-Type": "application/json"}
            ) as response:
                
                if response.status == 200:
                    data = await response.json()
                    
                    if "images" in data:
                        images = data["images"]
                        logger.info(f"✅ Image search passed - Found {len(images)} images")
                        
                        # Log sample image data if available
                        if images:
                            sample_image = images[0]
                            logger.info(f"   Sample image: {sample_image.get('photographer', 'No photographer')} - {sample_image.get('id', 'No ID')}")
                        
                        self.test_results['image_search'] = {
                            'status': 'PASS',
                            'images_count': len(images),
                            'sample_data': images[0] if images else None
                        }
                        return True
                    else:
                        logger.error("❌ Image search failed - No 'images' field in response")
                        self.test_results['image_search'] = {
                            'status': 'FAIL',
                            'error': 'No images field in response',
                            'response': data
                        }
                        return False
                else:
                    error_text = await response.text()
                    logger.error(f"❌ Image search failed with status {response.status}: {error_text}")
                    self.test_results['image_search'] = {
                        'status': 'FAIL',
                        'error': f'Status {response.status}: {error_text}'
                    }
                    return False
                    
        except Exception as e:
            logger.error(f"❌ Image search error: {str(e)}")
            self.test_results['image_search'] = {'status': 'FAIL', 'error': str(e)}
            return False
    
    async def test_conversation_management(self):
        """Test conversation management endpoints"""
        logger.info("Testing conversation management endpoints...")
        
        conversation_results = {}
        
        # Test get all conversations
        try:
            async with self.session.get(f"{API_BASE_URL}/conversations") as response:
                if response.status == 200:
                    data = await response.json()
                    
                    if "conversations" in data:
                        conversations = data["conversations"]
                        logger.info(f"✅ Get conversations passed - Found {len(conversations)} conversations")
                        conversation_results['get_all'] = {
                            'status': 'PASS',
                            'count': len(conversations)
                        }
                    else:
                        logger.error("❌ Get conversations failed - No 'conversations' field")
                        conversation_results['get_all'] = {
                            'status': 'FAIL',
                            'error': 'No conversations field in response'
                        }
                else:
                    error_text = await response.text()
                    logger.error(f"❌ Get conversations failed with status {response.status}: {error_text}")
                    conversation_results['get_all'] = {
                        'status': 'FAIL',
                        'error': f'Status {response.status}: {error_text}'
                    }
        except Exception as e:
            logger.error(f"❌ Get conversations error: {str(e)}")
            conversation_results['get_all'] = {'status': 'FAIL', 'error': str(e)}
        
        # Test get specific conversation (if we have a conversation_id from chat tests)
        if self.conversation_id:
            try:
                async with self.session.get(f"{API_BASE_URL}/conversations/{self.conversation_id}") as response:
                    if response.status == 200:
                        data = await response.json()
                        
                        if "_id" in data and "messages" in data:
                            logger.info(f"✅ Get specific conversation passed - {len(data['messages'])} messages")
                            conversation_results['get_specific'] = {
                                'status': 'PASS',
                                'messages_count': len(data['messages'])
                            }
                        else:
                            logger.error("❌ Get specific conversation failed - Missing required fields")
                            conversation_results['get_specific'] = {
                                'status': 'FAIL',
                                'error': 'Missing required fields in response'
                            }
                    else:
                        error_text = await response.text()
                        logger.error(f"❌ Get specific conversation failed with status {response.status}: {error_text}")
                        conversation_results['get_specific'] = {
                            'status': 'FAIL',
                            'error': f'Status {response.status}: {error_text}'
                        }
            except Exception as e:
                logger.error(f"❌ Get specific conversation error: {str(e)}")
                conversation_results['get_specific'] = {'status': 'FAIL', 'error': str(e)}
        else:
            logger.warning("⚠️ Skipping specific conversation test - no conversation_id available")
            conversation_results['get_specific'] = {
                'status': 'SKIP',
                'reason': 'No conversation_id available from chat tests'
            }
        
        self.test_results['conversation_management'] = conversation_results
        return all(result['status'] in ['PASS', 'SKIP'] for result in conversation_results.values())
    
    async def run_all_tests(self):
        """Run all backend tests"""
        logger.info(f"Starting TripCraft AI Backend Tests...")
        logger.info(f"Backend URL: {API_BASE_URL}")
        
        test_functions = [
            ("Health Check", self.test_health_check),
            ("Chat Endpoints", self.test_chat_endpoint),
            ("Flight Search", self.test_flight_search),
            ("Hotel Search", self.test_hotel_search),
            ("Itinerary Generation", self.test_itinerary_generation),
            ("Image Search", self.test_image_search),
            ("Conversation Management", self.test_conversation_management)
        ]
        
        passed_tests = 0
        total_tests = len(test_functions)
        
        for test_name, test_func in test_functions:
            logger.info(f"\n{'='*50}")
            logger.info(f"Running {test_name} Test")
            logger.info(f"{'='*50}")
            
            try:
                result = await test_func()
                if result:
                    passed_tests += 1
                    logger.info(f"✅ {test_name} - PASSED")
                else:
                    logger.error(f"❌ {test_name} - FAILED")
            except Exception as e:
                logger.error(f"❌ {test_name} - ERROR: {str(e)}")
        
        # Print final summary
        logger.info(f"\n{'='*60}")
        logger.info(f"FINAL TEST SUMMARY")
        logger.info(f"{'='*60}")
        logger.info(f"Tests Passed: {passed_tests}/{total_tests}")
        logger.info(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        # Print detailed results
        logger.info(f"\nDetailed Results:")
        for test_name, results in self.test_results.items():
            if isinstance(results, dict) and 'status' in results:
                status = results['status']
                logger.info(f"  {test_name}: {status}")
                if status == 'FAIL' and 'error' in results:
                    logger.info(f"    Error: {results['error']}")
            else:
                # Handle nested results (like chat_endpoints)
                for sub_test, sub_result in results.items():
                    status = sub_result.get('status', 'UNKNOWN')
                    logger.info(f"  {test_name} - {sub_test}: {status}")
                    if status == 'FAIL' and 'error' in sub_result:
                        logger.info(f"    Error: {sub_result['error']}")
        
        return self.test_results

async def main():
    """Main test runner"""
    async with TripCraftBackendTester() as tester:
        results = await tester.run_all_tests()
        return results

if __name__ == "__main__":
    asyncio.run(main())