// WeatherAPI.com data structure
export type WeatherData = {
  location: {
    name: string
    region: string
    country: string
    lat: number
    lon: number
    tz_id: string
    localtime_epoch: number
    localtime: string
  }
  current: {
    last_updated_epoch: number
    last_updated: string
    temp_c: number
    temp_f: number
    is_day: number
    condition: {
      text: string
      icon: string
      code: number
    }
    wind_mph: number
    wind_kph: number
    wind_degree: number
    wind_dir: string
    pressure_mb: number
    pressure_in: number
    precip_mm: number
    precip_in: number
    humidity: number
    cloud: number
    feelslike_c: number
    feelslike_f: number
    vis_km: number
    vis_miles: number
    uv: number
    gust_mph: number
    gust_kph: number
  }
  forecast?: {
    forecastday: Array<{
      date: string
      date_epoch: number
      day: {
        maxtemp_c: number
        maxtemp_f: number
        mintemp_c: number
        mintemp_f: number
        avgtemp_c: number
        avgtemp_f: number
        maxwind_mph: number
        maxwind_kph: number
        totalprecip_mm: number
        totalprecip_in: number
        totalsnow_cm: number
        avgvis_km: number
        avgvis_miles: number
        avghumidity: number
        daily_will_it_rain: number
        daily_chance_of_rain: number
        daily_will_it_snow: number
        daily_chance_of_snow: number
        condition: {
          text: string
          icon: string
          code: number
        }
        uv: number
      }
      astro: {
        sunrise: string
        sunset: string
        moonrise: string
        moonset: string
        moon_phase: string
        moon_illumination: string
        is_moon_up: number
        is_sun_up: number
      }
      hour: Array<{
        time_epoch: number
        time: string
        temp_c: number
        temp_f: number
        is_day: number
        condition: {
          text: string
          icon: string
          code: number
        }
        wind_mph: number
        wind_kph: number
        wind_degree: number
        wind_dir: string
        pressure_mb: number
        pressure_in: number
        precip_mm: number
        precip_in: number
        humidity: number
        cloud: number
        feelslike_c: number
        feelslike_f: number
        windchill_c: number
        windchill_f: number
        heatindex_c: number
        heatindex_f: number
        dewpoint_c: number
        dewpoint_f: number
        will_it_rain: number
        chance_of_rain: number
        will_it_snow: number
        chance_of_snow: number
        vis_km: number
        vis_miles: number
        gust_mph: number
        gust_kph: number
        uv: number
      }>
    }>
  }
}

export type WeatherConditions = {
  temperature: number
  humidity: number
  windSpeed: number
  precipitation: number
  weatherCode: number
  description: string
  icon: string
  feelsLike: number
}

export type SeasonalInfo = {
  bestMonths: string[]
  worstMonths: string[]
  averageTemp: {
    min: number
    max: number
  }
  rainfall: {
    min: number
    max: number
  }
  recommendations: string[]
  clothing: string[]
  activities: string[]
}

