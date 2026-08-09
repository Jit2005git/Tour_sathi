import { GoogleGenAI } from '@google/genai';
import { Trip, ChecklistItem } from '../types';

export const getGeminiClient = (apiKey?: string) => {
  const key = apiKey || (import.meta as any).env?.VITE_GEMINI_API_KEY || (import.meta as any).env?.GEMINI_API_KEY || '';
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  try {
    return new GoogleGenAI({ apiKey: key });
  } catch (e) {
    console.warn('Failed to initialize GoogleGenAI client:', e);
    return null;
  }
};

export const queryTravelAssistant = async (
  prompt: string,
  currentTrip?: Trip | null,
  apiKey?: string
): Promise<string> => {
  const client = getGeminiClient(apiKey);
  
  if (client) {
    try {
      const tripContext = currentTrip
        ? `The user is currently planning or taking a trip:
- Origin: ${currentTrip.originCity} (${currentTrip.origin})
- Destination: ${currentTrip.destinationCity} (${currentTrip.destination})
- Carrier/Flight: ${currentTrip.airline} ${currentTrip.flightNumber}
- Departure Date: ${currentTrip.date}, Departure Time: ${currentTrip.departureTime}
- Terminal & Gate: ${currentTrip.terminal}, ${currentTrip.gate}
- Seat: ${currentTrip.seat} (${currentTrip.seatClass})`
        : 'No specific trip is selected yet.';

      const systemInstruction = `You are the AI Travel Concierge for "Travel Day Companion", an editorial luxury travel webapp.
Provide elegant, concise, highly helpful travel guidance.
Format your answer with clear markdown headings, bullet points, and practical advice. Keep the tone sophisticated, calm, and inspiring.
${tripContext}`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemInstruction}\n\nUser Question: ${prompt}`,
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (e: any) {
      console.warn('Gemini API query error, falling back to local engine:', e);
    }
  }

  // Fallback intelligent response generator
  return generateLocalSmartResponse(prompt, currentTrip);
};

export const generateSmartPackingList = async (
  destination: string,
  durationDays: number,
  weatherSummary: string,
  apiKey?: string
): Promise<ChecklistItem[]> => {
  const client = getGeminiClient(apiKey);

  if (client) {
    try {
      const prompt = `Generate a comprehensive packing checklist for a ${durationDays}-day trip to ${destination}. The expected weather is "${weatherSummary}".
Respond ONLY with a valid JSON array of objects with the schema:
[
  {"text": "Passport & physical copy", "category": "documents"},
  {"text": "Universal power adapter", "category": "electronics"},
  {"text": "Light waterproof jacket", "category": "clothing"},
  {"text": "Travel toothbrush & paste", "category": "toiletries"},
  {"text": "Reusable water bottle", "category": "essentials"}
]
Categories must be strictly one of: 'documents', 'electronics', 'clothing', 'toiletries', 'essentials'. Provide 10-14 high-value curated items.`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      if (response && response.text) {
        const cleaned = response.text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item, idx) => ({
            id: `pack-ai-${Date.now()}-${idx}`,
            text: item.text,
            category: item.category || 'essentials',
            completed: false,
          }));
        }
      }
    } catch (e) {
      console.warn('Failed to parse AI packing response, fallback to curated list:', e);
    }
  }

  return generateLocalPackingList(destination, weatherSummary);
};

export const parseBookingTextToTrip = async (
  rawText: string,
  apiKey?: string
): Promise<Partial<Trip> | null> => {
  const client = getGeminiClient(apiKey);

  if (client) {
    try {
      const prompt = `Extract flight or train itinerary details from the text below.
Respond with ONLY valid JSON with this exact schema:
{
  "type": "flight", // or "train"
  "flightNumber": "UA 2420",
  "airline": "United Airlines",
  "origin": "SFO",
  "originCity": "San Francisco",
  "destination": "JFK",
  "destinationCity": "New York",
  "date": "2024-11-15",
  "departureTime": "08:30 AM",
  "arrivalTime": "05:00 PM",
  "cost": 650,
  "seat": "14A",
  "gate": "Gate G4",
  "terminal": "Terminal 3"
}

Text to parse:
"""
${rawText}
"""`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      if (response && response.text) {
        const cleaned = response.text.replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return parsed;
      }
    } catch (e) {
      console.warn('AI Parsing error, fallback to regex heuristics:', e);
    }
  }

  // Regex heuristic parser
  return parseBookingTextHeuristically(rawText);
};

// Fallback response engine for instant offline travel queries
function generateLocalSmartResponse(prompt: string, trip?: Trip | null): string {
  const lower = prompt.toLowerCase();
  const destCity = trip?.destinationCity || 'your destination';
  const originCity = trip?.originCity || 'your origin';
  const flight = trip?.flightNumber || 'your flight';

  if (lower.includes('baggage') || lower.includes('luggage') || lower.includes('carry on')) {
    return `### 🧳 Baggage & Carry-on Protocol
For **${trip?.airline || 'Standard Airline Carriers'}**:
- **Personal Item**: Must fit under the seat in front of you (e.g., small backpack, briefcase, tote max 18 x 14 x 8 in).
- **Carry-on Bag**: 1 piece up to 22 x 14 x 9 in including wheels & handles. Maximum weight is typically 10 kg (22 lbs).
- **Checked Baggage**: Standard allowance is up to 23 kg (50 lbs) with maximum dimensions of 62 linear inches (158 cm).
- **Pro Tip**: Keep all lithium battery power banks, prescription medications, and travel documents in your cabin bag — never check them into cargo.`;
  }

  if (lower.includes('terminal') || lower.includes('lounge') || lower.includes('gate') || lower.includes('transit')) {
    return `### 🏛️ Terminal & Airport Navigation
For your departure from **${originCity} (${trip?.origin || 'Airport'})**:
- **Security Checkpoints**: Arrive at least 2 hours before domestic flights and 3 hours before long-haul international flights.
- **Lounge Access**: Priority Pass and airline club lounges are available past the main security checkpoint near ${trip?.terminal || 'Terminal 3'}.
- **Gate Arrival**: Gates generally open 45 minutes prior to departure and close strictly 15 minutes before wheels-up.`;
  }

  if (lower.includes('food') || lower.includes('eat') || lower.includes('restaurant') || lower.includes('coffee') || lower.includes('guide')) {
    return `### ☕ Curated Recommendations for ${destCity}
Here are handpicked spots for authentic culinary and cultural experiences:
1. **Artisan Morning Espresso**: Seek out independent roasters in the cultural arts district for single-origin filter coffees.
2. **Signature Dinner**: Book a table at a classic neighborhood bistro offering seasonal farm-to-table tasting courses.
3. **Evening Panorama**: Visit the central observatory deck or high-floor cocktail lounge for sunset views across the skyline.
4. **Local Secret**: Explore the historic covered arcade market for regional street specialties before noon.`;
  }

  if (lower.includes('weather') || lower.includes('temperature') || lower.includes('rain') || lower.includes('dress')) {
    return `### ⛅ Climate & Wardrobe Briefing for ${destCity}
- **Current Outlook**: ${trip?.destinationIntel?.weatherCondition || 'Mild and pleasant conditions'} with temperatures around ${trip?.destinationIntel?.weatherTempF || 68}°F (${trip?.destinationIntel?.weatherTempC || 20}°C).
- **Layering Advice**: Bring breathable daytime layers (merino wool or crisp linen) paired with a lightweight tailored coat or windbreaker for evening temperature drops.
- **Footwear**: Comfortable leather walking sneakers or loafers suitable for 12,000+ daily steps across urban cobblestones.`;
  }

  return `### ✈️ Travel Concierge Briefing
Regarding: **"${prompt}"**

- **Itinerary Reference**: Tracking **${flight}** from **${originCity}** to **${destCity}**.
- **Day-of-Travel Readiness**: Confirm you have completed your online check-in and added the mobile boarding pass to your wallet.
- **Local Time Difference**: ${destCity} is operating on standard local time. Keep hydrated and adjust your sleep schedule 24 hours prior to departure to minimize jet lag.
- **Assistance Note**: Need custom packing suggestions, restaurant bookings, or transit cards? Feel free to ask!`;
}

function generateLocalPackingList(destination: string, weather: string): ChecklistItem[] {
  const isCold = weather.toLowerCase().includes('snow') || weather.toLowerCase().includes('cold') || weather.toLowerCase().includes('rain');
  
  return [
    { id: `c-${Date.now()}-1`, text: 'Physical Passport & Color Copy', category: 'documents', completed: true },
    { id: `c-${Date.now()}-2`, text: 'International Driver’s Permit & Insurance Cards', category: 'documents', completed: false },
    { id: `c-${Date.now()}-3`, text: 'Universal Power Adapter & USB-C Cables', category: 'electronics', completed: true },
    { id: `c-${Date.now()}-4`, text: 'Noise-Cancelling Headphones & Flight Splitter', category: 'electronics', completed: false },
    { id: `c-${Date.now()}-5`, text: 'High-Capacity Power Bank (Anker 10k mAh)', category: 'electronics', completed: false },
    { id: `c-${Date.now()}-6`, text: isCold ? 'Merino Wool Sweaters & Thermal Layer' : 'Breathable Linen Shirts & Trousers', category: 'clothing', completed: false },
    { id: `c-${Date.now()}-7`, text: isCold ? 'Waterproof Trench Coat & Wool Scarf' : 'UV Protection Sunglasses & Linen Sun Hat', category: 'clothing', completed: false },
    { id: `c-${Date.now()}-8`, text: 'TSA-Compliant Clear Toiletry Bag (<100ml)', category: 'toiletries', completed: false },
    { id: `c-${Date.now()}-9`, text: 'Prescription Medication & Travel First-Aid', category: 'toiletries', completed: true },
    { id: `c-${Date.now()}-10`, text: 'Memory Foam Neck Pillow & Eye Mask', category: 'essentials', completed: false },
    { id: `c-${Date.now()}-11`, text: `Local Currency (${destination} Cash Reserve)`, category: 'essentials', completed: false },
  ];
}

function parseBookingTextHeuristically(text: string): Partial<Trip> {
  const result: Partial<Trip> = {
    type: text.toLowerCase().includes('train') || text.toLowerCase().includes('amtrak') || text.toLowerCase().includes('shinkansen') ? 'train' : 'flight',
  };

  // Match flight numbers like UA 2420, BA 286, AF 009, JL 001
  const flightMatch = text.match(/\b([A-Z]{2,3}\s?\d{2,4})\b/i);
  if (flightMatch) {
    result.flightNumber = flightMatch[1].toUpperCase();
  }

  // Match IATA codes e.g. SFO to JFK or LHR to CDG
  const routeMatch = text.match(/\b([A-Z]{3})\s*(?:to|->|-|–)\s*([A-Z]{3})\b/i);
  if (routeMatch) {
    result.origin = routeMatch[1].toUpperCase();
    result.destination = routeMatch[2].toUpperCase();
  }

  // Match dates like 2024-11-20 or Nov 24, 2024
  const dateMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (dateMatch) {
    result.date = dateMatch[1];
  }

  return result;
}
