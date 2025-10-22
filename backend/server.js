const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Keys from environment variables
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

// Helper function to generate itinerary with Gemini AI
async function generateWithGemini(prompt) {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    throw new Error('Failed to generate content with AI');
  }
}

// Helper function to remove Markdown formatting from strings
function cleanText(text) {
  if (typeof text !== 'string') return text;
  // Regex to remove common Markdown symbols for bold (**), italics (*), and underlines (__)
  return text.replace(/(\*\*|\*|__)/g, '').trim();
}

// Helper function to remove Markdown and extraneous characters
function cleanText(text) {
  if (typeof text !== 'string') return text;
  // Aggressive cleaning: remove **bold**, *italics*, trailing dashes, and common currency/bracket garbage
  let cleaned = text.replace(/(\*\*|\*|__)/g, '').trim();
  // Remove trailing pricing details and incomplete parentheticals like the one seen
  cleaned = cleaned.replace(/\s*\(approx\..*\)/i, '');
  cleaned = cleaned.replace(/\s*\(₹[\d\s,-]+\)/i, '');
  cleaned = cleaned.replace(/--+$/, '').trim(); // Remove trailing dashes
  cleaned = cleaned.replace(/\.$/, '').trim(); // Remove trailing periods
  return cleaned.trim();
}

// Helper function to parse AI response into structured itinerary
function parseItinerary(aiResponse, days, destination, budget = "moderate") {
  const itinerary = [];

  // --- 1️⃣ Split response into day blocks ---
  const dayMatches = aiResponse.match(/Day \d+:\s*(.+?)(?=\n*Day \d+:|$)/gs);

  if (dayMatches && dayMatches.length > 0) {
    dayMatches.forEach((dayText, index) => {
      // --- 2️⃣ Extract Meals ---
      const mealsMatch = dayText.match(/Meals:\s*(.*)/i);
      const meals = mealsMatch && mealsMatch[1]
        ? cleanText(mealsMatch[1])
        : 'Try local thali, street snacks, or regional dishes';

      // --- 3️⃣ Extract Accommodation/Stay ---
      const stayMatch =
        dayText.match(/Stay:\s*(.*)/i) ||
        dayText.match(/Accommodation:\s*(.*)/i);
      const accommodation = stayMatch && stayMatch[1]
        ? cleanText(stayMatch[1])
        : `Stay in a local guesthouse or homestay within ${budget} range`;

      // --- 4️⃣ Extract Title ---
      const titleMatch = dayText.match(/Day \d+:\s*(.+)/i);
      const rawTitle = titleMatch && titleMatch[1]
        ? titleMatch[1].split('\n')[0].trim()
        : '';
      const title = cleanText(rawTitle) || (
        index === 0
          ? `Arrival in ${destination}`
          : index === days - 1
          ? `Departure from ${destination}`
          : `Exploring ${destination}`
      );

      // --- 5️⃣ Extract Activities ---
      const activities = [];
      const activityLines = dayText.match(/[-•]\s*(.+)/g) || [];
      activityLines.forEach(line => {
        const cleanedLine = line.replace(/[-•]\s*/, '');

        // Filter out noise like prices or lodging info
        if (
          cleanedLine.match(/^\s*[\s₹\d.,-]+\s*\)?$/) ||
          cleanedLine.toLowerCase().includes('guesthouse') ||
          cleanedLine.toLowerCase().includes('hotel')
        ) {
          return;
        }

        const cleanedActivity = cleanText(cleanedLine);
        if (cleanedActivity) activities.push(cleanedActivity);
      });

      // --- 6️⃣ Push structured day object ---
      itinerary.push({
        day: index + 1,
        title,
        activities: activities.slice(0, 4),
        meals,
        accommodation
      });
    });
  }

  // --- 7️⃣ Fallback if AI output incomplete or invalid ---
  if (itinerary.length < days) {
    
    for (let i = 0; i < days; i++) {
      itinerary.push({
        day: i + 1,
        title:
          i === 0
            ? `Arrival in ${destination}`
            : i === days - 1
            ? `Departure from ${destination}`
            : `Hidden Gems of ${destination}`,
        activities: [
          `Morning: Visit a local landmark in ${destination}`,
          `Afternoon: Explore nearby markets or nature spots`,
          `Evening: Dine at a family-run restaurant or food stall`,
        ],
        meals: `Try authentic local cuisine — budget around ₹${budget === "luxury" ? "1500–2500" : budget === "mid" ? "800–1200" : "300–600"} per person`,
        accommodation: `Stay in a ${budget}-range hotel or local homestay near central ${destination}`
      });
    }
  }

  return itinerary;
}