// WeatherAPI.com weather code mapping to descriptions and icons
const WEATHER_CODES: Record<number, { description: string; icon: string }> = {
  1000: { description: 'Sunny', icon: '☀️' },
  1003: { description: 'Partly cloudy', icon: '⛅' },
  1006: { description: 'Cloudy', icon: '☁️' },
  1009: { description: 'Overcast', icon: '☁️' },
  1030: { description: 'Mist', icon: '🌫️' },
  1063: { description: 'Patchy rain possible', icon: '🌦️' },
  1066: { description: 'Patchy snow possible', icon: '❄️' },
  1069: { description: 'Patchy sleet possible', icon: '🌨️' },
  1072: { description: 'Patchy freezing drizzle possible', icon: '🌧️' },
  1087: { description: 'Thundery outbreaks possible', icon: '⛈️' },
  1114: { description: 'Blowing snow', icon: '🌨️' },
  1117: { description: 'Blizzard', icon: '🌨️' },
  1135: { description: 'Fog', icon: '🌫️' },
  1147: { description: 'Freezing fog', icon: '🌫️' },
  1150: { description: 'Patchy light drizzle', icon: '🌦️' },
  1153: { description: 'Light drizzle', icon: '🌦️' },
  1168: { description: 'Freezing drizzle', icon: '🌧️' },
  1171: { description: 'Heavy freezing drizzle', icon: '🌧️' },
  1180: { description: 'Patchy light rain', icon: '🌦️' },
  1183: { description: 'Light rain', icon: '🌦️' },
  1186: { description: 'Moderate rain at times', icon: '🌧️' },
  1189: { description: 'Moderate rain', icon: '🌧️' },
  1192: { description: 'Heavy rain at times', icon: '🌧️' },
  1195: { description: 'Heavy rain', icon: '🌧️' },
  1198: { description: 'Light freezing rain', icon: '🌧️' },
  1201: { description: 'Moderate or heavy freezing rain', icon: '🌧️' },
  1204: { description: 'Light sleet', icon: '🌨️' },
  1207: { description: 'Moderate or heavy sleet', icon: '🌨️' },
  1210: { description: 'Patchy light snow', icon: '❄️' },
  1213: { description: 'Light snow', icon: '❄️' },
  1216: { description: 'Patchy moderate snow', icon: '❄️' },
  1219: { description: 'Moderate snow', icon: '❄️' },
  1222: { description: 'Patchy heavy snow', icon: '🌨️' },
  1225: { description: 'Heavy snow', icon: '🌨️' },
  1237: { description: 'Ice pellets', icon: '🌨️' },
  1240: { description: 'Light rain shower', icon: '🌦️' },
  1243: { description: 'Moderate or heavy rain shower', icon: '🌧️' },
  1246: { description: 'Torrential rain shower', icon: '🌧️' },
  1249: { description: 'Light sleet showers', icon: '🌨️' },
  1252: { description: 'Moderate or heavy sleet showers', icon: '🌨️' },
  1255: { description: 'Light snow showers', icon: '❄️' },
  1258: { description: 'Moderate or heavy snow showers', icon: '🌨️' },
  1261: { description: 'Light showers of ice pellets', icon: '🌨️' },
  1264: { description: 'Moderate or heavy showers of ice pellets', icon: '🌨️' },
  1273: { description: 'Patchy light rain with thunder', icon: '⛈️' },
  1276: { description: 'Moderate or heavy rain with thunder', icon: '⛈️' },
  1279: { description: 'Patchy light snow with thunder', icon: '⛈️' },
  1282: { description: 'Moderate or heavy snow with thunder', icon: '⛈️' }
}

