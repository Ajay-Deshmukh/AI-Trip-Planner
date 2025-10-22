  import React, { useState } from 'react';
  import { Calendar, MapPin, Clock, Cloud, Sun, CloudRain, Wind, Sparkles, Compass, Globe, Mountain, Umbrella, Camera, Coffee, Menu, X } from 'lucide-react';

  //

  const API_URL = 'http://localhost:5000/api'; // Backend URL

  const TravelGuideApp = () => {
    const [activeTab, setActiveTab] = useState('itinerary');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Itinerary Builder State
    const [destination, setDestination] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [interests, setInterests] = useState([]);
    const [budget, setBudget] = useState('moderate');
    const [generatedItinerary, setGeneratedItinerary] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [thinkingProcess, setThinkingProcess] = useState([]);
    const [weather, setWeather] = useState(null);
    const [error, setError] = useState(null);

    const interestOptions = [
      { id: 'culture', label: 'Culture & Heritage', icon: '🏛️' },
      { id: 'adventure', label: 'Adventure', icon: '⛰️' },
      { id: 'food', label: 'Food & Cuisine', icon: '🍜' },
      { id: 'nature', label: 'Nature & Wildlife', icon: '🌿' },
      { id: 'nightlife', label: 'Nightlife', icon: '🌃' },
      { id: 'shopping', label: 'Shopping', icon: '🛍️' },
      { id: 'relaxation', label: 'Relaxation', icon: '🧘' },
      { id: 'photography', label: 'Photography', icon: '📸' }
    ];

    const suggestedTrips = [
      {
        id: 1,
        destination: 'Bali, Indonesia',
        image: '🏝️',
        highlights: ['Pristine beaches', 'Ancient temples', 'Rice terraces', 'Vibrant culture'],
        bestTime: 'April - October',
        duration: '7-10 days',
        budget: 'Moderate',
        description: 'Experience the perfect blend of spirituality, natural beauty, and adventure.'
      },
      {
        id: 2,
        destination: 'Santorini, Greece',
        image: '🇬🇷',
        highlights: ['White-washed buildings', 'Stunning sunsets', 'Local wineries', 'Ancient ruins'],
        bestTime: 'May - September',
        duration: '5-7 days',
        budget: 'Luxury',
        description: 'Iconic white buildings and blue domes overlooking the Aegean Sea.'
      },
      {
        id: 3,
        destination: 'Kyoto, Japan',
        image: '🏯',
        highlights: ['Historic temples', 'Cherry blossoms', 'Traditional geishas', 'Tea ceremonies'],
        bestTime: 'March - May',
        duration: '5-7 days',
        budget: 'Moderate',
        description: 'Immerse yourself in traditional Japanese culture and stunning seasonal beauty.'
      },
      {
        id: 4,
        destination: 'Iceland',
        image: '🏔️',
        highlights: ['Northern lights', 'Geothermal pools', 'Waterfalls', 'Glaciers'],
        bestTime: 'June - August',
        duration: '7-10 days',
        budget: 'Luxury',
        description: 'Witness dramatic landscapes and natural phenomena in the land of fire and ice.'
      },
      {
        id: 5,
        destination: 'Dubai, UAE',
        image: '🏙️',
        highlights: ['Burj Khalifa', 'Desert safaris', 'Luxury shopping', 'Modern architecture'],
        bestTime: 'November - March',
        duration: '4-6 days',
        budget: 'Luxury',
        description: 'Experience futuristic luxury and Arabian traditions in one spectacular city.'
      },
      {
        id: 6,
        destination: 'New Zealand',
        image: '🥝',
        highlights: ['Fjords & mountains', 'Adventure sports', 'Maori culture', 'Wine regions'],
        bestTime: 'December - February',
        duration: '10-14 days',
        budget: 'Moderate',
        description: 'Explore Middle Earth with breathtaking landscapes and thrilling adventures.'
      }
    ];

    const toggleInterest = (interestId) => {
      setInterests(prev =>
        prev.includes(interestId)
          ? prev.filter(i => i !== interestId)
          : [...prev, interestId]
      );
    };

    const calculateDays = (start, end) => {
      const startD = new Date(start);
      const endD = new Date(end);
      return Math.ceil((endD - startD) / (1000 * 60 * 60 * 24)) + 1;
    };
    const cleanText = (text) => {
      if (typeof text !== 'string') return text;
      return text.replace(/(\*\*|\*|__)/g, '').trim();
    };

    const fetchWeather = async (city) => {
      try {
        const response = await fetch(`${API_URL}/weather/${encodeURIComponent(city)}`);
        if (response.ok) {
          const data = await response.json();
          setWeather(data);
        }
      } catch (error) {
        console.log('Weather data unavailable');
      }
    };

    const generateItinerary = async () => {
      if (!destination || !startDate || !endDate || interests.length === 0) {
        setError('Please fill in all required fields');
        return;
      }

      setIsGenerating(true);
      setThinkingProcess([]);
      setGeneratedItinerary(null);
      setError(null);

      // Simulate thinking process
      const thoughts = [
        `Analyzing destination: ${destination}...`,
        `Calculating trip duration: ${calculateDays(startDate, endDate)} days...`,
        `Matching interests: ${interests.map(i => interestOptions.find(o => o.id === i)?.label).join(', ')}...`,
        `Optimizing itinerary for ${budget} budget...`,
        `Generating personalized recommendations...`
      ];

      for (let i = 0; i < thoughts.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 800));
        setThinkingProcess(prev => [...prev, thoughts[i]]);
      }

      try {
        // Fetch weather
        await fetchWeather(destination);

        // Call backend API
        const days = calculateDays(startDate, endDate);
        const response = await fetch(`${API_URL}/generate-itinerary`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            destination,
            startDate,
            endDate,
            days,
            interests,
            budget
          })
        });
        console.log(response)
        if (!response.ok) {
          throw new Error('Failed to generate itinerary');
        }

        const data = await response.json();
        setGeneratedItinerary(data.itinerary);
      } catch (error) {
        setError('Failed to generate itinerary. Please try again.');
        console.error('Error:', error);
      } finally {
        setIsGenerating(false);
      }
    };
    
    const getWeatherIcon = (weather) => {
      if (!weather) return <Cloud className="w-6 h-6" />;
      const main = weather.weather[0].main.toLowerCase();
      if (main.includes('rain')) return <CloudRain className="w-6 h-6" />;
      if (main.includes('cloud')) return <Cloud className="w-6 h-6" />;
      return <Sun className="w-6 h-6" />;
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        {/* Header */}
        <header className="bg-white shadow-lg sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-2 rounded-xl">
                  <Compass className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    AI Travel Guide
                  </h1>
                  <p className="text-sm text-gray-500">Your Personal Tour Planner</p>
                </div>
              </div>

              <nav className="hidden md:flex space-x-4">
                <button
                  onClick={() => setActiveTab('itinerary')}
                  className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'itinerary'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  Create Itinerary
                </button>
                <button
                  onClick={() => setActiveTab('suggestions')}
                  className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'suggestions'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  Suggested Trips
                </button>
              </nav>

              <button
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {mobileMenuOpen && (
              <div className="md:hidden pb-4 space-y-2">
                <button
                  onClick={() => { setActiveTab('itinerary'); setMobileMenuOpen(false); }}
                  className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'itinerary'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  Create Itinerary
                </button>
                <button
                  onClick={() => { setActiveTab('suggestions'); setMobileMenuOpen(false); }}
                  className={`w-full px-4 py-3 rounded-lg font-medium transition-all ${activeTab === 'suggestions'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  Suggested Trips
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'itinerary' ? (
            <div className="space-y-8">
              {/* Input Form */}
              <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
                <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Build Your Perfect Itinerary
                </h2>

                {error && (
                  <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                    {error}
                  </div>
                )}

                <div className="space-y-6">
                  {/* Destination */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <MapPin className="inline w-4 h-4 mr-1" />
                      Destination
                    </label>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g., Paris, Tokyo, New York"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <Calendar className="inline w-4 h-4 mr-1" />
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <Calendar className="inline w-4 h-4 mr-1" />
                        End Date
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Budget Level
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {['budget', 'moderate', 'luxury'].map(level => (
                        <button
                          key={level}
                          onClick={() => setBudget(level)}
                          className={`px-4 py-3 rounded-xl font-medium capitalize transition-all ${budget === level
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Interests */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      <Sparkles className="inline w-4 h-4 mr-1" />
                      Your Interests (Select at least one)
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {interestOptions.map(interest => (
                        <button
                          key={interest.id}
                          onClick={() => toggleInterest(interest.id)}
                          className={`p-3 rounded-xl font-medium text-sm transition-all ${interests.includes(interest.id)
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg scale-105'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                          <span className="text-2xl mb-1 block">{interest.icon}</span>
                          {interest.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Generate Button */}
                  <button
                    onClick={generateItinerary}
                    disabled={isGenerating}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGenerating ? (
                      <span className="flex items-center justify-center">
                        <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                        Generating Your Perfect Trip...
                      </span>
                    ) : (
                      'Generate Itinerary'
                    )}
                  </button>
                </div>
              </div>

              {/* Thinking Process */}
              {thinkingProcess.length > 0 && (
                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-indigo-600" />
                    AI Thinking Process
                  </h3>
                  <div className="space-y-2">
                    {thinkingProcess.map((thought, idx) => (
                      <div key={idx} className="flex items-start space-x-3 animate-fade-in">
                        <div className="w-2 h-2 bg-indigo-600 rounded-full mt-2"></div>
                        <p className="text-gray-700">{thought}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Weather Info */}
              {weather && (
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl shadow-xl p-6 text-white">
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    {getWeatherIcon(weather)}
                    <span className="ml-2">Current Weather in {destination}</span>
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm opacity-90">Temperature</p>
                      <p className="text-2xl font-bold">{Math.round(weather.main.temp)}°C</p>
                    </div>
                    <div>
                      <p className="text-sm opacity-90">Feels Like</p>
                      <p className="text-2xl font-bold">{Math.round(weather.main.feels_like)}°C</p>
                    </div>
                    <div>
                      <p className="text-sm opacity-90">Conditions</p>
                      <p className="text-lg font-semibold capitalize">{weather.weather[0].description}</p>
                    </div>
                    <div>
                      <p className="text-sm opacity-90">Humidity</p>
                      <p className="text-2xl font-bold">{weather.main.humidity}%</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Generated Itinerary */}
              {generatedItinerary && generatedItinerary.length > 0 && (
                <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
                  <h3 className="text-2xl font-bold mb-6 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Your Personalized Itinerary
                  </h3>

                  <div className="space-y-6">
                    {generatedItinerary.map((day) => (
                      <div
                        key={day.day}
                        className="border-l-4 border-indigo-600 pl-6 py-4 hover:bg-indigo-50 rounded-r-xl transition-colors"
                      >
                        <h4 className="text-xl font-bold text-gray-800 mb-2">
                          Day {day.day}: {cleanText(day.title)}
                        </h4>

                        <div className="space-y-3">
                          {/* Activities Section */}
                          <div>
                            <p className="font-semibold text-gray-700 mb-1">Activities:</p>
                            <ul className="list-disc list-inside space-y-1">
                              {day.activities.map((activity, idx) => (
                                <li key={idx} className="text-gray-600">
                                  {cleanText(activity)}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Meals & Stay Section */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <p className="text-gray-600">
                              <Coffee className="inline w-4 h-4 mr-1" />
                              <strong>Meals:</strong> {cleanText(day.meals)}
                            </p>
                            <p className="text-gray-600">
                              <MapPin className="inline w-4 h-4 mr-1" />
                              <strong>Stay:</strong> {cleanText(day.accommodation)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div>
              <h2 className="text-3xl font-bold mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Suggested Trips
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suggestedTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all hover:scale-105"
                  >
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-8 text-center">
                      <div className="text-6xl mb-3">{trip.image}</div>
                      <h3 className="text-2xl font-bold text-white">{trip.destination}</h3>
                    </div>
                    <div className="p-6 space-y-4">
                      <p className="text-gray-600">{trip.description}</p>

                      <div>
                        <p className="font-semibold text-gray-800 mb-2">Highlights:</p>
                        <div className="flex flex-wrap gap-2">
                          {trip.highlights.map((highlight, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm"
                            >
                              {highlight}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-200">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Best Time</p>
                          <p className="font-semibold text-gray-800 text-sm">{trip.bestTime}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Duration</p>
                          <p className="font-semibold text-gray-800 text-sm">{trip.duration}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Budget</p>
                          <p className="font-semibold text-gray-800 text-sm">{trip.budget}</p>
                        </div>
                      </div>

                      <button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all">
                        Plan This Trip
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="bg-white mt-16 py-8 border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-600">
            <p className="mb-2">© 2025 AI Travel Guide. Your perfect journey starts here.</p>
            <p className="text-sm">Powered by AI • Made with ❤️ for travelers</p>
          </div>
        </footer>
      </div>
    );
  };

  export default TravelGuideApp;