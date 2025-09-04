export type TemplateCategory = 'city-break' | 'beach-holiday' | 'adventure' | 'cultural' | 'romantic' | 'family' | 'budget' | 'luxury'

export type ItineraryTemplate = {
  id: string
  name: string
  description: string
  category: TemplateCategory
  duration: string
  destination: string
  budget: {
    min: number
    max: number
    currency: string
  }
  suggestions: string[]
  tags: string[]
  icon: string
  difficulty: 'easy' | 'medium' | 'challenging'
}

export const TEMPLATE_CATEGORIES = {
  'city-break': { name: 'City Break', icon: '🏙️', color: 'blue' },
  'beach-holiday': { name: 'Beach Holiday', icon: '🏖️', color: 'cyan' },
  'adventure': { name: 'Adventure', icon: '🏔️', color: 'green' },
  'cultural': { name: 'Cultural', icon: '🏛️', color: 'purple' },
  'romantic': { name: 'Romantic', icon: '💕', color: 'pink' },
  'family': { name: 'Family', icon: '👨‍👩‍👧‍👦', color: 'orange' },
  'budget': { name: 'Budget', icon: '💰', color: 'yellow' },
  'luxury': { name: 'Luxury', icon: '✨', color: 'indigo' }
}

export const ITINERARY_TEMPLATES: ItineraryTemplate[] = [
  // City Breaks
  {
    id: 'tokyo-3day',
    name: '3-Day Tokyo Adventure',
    description: 'Perfect introduction to Tokyo with must-see attractions, food experiences, and cultural sites',
    category: 'city-break',
    duration: '3 days',
    destination: 'Tokyo, Japan',
    budget: { min: 300, max: 500, currency: 'USD' },
    suggestions: [
      'Visit Senso-ji Temple in Asakusa',
      'Explore Harajuku and Takeshita Street',
      'Try authentic ramen in Shibuya',
      'Experience Tokyo Skytree observation deck',
      'Shop in Ginza district',
      'Visit Meiji Shrine in Shibuya',
      'Try sushi at Tsukiji Outer Market',
      'Explore Akihabara for anime culture'
    ],
    tags: ['food', 'culture', 'shopping', 'temples', 'anime'],
    icon: '🗾',
    difficulty: 'easy'
  },
  {
    id: 'paris-weekend',
    name: 'Weekend in Paris',
    description: 'Romantic weekend getaway covering iconic landmarks, French cuisine, and charming neighborhoods',
    category: 'city-break',
    duration: '2-3 days',
    destination: 'Paris, France',
    budget: { min: 400, max: 700, currency: 'EUR' },
    suggestions: [
      'Visit the Eiffel Tower and Trocadéro',
      'Explore the Louvre Museum',
      'Walk along the Seine River',
      'Visit Notre-Dame Cathedral',
      'Stroll through Montmartre and Sacré-Cœur',
      'Try French pastries at local patisseries',
      'Visit the Champs-Élysées and Arc de Triomphe',
      'Enjoy a Seine river cruise'
    ],
    tags: ['romantic', 'culture', 'food', 'art', 'landmarks'],
    icon: '🗼',
    difficulty: 'easy'
  },
  {
    id: 'nyc-4day',
    name: '4-Day New York City',
    description: 'Complete NYC experience covering Manhattan, Brooklyn, and iconic attractions',
    category: 'city-break',
    duration: '4 days',
    destination: 'New York City, USA',
    budget: { min: 500, max: 800, currency: 'USD' },
    suggestions: [
      'Visit Times Square and Broadway',
      'Explore Central Park',
      'See the Statue of Liberty',
      'Walk across Brooklyn Bridge',
      'Visit the Metropolitan Museum of Art',
      'Explore SoHo and Greenwich Village',
      'Try New York pizza and bagels',
      'Visit the 9/11 Memorial'
    ],
    tags: ['landmarks', 'culture', 'food', 'shopping', 'art'],
    icon: '🗽',
    difficulty: 'medium'
  },

  // Beach Holidays
  {
    id: 'bali-beach',
    name: 'Bali Beach Paradise',
    description: 'Relaxing beach holiday with cultural experiences, temples, and tropical adventures',
    category: 'beach-holiday',
    duration: '7-10 days',
    destination: 'Bali, Indonesia',
    budget: { min: 400, max: 800, currency: 'USD' },
    suggestions: [
      'Relax on Seminyak Beach',
      'Visit Tanah Lot Temple',
      'Explore Ubud rice terraces',
      'Try Balinese cuisine and cooking class',
      'Visit Uluwatu Temple and Kecak dance',
      'Snorkel in Nusa Penida',
      'Experience traditional Balinese massage',
      'Visit Sacred Monkey Forest in Ubud'
    ],
    tags: ['beach', 'relaxation', 'culture', 'nature', 'spa'],
    icon: '🏝️',
    difficulty: 'easy'
  },
  {
    id: 'santorini-romantic',
    name: 'Santorini Romantic Getaway',
    description: 'Luxurious romantic escape with stunning sunsets, wine tasting, and beautiful beaches',
    category: 'beach-holiday',
    duration: '5-7 days',
    destination: 'Santorini, Greece',
    budget: { min: 600, max: 1200, currency: 'EUR' },
    suggestions: [
      'Watch sunset in Oia',
      'Visit Red Beach and Kamari Beach',
      'Wine tasting in local wineries',
      'Explore Fira and Imerovigli',
      'Visit ancient Akrotiri ruins',
      'Take a boat trip to nearby islands',
      'Enjoy Greek cuisine in cliffside restaurants',
      'Visit the Museum of Prehistoric Thera'
    ],
    tags: ['romantic', 'luxury', 'beach', 'wine', 'sunset'],
    icon: '🌅',
    difficulty: 'easy'
  },

  // Adventure Trips
  {
    id: 'nepal-trekking',
    name: 'Nepal Trekking Adventure',
    description: 'Mountain trekking experience with cultural immersion and breathtaking Himalayan views',
    category: 'adventure',
    duration: '10-14 days',
    destination: 'Nepal',
    budget: { min: 800, max: 1500, currency: 'USD' },
    suggestions: [
      'Trek to Everest Base Camp',
      'Explore Kathmandu Valley',
      'Visit ancient temples and stupas',
      'Experience local Sherpa culture',
      'Trek to Annapurna Base Camp',
      'Visit Pokhara and Phewa Lake',
      'Try traditional Nepalese cuisine',
      'Visit Chitwan National Park'
    ],
    tags: ['adventure', 'hiking', 'mountains', 'culture', 'nature'],
    icon: '🏔️',
    difficulty: 'challenging'
  },
  {
    id: 'costa-rica-adventure',
    name: 'Costa Rica Adventure',
    description: 'Eco-adventure with wildlife, volcanoes, beaches, and outdoor activities',
    category: 'adventure',
    duration: '8-12 days',
    destination: 'Costa Rica',
    budget: { min: 600, max: 1000, currency: 'USD' },
    suggestions: [
      'Visit Arenal Volcano National Park',
      'Explore Manuel Antonio National Park',
      'Zip-line through cloud forests',
      'Visit Monteverde Cloud Forest Reserve',
      'Relax on Manuel Antonio beaches',
      'Spot wildlife in Tortuguero National Park',
      'Try white-water rafting',
      'Visit La Fortuna hot springs'
    ],
    tags: ['adventure', 'nature', 'wildlife', 'beach', 'volcano'],
    icon: '🌋',
    difficulty: 'medium'
  },

  // Cultural Experiences
  {
    id: 'india-golden-triangle',
    name: 'India Golden Triangle',
    description: 'Classic cultural journey through Delhi, Agra, and Jaipur with rich history and traditions',
    category: 'cultural',
    duration: '7-10 days',
    destination: 'India (Delhi, Agra, Jaipur)',
    budget: { min: 300, max: 600, currency: 'USD' },
    suggestions: [
      'Visit the Taj Mahal in Agra',
      'Explore Red Fort in Delhi',
      'Visit Amber Fort in Jaipur',
      'Experience traditional Indian cuisine',
      'Visit Jama Masjid in Delhi',
      'Explore Pink City of Jaipur',
      'Visit Fatehpur Sikri',
      'Experience Bollywood culture in Mumbai'
    ],
    tags: ['culture', 'history', 'temples', 'food', 'architecture'],
    icon: '🕌',
    difficulty: 'medium'
  },
  {
    id: 'egypt-ancient',
    name: 'Ancient Egypt Discovery',
    description: 'Journey through ancient Egyptian history with pyramids, temples, and Nile cruises',
    category: 'cultural',
    duration: '8-12 days',
    destination: 'Egypt',
    budget: { min: 500, max: 1000, currency: 'USD' },
    suggestions: [
      'Visit the Great Pyramids of Giza',
      'Explore the Sphinx',
      'Visit the Egyptian Museum in Cairo',
      'Take a Nile River cruise',
      'Visit Luxor Temple and Karnak',
      'Explore Valley of the Kings',
      'Visit Abu Simbel temples',
      'Experience traditional Egyptian cuisine'
    ],
    tags: ['culture', 'history', 'pyramids', 'cruise', 'ancient'],
    icon: '🏺',
    difficulty: 'medium'
  },

  // Family Trips
  {
    id: 'disney-world-family',
    name: 'Disney World Family Fun',
    description: 'Magical family vacation with theme parks, character meet-and-greets, and family activities',
    category: 'family',
    duration: '5-7 days',
    destination: 'Orlando, Florida, USA',
    budget: { min: 800, max: 1500, currency: 'USD' },
    suggestions: [
      'Visit Magic Kingdom',
      'Explore Epcot Center',
      'Experience Hollywood Studios',
      'Visit Animal Kingdom',
      'Meet Disney characters',
      'Watch parades and fireworks',
      'Try Disney-themed dining',
      'Visit Universal Studios'
    ],
    tags: ['family', 'theme-parks', 'kids', 'magic', 'entertainment'],
    icon: '🏰',
    difficulty: 'easy'
  },
  {
    id: 'japan-family',
    name: 'Japan Family Adventure',
    description: 'Family-friendly Japan with kid-friendly attractions, cultural experiences, and fun activities',
    category: 'family',
    duration: '10-14 days',
    destination: 'Japan (Tokyo, Kyoto, Osaka)',
    budget: { min: 1000, max: 2000, currency: 'USD' },
    suggestions: [
      'Visit Tokyo Disneyland and DisneySea',
      'Explore Ueno Zoo and parks',
      'Visit Kyoto temples and gardens',
      'Experience traditional Japanese culture',
      'Try kid-friendly Japanese food',
      'Visit Osaka Aquarium',
      'Explore Universal Studios Japan',
      'Visit Hiroshima Peace Memorial'
    ],
    tags: ['family', 'culture', 'theme-parks', 'food', 'temples'],
    icon: '👨‍👩‍👧‍👦',
    difficulty: 'medium'
  },

  // Budget Trips
  {
    id: 'thailand-budget',
    name: 'Thailand Budget Backpacking',
    description: 'Affordable Southeast Asian adventure with temples, beaches, and street food',
    category: 'budget',
    duration: '14-21 days',
    destination: 'Thailand',
    budget: { min: 200, max: 400, currency: 'USD' },
    suggestions: [
      'Explore Bangkok temples and markets',
      'Visit Chiang Mai and Doi Suthep',
      'Relax on Krabi beaches',
      'Try authentic Thai street food',
      'Visit Ayutthaya historical park',
      'Explore Pai mountain town',
      'Visit floating markets',
      'Experience Thai massage and culture'
    ],
    tags: ['budget', 'backpacking', 'beach', 'food', 'temples'],
    icon: '🎒',
    difficulty: 'easy'
  },
  {
    id: 'eastern-europe-budget',
    name: 'Eastern Europe Budget Tour',
    description: 'Affordable European adventure through beautiful cities and rich history',
    category: 'budget',
    duration: '10-14 days',
    destination: 'Eastern Europe (Prague, Budapest, Krakow)',
    budget: { min: 300, max: 500, currency: 'EUR' },
    suggestions: [
      'Explore Prague Castle and Old Town',
      'Visit Budapest thermal baths',
      'Explore Krakow and Auschwitz',
      'Try local Eastern European cuisine',
      'Visit beautiful churches and cathedrals',
      'Explore local markets and shops',
      'Take scenic train journeys',
      'Visit historical museums'
    ],
    tags: ['budget', 'culture', 'history', 'architecture', 'food'],
    icon: '🏰',
    difficulty: 'easy'
  },

  // Luxury Trips
  {
    id: 'dubai-luxury',
    name: 'Dubai Luxury Experience',
    description: 'Ultimate luxury getaway with world-class hotels, shopping, and exclusive experiences',
    category: 'luxury',
    duration: '5-7 days',
    destination: 'Dubai, UAE',
    budget: { min: 1500, max: 3000, currency: 'USD' },
    suggestions: [
      'Stay in Burj Al Arab',
      'Visit Burj Khalifa and Dubai Mall',
      'Experience desert safari with luxury camp',
      'Visit Palm Jumeirah and Atlantis',
      'Shop in luxury malls and souks',
      'Dine at Michelin-starred restaurants',
      'Visit Dubai Opera and cultural sites',
      'Experience luxury spa treatments'
    ],
    tags: ['luxury', 'shopping', 'desert', 'architecture', 'spa'],
    icon: '🏙️',
    difficulty: 'easy'
  },
  {
    id: 'maldives-luxury',
    name: 'Maldives Luxury Retreat',
    description: 'Exclusive island paradise with overwater villas, pristine beaches, and world-class service',
    category: 'luxury',
    duration: '7-10 days',
    destination: 'Maldives',
    budget: { min: 2000, max: 5000, currency: 'USD' },
    suggestions: [
      'Stay in overwater villa',
      'Snorkel in crystal-clear waters',
      'Experience private beach dining',
      'Try world-class spa treatments',
      'Take sunset dolphin cruises',
      'Enjoy underwater restaurant dining',
      'Try water sports and diving',
      'Experience traditional Maldivian culture'
    ],
    tags: ['luxury', 'beach', 'relaxation', 'snorkeling', 'spa'],
    icon: '🏝️',
    difficulty: 'easy'
  }
]

export const getTemplatesByCategory = (category: TemplateCategory) => {
  return ITINERARY_TEMPLATES.filter(template => template.category === category)
}

export const getTemplatesByDestination = (destination: string) => {
  return ITINERARY_TEMPLATES.filter(template => 
    template.destination.toLowerCase().includes(destination.toLowerCase())
  )
}

export const getTemplatesByBudget = (budget: number, currency: string) => {
  return ITINERARY_TEMPLATES.filter(template => 
    template.budget.currency === currency &&
    budget >= template.budget.min &&
    budget <= template.budget.max
  )
}