// Destination coordinates for major cities
const DESTINATION_COORDINATES: Record<string, { lat: number; lon: number; country: string }> = {
  'tokyo': { lat: 35.6762, lon: 139.6503, country: 'Japan' },
  'paris': { lat: 48.8566, lon: 2.3522, country: 'France' },
  'new york': { lat: 40.7128, lon: -74.0060, country: 'USA' },
  'london': { lat: 51.5074, lon: -0.1278, country: 'UK' },
  'bangkok': { lat: 13.7563, lon: 100.5018, country: 'Thailand' },
  'singapore': { lat: 1.3521, lon: 103.8198, country: 'Singapore' },
  'dubai': { lat: 25.2048, lon: 55.2708, country: 'UAE' },
  'rome': { lat: 41.9028, lon: 12.4964, country: 'Italy' },
  'barcelona': { lat: 41.3851, lon: 2.1734, country: 'Spain' },
  'amsterdam': { lat: 52.3676, lon: 4.9041, country: 'Netherlands' },
  'berlin': { lat: 52.5200, lon: 13.4050, country: 'Germany' },
  'prague': { lat: 50.0755, lon: 14.4378, country: 'Czech Republic' },
  'vienna': { lat: 48.2082, lon: 16.3738, country: 'Austria' },
  'zurich': { lat: 47.3769, lon: 8.5417, country: 'Switzerland' },
  'bali': { lat: -8.3405, lon: 115.0920, country: 'Indonesia' },
  'phuket': { lat: 7.8804, lon: 98.3923, country: 'Thailand' },
  'seoul': { lat: 37.5665, lon: 126.9780, country: 'South Korea' },
  'hong kong': { lat: 22.3193, lon: 114.1694, country: 'Hong Kong' },
  'sydney': { lat: -33.8688, lon: 151.2093, country: 'Australia' },
  'melbourne': { lat: -37.8136, lon: 144.9631, country: 'Australia' },
  'cairo': { lat: 30.0444, lon: 31.2357, country: 'Egypt' },
  'marrakech': { lat: 31.6295, lon: -7.9811, country: 'Morocco' },
  'istanbul': { lat: 41.0082, lon: 28.9784, country: 'Turkey' },
  'athens': { lat: 37.9838, lon: 23.7275, country: 'Greece' },
  'lisbon': { lat: 38.7223, lon: -9.1393, country: 'Portugal' },
  'porto': { lat: 41.1579, lon: -8.6291, country: 'Portugal' },
  'edinburgh': { lat: 55.9533, lon: -3.1883, country: 'Scotland' },
  'dublin': { lat: 53.3498, lon: -6.2603, country: 'Ireland' },
  'mumbai': { lat: 19.0760, lon: 72.8777, country: 'India' },
  'delhi': { lat: 28.7041, lon: 77.1025, country: 'India' },
  'jaipur': { lat: 26.9124, lon: 75.7873, country: 'India' },
  'agra': { lat: 27.1767, lon: 78.0081, country: 'India' },
  'kathmandu': { lat: 27.7172, lon: 85.3240, country: 'Nepal' },
  'pokhara': { lat: 28.2096, lon: 83.9856, country: 'Nepal' },
  'san jose': { lat: 9.9281, lon: -84.0907, country: 'Costa Rica' },
  'arenal': { lat: 10.4631, lon: -84.7032, country: 'Costa Rica' },
  'manuel antonio': { lat: 9.3924, lon: -84.1397, country: 'Costa Rica' },
  'monteverde': { lat: 10.3155, lon: -84.8254, country: 'Costa Rica' },
  'orlando': { lat: 28.5383, lon: -81.3792, country: 'USA' },
  'miami': { lat: 25.7617, lon: -80.1918, country: 'USA' },
  'los angeles': { lat: 34.0522, lon: -118.2437, country: 'USA' },
  'san francisco': { lat: 37.7749, lon: -122.4194, country: 'USA' },
  'chicago': { lat: 41.8781, lon: -87.6298, country: 'USA' },
  'boston': { lat: 42.3601, lon: -71.0589, country: 'USA' },
  'seattle': { lat: 47.6062, lon: -122.3321, country: 'USA' },
  'las vegas': { lat: 36.1699, lon: -115.1398, country: 'USA' },
  'maldives': { lat: 3.2028, lon: 73.2207, country: 'Maldives' },
  'santorini': { lat: 36.3932, lon: 25.4615, country: 'Greece' },
  'mykonos': { lat: 37.4467, lon: 25.3289, country: 'Greece' },
  'crete': { lat: 35.2401, lon: 24.8093, country: 'Greece' },
  'rhodes': { lat: 36.4412, lon: 28.2225, country: 'Greece' }
}

export async function getWeatherData(latitude: number, longitude: number, apiKey?: string): Promise<WeatherData> {
  const url = `/api/weather?latitude=${latitude}&longitude=${longitude}${apiKey ? `&key=${apiKey}` : ''}`

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      // Increased timeout to match server-side retry logic
      signal: AbortSignal.timeout(45000) // 45 second timeout to allow for retries
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))

      // Handle specific error cases with better messaging
      if (response.status === 408) {
        throw new Error('Weather service is temporarily slow. Please try again in a moment.')
      }

      if (response.status === 503) {
        throw new Error('Weather service is currently experiencing issues. Using estimated data instead.')
      }

      if (response.status === 500) {
        throw new Error('Weather service encountered an internal error. Using estimated data instead.')
      }

      throw new Error(errorData.message || `Weather API error: ${response.status}`)
    }

    const data = await response.json()

    // Validate that we got the expected data structure
    if (!data.current || !data.location) {
      throw new Error('Received invalid weather data format')
    }

    return data
  } catch (error: any) {
    console.error('Error fetching weather data:', error)

    // Provide more specific error messages based on the type of error
    if (error.name === 'TimeoutError') {
      throw new Error('Weather service is taking too long to respond. The request will use estimated data.')
    }

    if (error.message.includes('Failed to fetch') || error.message.includes('ERR_CONNECTION')) {
      throw new Error('Unable to connect to weather service. Please check your internet connection.')
    }

    if (error.message.includes('estimated data')) {
      // This is our custom error for when we want to fall back to estimated data
      throw new Error('WEATHER_FALLBACK')
    }

    // For any other errors, we'll let the component handle fallback
    throw error
  }
}