// Fallback itinerary generator
function generateFallbackItinerary(destination, days, interests, budget) {
  const activities = {
    culture: ['Visit local museums', 'Explore historical sites', 'Attend cultural show', 'Visit art galleries', 'Heritage walk'],
    adventure: ['Hiking expedition', 'Water sports', 'Rock climbing', 'Zip-lining adventure', 'Paragliding'],
    food: ['Food tour', 'Cooking class', 'Visit local markets', 'Fine dining experience', 'Street food tour'],
    nature: ['National park visit', 'Wildlife safari', 'Botanical gardens', 'Scenic viewpoints', 'Nature trail'],
    nightlife: ['Visit popular bars', 'Night market', 'Live music venue', 'Rooftop lounge', 'Dance clubs'],
    shopping: ['Local bazaars', 'Shopping districts', 'Artisan markets', 'Souvenir hunting', 'Vintage shops'],
    relaxation: ['Spa treatment', 'Beach time', 'Yoga session', 'Meditation retreat', 'Wellness center'],
    photography: ['Sunrise photography', 'Street photography tour', 'Landmark photoshoot', 'Golden hour spots', 'Photo walk']
  };

  const itinerary = [];
  for (let i = 0; i < days; i++) {
    const dayActivities = [];
    interests.forEach(interest => {
      if (activities[interest]) {
        const randomActivity = activities[interest][Math.floor(Math.random() * activities[interest].length)];
        dayActivities.push(randomActivity);
      }
    });

    itinerary.push({
      day: i + 1,
      title: i === 0 ? `Arrival in ${destination}` : i === days - 1 ? `Departure from ${destination}` : `Exploring ${destination}`,
      activities: dayActivities.slice(0, 3),
      meals: budget === 'luxury' ? 'Fine dining restaurants' : budget === 'moderate' ? 'Local restaurants' : 'Street food & cafes',
      accommodation: budget === 'luxury' ? '5-star hotel' : budget === 'moderate' ? '3-4 star hotel' : 'Budget hostel/guesthouse'
    });
  }

  return itinerary;
}