export function getDestinationCoordinates(destination: string): { lat: number; lon: number; country: string } | null {
  const normalizedDestination = destination.toLowerCase().trim()
  
  // Direct match
  if (DESTINATION_COORDINATES[normalizedDestination]) {
    return DESTINATION_COORDINATES[normalizedDestination]
  }
  
  // Partial match
  for (const [key, coords] of Object.entries(DESTINATION_COORDINATES)) {
    if (normalizedDestination.includes(key) || key.includes(normalizedDestination)) {
      return coords
    }
  }
  
  return null
}

export function getCurrentWeather(weatherData: WeatherData): WeatherConditions {
  const current = weatherData.current
  const weatherCode = current.condition.code
  const weatherInfo = WEATHER_CODES[weatherCode] || { description: current.condition.text, icon: '❓' }

  return {
    temperature: Math.round(current.temp_c),
    humidity: Math.round(current.humidity),
    windSpeed: Math.round(current.wind_kph),
    precipitation: Math.round(current.precip_mm * 100) / 100,
    weatherCode,
    description: weatherInfo.description,
    icon: weatherInfo.icon,
    feelsLike: Math.round(current.feelslike_c)
  }
}

export function getSeasonalInfo(destination: string, weatherData: WeatherData): SeasonalInfo {
  const coords = getDestinationCoordinates(destination)
  if (!coords) {
    return getDefaultSeasonalInfo()
  }
  
  // Determine hemisphere and season
  const isNorthernHemisphere = coords.lat > 0
  const currentMonth = new Date().getMonth() + 1
  
  // Get temperature and precipitation data from current weather and forecast
  const currentTemp = weatherData.current.temp_c
  const currentPrecip = weatherData.current.precip_mm
  
  // Calculate average temperature and precipitation from forecast data if available
  let avgTemp = currentTemp
  let avgPrecipitation = currentPrecip
  
  if (weatherData.forecast && weatherData.forecast.forecastday.length > 0) {
    const forecastTemps = weatherData.forecast.forecastday.map(day => day.day.avgtemp_c)
    const forecastPrecip = weatherData.forecast.forecastday.map(day => day.day.totalprecip_mm)
    
    avgTemp = (currentTemp + forecastTemps.reduce((a, b) => a + b, 0)) / (1 + forecastTemps.length)
    avgPrecipitation = (currentPrecip + forecastPrecip.reduce((a, b) => a + b, 0)) / (1 + forecastPrecip.length)
  }
  
  // Generate seasonal recommendations based on destination
  return generateSeasonalRecommendations(destination, isNorthernHemisphere, currentMonth, avgTemp, avgPrecipitation)
}

function generateSeasonalRecommendations(
  destination: string, 
  isNorthernHemisphere: boolean, 
  currentMonth: number, 
  avgTemp: number, 
  avgPrecipitation: number
): SeasonalInfo {
  const dest = destination.toLowerCase()
  
  // Tropical destinations
  if (dest.includes('bali') || dest.includes('thailand') || dest.includes('maldives') || dest.includes('costa rica')) {
    return {
      bestMonths: ['April', 'May', 'June', 'September', 'October', 'November'],
      worstMonths: ['December', 'January', 'February', 'March'],
      averageTemp: { min: 24, max: 32 },
      rainfall: { min: 50, max: 200 },
      recommendations: [
        'Pack light, breathable clothing',
        'Bring rain gear for afternoon showers',
        'Best for beach activities and outdoor adventures',
        'Avoid peak monsoon season for better weather'
      ],
      clothing: ['Light cotton clothes', 'Rain jacket', 'Sunscreen', 'Hat', 'Sandals'],
      activities: ['Beach activities', 'Water sports', 'Temple visits', 'Jungle trekking', 'Snorkeling']
    }
  }
  
  // European destinations
  if (dest.includes('paris') || dest.includes('london') || dest.includes('rome') || dest.includes('barcelona') || dest.includes('amsterdam')) {
    const bestMonths = isNorthernHemisphere ? ['April', 'May', 'June', 'September', 'October'] : ['October', 'November', 'December', 'March', 'April']
    const worstMonths = isNorthernHemisphere ? ['December', 'January', 'February'] : ['June', 'July', 'August']
    
    return {
      bestMonths,
      worstMonths,
      averageTemp: { min: 5, max: 25 },
      rainfall: { min: 30, max: 80 },
      recommendations: [
        'Spring and fall offer the best weather',
        'Summer can be crowded and hot',
        'Winter is cold but fewer tourists',
        'Pack layers for changing weather'
      ],
      clothing: ['Layers', 'Comfortable walking shoes', 'Umbrella', 'Light jacket', 'Scarf'],
      activities: ['City walking tours', 'Museum visits', 'Café culture', 'Architecture tours', 'Shopping']
    }
  }
  
  // Asian destinations
  if (dest.includes('tokyo') || dest.includes('seoul') || dest.includes('hong kong') || dest.includes('singapore')) {
    return {
      bestMonths: ['March', 'April', 'May', 'October', 'November'],
      worstMonths: ['June', 'July', 'August', 'September'],
      averageTemp: { min: 10, max: 30 },
      rainfall: { min: 40, max: 150 },
      recommendations: [
        'Spring and fall are ideal',
        'Summer is hot and humid',
        'Cherry blossom season in spring',
        'Pack for varying temperatures'
      ],
      clothing: ['Light layers', 'Comfortable shoes', 'Umbrella', 'Sunscreen', 'Hat'],
      activities: ['Temple visits', 'City exploration', 'Food tours', 'Shopping', 'Cultural experiences']
    }
  }
  
  // Default recommendations
  return getDefaultSeasonalInfo()
}

function getDefaultSeasonalInfo(): SeasonalInfo {
  return {
    bestMonths: ['April', 'May', 'June', 'September', 'October'],
    worstMonths: ['December', 'January', 'February'],
    averageTemp: { min: 15, max: 25 },
    rainfall: { min: 30, max: 100 },
    recommendations: [
      'Check local weather forecasts before traveling',
      'Pack appropriate clothing for the season',
      'Consider local holidays and events',
      'Book accommodations in advance for peak seasons'
    ],
    clothing: ['Comfortable walking shoes', 'Layers', 'Weather-appropriate clothing'],
    activities: ['Sightseeing', 'Local experiences', 'Cultural activities']
  }
}

export function formatWeatherSummary(weather: WeatherConditions, destination: string): string {
  return `Current weather in ${destination}: ${weather.icon} ${weather.description}, ${weather.temperature}°C (feels like ${weather.feelsLike}°C), ${weather.humidity}% humidity, ${weather.windSpeed} km/h winds${weather.precipitation > 0 ? `, ${weather.precipitation}mm precipitation` : ''}`
}

// Fallback weather data for when API is unavailable
export function getFallbackWeatherData(destination: string): WeatherConditions {
  const dest = destination.toLowerCase()
  
  // Generate fallback data based on destination patterns
  let baseTemp = 20
  let weatherCode = 2 // Partly cloudy
  let icon = '⛅'
  let description = 'Partly cloudy'
  
  // Adjust based on destination type
  if (dest.includes('tropical') || dest.includes('bali') || dest.includes('thailand') || dest.includes('maldives')) {
    baseTemp = 28
    weatherCode = 1
    icon = '🌤️'
    description = 'Mainly clear'
  } else if (dest.includes('europe') || dest.includes('paris') || dest.includes('london') || dest.includes('rome')) {
    baseTemp = 15
    weatherCode = 2
    icon = '⛅'
    description = 'Partly cloudy'
  } else if (dest.includes('asia') || dest.includes('tokyo') || dest.includes('seoul') || dest.includes('hong kong')) {
    baseTemp = 22
    weatherCode = 1
    icon = '🌤️'
    description = 'Mainly clear'
  } else if (dest.includes('desert') || dest.includes('dubai') || dest.includes('cairo')) {
    baseTemp = 32
    weatherCode = 0
    icon = '☀️'
    description = 'Clear sky'
  }
  
  // Add some randomness to make it feel more realistic
  const tempVariation = Math.floor(Math.random() * 6) - 3 // -3 to +3
  const humidity = 60 + Math.floor(Math.random() * 30) // 60-90%
  const windSpeed = 5 + Math.floor(Math.random() * 15) // 5-20 km/h
  const precipitation = Math.random() < 0.3 ? Math.floor(Math.random() * 5) : 0 // 30% chance of light rain
  
  return {
    temperature: baseTemp + tempVariation,
    humidity,
    windSpeed,
    precipitation,
    weatherCode,
    description,
    icon,
    feelsLike: baseTemp + tempVariation + Math.floor(Math.random() * 3) - 1
  }
}