// Routes

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'AI Travel Guide API is running!',
    version: '1.0.0',
    endpoints: {
      weather: 'GET /api/weather/:city',
      generateItinerary: 'POST /api/generate-itinerary'
    }
  });
});
function parseAIJson(rawText) {
  if (!rawText) return null;

  // 1️⃣ Remove code fences
  let cleaned = rawText.replace(/```(json)?/gi, '').trim();

  // 2️⃣ Extract first [...] block
  const firstBracket = cleaned.indexOf('[');
  const lastBracket = cleaned.lastIndexOf(']');
  if (firstBracket === -1 || lastBracket === -1) return null;

  cleaned = cleaned.slice(firstBracket, lastBracket + 1);

  // 3️⃣ Replace smart quotes with normal quotes
  cleaned = cleaned.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");

  // 4️⃣ Remove trailing commas before closing braces/brackets
  cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("JSON Parse Error:", err.message);
    return null;
  }
}


// Get weather information
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;
    console.log(`Fetching weather for city: ${city}`);
    if (!OPENWEATHER_API_KEY) {
      return res.status(500).json({
        error: 'Weather API key not configured'
      });
    }
    console.log('Using OpenWeather API Key:', OPENWEATHER_API_KEY ? '✅ Present' : '❌ Missing');
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          q: city,
          appid: OPENWEATHER_API_KEY,
          units: 'metric'
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Weather API Error:', error.message);
    res.status(500).json({
      error: 'Failed to fetch weather data',
      message: error.response?.data?.message || error.message
    });
  }
});
app.post('/api/generate-itinerary', async (req, res) => {
  try {
    const { destination, startDate, endDate, days, interests, budget } = req.body;

    if (!destination || !days || !interests || interests.length === 0) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['destination', 'days', 'interests']
      });
    }

    let itinerary = [];

    // Map interest codes to readable labels
    const interestLabels = interests.map(i => {
      const labels = {
        culture: 'Culture & Heritage',
        adventure: 'Adventure',
        food: 'Food & Cuisine',
        nature: 'Nature & Wildlife',
        nightlife: 'Nightlife',
        shopping: 'Shopping',
        relaxation: 'Relaxation',
        photography: 'Photography'
      };
      return labels[i] || i;
    }).join(', ');

    // Attempt AI-generated itinerary
    if (GEMINI_API_KEY) {
      try {
        const prompt = `
You are a local travel planner from ${destination}.
Create a ${days}-day itinerary in strict JSON format with day, title, activities, meals, and accommodation.
Include local spots, meals, timing hints, and insider tips. Do NOT include any extra text outside JSON.

Example JSON structure:
[
  {
    "day": 1,
    "title": "Title for the day",
    "activities": [
      "Morning: Visit <place> for <activity>",
      "Afternoon: Explore <spot>",
      "Evening: Try <local dish> at <restaurant>"
    ],
    "meals": "Meals description",
    "accommodation": "Hotel or lodging suggestion"
  }
]

Trip Details:
- Destination: ${destination}
- Dates: ${startDate || 'N/A'} to ${endDate || 'N/A'}
- Duration: ${days} days
- Interests: ${interestLabels}
- Budget: ${budget || 'moderate'}
`;

        const aiResponse = await generateWithGemini(prompt);

        // Parse AI JSON safely
        try {
          const parsed = parseAIJson(aiResponse);

          if (Array.isArray(parsed) && parsed.length > 0) {
            itinerary = parsed.map(d => ({
              day: d.day,
              title: cleanText(d.title),
              activities: (d.activities || []).map(cleanText),
              meals: cleanText(d.meals),
              accommodation: cleanText(d.accommodation)
            }));
          }
        } catch (jsonErr) {
          console.error("JSON Parse Error:", jsonErr.message);
        }

      } catch (err) {
        console.error("AI Error:", err.message);
      }
    }

    // Fallback if AI fails or output is incomplete
    if (!Array.isArray(itinerary) || itinerary.length < days) {
      console.log("⚠️ Using fallback itinerary");
      itinerary = generateFallbackItinerary(destination, days, interests, budget);
    }

    // Final response
    res.json({
      success: true,
      destination,
      days,
      itinerary: itinerary.map(d => ({
        day: d.day || 0,
        title: cleanText(d.title || ''),
        activities: (d.activities || [])
          .map(a => cleanText(a))
          .filter(a => a.length > 0),
        meals: cleanText(d.meals || `Try local dishes like ${destination} street food.`),
        accommodation: cleanText(d.accommodation || `Stay near city center within ${budget || 'moderate'} budget.`)
      })),
      generatedAt: new Date().toISOString()
    });

  } catch (err) {
    console.error("Server Error:", err);
    res.status(500).json({
      error: "Failed to generate itinerary",
      message: err.message
    });
  }
});




// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📍 API Base URL: http://localhost:${PORT}/api`);
  console.log(`🔑 Gemini API: ${GEMINI_API_KEY ? '✅ Configured' : '❌ Not configured'}`);
  console.log(`🌤️  Weather API: ${OPENWEATHER_API_KEY ? '✅ Configured' : '❌ Not configured'}`);
});

module.exports = app;