export function getFallbackSeasonalInfo(destination: string): SeasonalInfo {
  const dest = destination.toLowerCase()
  
  // Tropical destinations
  if (dest.includes('bali') || dest.includes('thailand') || dest.includes('maldives') || dest.includes('costa rica')) {
    return {
      bestMonths: ['April', 'May', 'June', 'September', 'October', 'November'],
      worstMonths: ['December', 'January', 'February', 'March'],
      averageTemp: { min: 24, max: 32 },
      rainfall: { min: 50, max: 200 },
      recommendations: [
        'Pack light, breathable clothing',
        'Bring rain gear for afternoon showers',
        'Best for beach activities and outdoor adventures',
        'Avoid peak monsoon season for better weather'
      ],
      clothing: ['Light cotton clothes', 'Rain jacket', 'Sunscreen', 'Hat', 'Sandals'],
      activities: ['Beach activities', 'Water sports', 'Temple visits', 'Jungle trekking', 'Snorkeling']
    }
  }
  
  // European destinations
  if (dest.includes('paris') || dest.includes('london') || dest.includes('rome') || dest.includes('barcelona') || dest.includes('amsterdam')) {
    return {
      bestMonths: ['April', 'May', 'June', 'September', 'October'],
      worstMonths: ['December', 'January', 'February'],
      averageTemp: { min: 5, max: 25 },
      rainfall: { min: 30, max: 80 },
      recommendations: [
        'Spring and fall offer the best weather',
        'Summer can be crowded and hot',
        'Winter is cold but fewer tourists',
        'Pack layers for changing weather'
      ],
      clothing: ['Layers', 'Comfortable walking shoes', 'Umbrella', 'Light jacket', 'Scarf'],
      activities: ['City walking tours', 'Museum visits', 'Café culture', 'Architecture tours', 'Shopping']
    }
  }
  
  // Asian destinations
  if (dest.includes('tokyo') || dest.includes('seoul') || dest.includes('hong kong') || dest.includes('singapore')) {
    return {
      bestMonths: ['March', 'April', 'May', 'October', 'November'],
      worstMonths: ['June', 'July', 'August', 'September'],
      averageTemp: { min: 10, max: 30 },
      rainfall: { min: 40, max: 150 },
      recommendations: [
        'Spring and fall are ideal',
        'Summer is hot and humid',
        'Cherry blossom season in spring',
        'Pack for varying temperatures'
      ],
      clothing: ['Light layers', 'Comfortable shoes', 'Umbrella', 'Sunscreen', 'Hat'],
      activities: ['Temple visits', 'City exploration', 'Food tours', 'Shopping', 'Cultural experiences']
    }
  }
  
  // Default fallback
  return {
    bestMonths: ['April', 'May', 'June', 'September', 'October'],
    worstMonths: ['December', 'January', 'February'],
    averageTemp: { min: 15, max: 25 },
    rainfall: { min: 30, max: 100 },
    recommendations: [
      'Check local weather forecasts before traveling',
      'Pack appropriate clothing for the season',
      'Consider local holidays and events',
      'Book accommodations in advance for peak seasons'
    ],
    clothing: ['Comfortable walking shoes', 'Layers', 'Weather-appropriate clothing'],
    activities: ['Sightseeing', 'Local experiences', 'Cultural activities']
  }
}
