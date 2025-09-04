import { useState, useEffect } from 'react'
import {
  WeatherConditions,
  SeasonalInfo,
  getWeatherData,
  getDestinationCoordinates,
  getCurrentWeather,
  getSeasonalInfo,
  formatWeatherSummary,
  getFallbackWeatherData,
  getFallbackSeasonalInfo
} from '../services/weather'
import { checkInternetConnectivity, checkWeatherAPIConnectivity, getNetworkTroubleshootingTips } from '../services/networkCheck'

export type WeatherWidgetProps = {
  destination: string
  onWeatherLoaded?: (weather: WeatherConditions, seasonal: SeasonalInfo) => void
  compact?: boolean
  apiKey?: string
}

export default function WeatherWidget({
  destination,
  onWeatherLoaded,
  compact = false,
  apiKey
}: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherConditions | null>(null)
  const [seasonal, setSeasonal] = useState<SeasonalInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [isFallback, setIsFallback] = useState(false)
  const [showRetry, setShowRetry] = useState(false)
  const [networkStatus, setNetworkStatus] = useState<{ internet: boolean; weatherAPI: boolean } | null>(null)
  const [showDiagnostics, setShowDiagnostics] = useState(false)

  useEffect(() => {
    if (!destination.trim()) return

    const fetchWeather = async () => {
      setLoading(true)
      setError(null)
      setIsFallback(false)

      try {
        const coords = getDestinationCoordinates(destination)
        if (!coords) {
          throw new Error(`Weather data not available for ${destination}`)
        }

        const weatherData = await getWeatherData(coords.lat, coords.lon, apiKey)
        const currentWeather = getCurrentWeather(weatherData)
        const seasonalInfo = getSeasonalInfo(destination, weatherData)

        setWeather(currentWeather)
        setSeasonal(seasonalInfo)
        onWeatherLoaded?.(currentWeather, seasonalInfo)
      } catch (err) {
        console.error('Weather fetch error:', err)
        const error = err as Error

        // Handle special cases where we want to use fallback
        if (error.message === 'WEATHER_FALLBACK' ||
            error.message.includes('estimated data') ||
            error.message.includes('experiencing issues') ||
            error.message.includes('internal error')) {

          try {
            const fallbackWeather = getFallbackWeatherData(destination)
            const fallbackSeasonal = getFallbackSeasonalInfo(destination)

            setWeather(fallbackWeather)
            setSeasonal(fallbackSeasonal)
            setIsFallback(true)
            setError(null) // Clear error since we have fallback data
            onWeatherLoaded?.(fallbackWeather, fallbackSeasonal)
          } catch (fallbackErr) {
            console.error('Fallback weather error:', fallbackErr)
            setError('Unable to load weather data. Please try again later.')
          }
        } else if (error.message.includes('temporarily slow') ||
                   error.message.includes('timeout') ||
                   error.message.includes('connection') ||
                   error.message.includes('internet')) {
          // For network-related issues, run diagnostics and show retry option
          setError(error.message)
          setShowRetry(true)
          setIsFallback(false)
          runNetworkDiagnostics()
        } else {
          // For other errors, show the error message
          setError(error.message || 'Failed to fetch weather data')
          setShowRetry(false)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [destination, onWeatherLoaded])

  const runNetworkDiagnostics = async () => {
    try {
      const [internetCheck, weatherAPICheck] = await Promise.all([
        checkInternetConnectivity(),
        checkWeatherAPIConnectivity()
      ])

      setNetworkStatus({
        internet: internetCheck.isOnline,
        weatherAPI: weatherAPICheck.isOnline
      })
    } catch (err) {
      console.error('Network diagnostics error:', err)
      setNetworkStatus({
        internet: false,
        weatherAPI: false
      })
    }
  }

  const handleRetry = () => {
    setShowRetry(false)
    setError(null)
    setLoading(true)
    setIsFallback(false)

    // Refetch weather data
    const fetchWeather = async () => {
      try {
        const coords = getDestinationCoordinates(destination)
        if (!coords) {
          throw new Error(`Weather data not available for ${destination}`)
        }

        const weatherData = await getWeatherData(coords.lat, coords.lon, apiKey)
        const currentWeather = getCurrentWeather(weatherData)
        const seasonalInfo = getSeasonalInfo(destination, weatherData)

        setWeather(currentWeather)
        setSeasonal(seasonalInfo)
        onWeatherLoaded?.(currentWeather, seasonalInfo)
      } catch (err) {
        console.error('Weather retry error:', err)
        const error = err as Error

        // For retry failures, automatically use fallback
        try {
          const fallbackWeather = getFallbackWeatherData(destination)
          const fallbackSeasonal = getFallbackSeasonalInfo(destination)

          setWeather(fallbackWeather)
          setSeasonal(fallbackSeasonal)
          setIsFallback(true)
          setError(null)
          onWeatherLoaded?.(fallbackWeather, fallbackSeasonal)
        } catch (fallbackErr) {
          console.error('Fallback weather error:', fallbackErr)
          setError('Unable to load weather data after retry. Please try again later.')
          setShowRetry(false)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }

  const handleUseFallback = () => {
    try {
      const fallbackWeather = getFallbackWeatherData(destination)
      const fallbackSeasonal = getFallbackSeasonalInfo(destination)

      setWeather(fallbackWeather)
      setSeasonal(fallbackSeasonal)
      setIsFallback(true)
      setError(null)
      setShowRetry(false)
      onWeatherLoaded?.(fallbackWeather, fallbackSeasonal)
    } catch (fallbackErr) {
      console.error('Fallback weather error:', fallbackErr)
      setError('Unable to generate estimated weather data.')
      setShowRetry(false)
    }
  }

  if (loading) {
    return (
      <div className={`p-3 bg-blue-50 border border-blue-200 rounded-lg ${compact ? 'text-sm' : ''}`}>
        <div className="flex items-center gap-2">
          <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          <span className="text-blue-700">Loading weather for {destination}...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`p-3 bg-red-50 border border-red-200 rounded-lg ${compact ? 'text-sm' : ''}`}>
        <div className="flex items-start gap-2">
          <span>⚠️</span>
          <div className="flex-1">
            <span className="text-red-700 block mb-2">{error}</span>

            {/* Network Diagnostics */}
            {networkStatus && (
              <div className="mb-3 p-2 bg-white rounded border">
                <div className="text-xs font-medium text-gray-700 mb-1">Network Status:</div>
                <div className="flex gap-4 text-xs">
                  <span className={networkStatus.internet ? 'text-green-600' : 'text-red-600'}>
                    🌐 Internet: {networkStatus.internet ? 'Connected' : 'Disconnected'}
                  </span>
                  <span className={networkStatus.weatherAPI ? 'text-green-600' : 'text-red-600'}>
                    🌤️ Weather API: {networkStatus.weatherAPI ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {showRetry && (
              <div className="flex flex-wrap gap-2 mb-2">
                <button
                  onClick={handleRetry}
                  className="px-3 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                >
                  🔄 Retry
                </button>
                <button
                  onClick={handleUseFallback}
                  className="px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                >
                  📊 Use Estimated Data
                </button>
                <button
                  onClick={() => setShowDiagnostics(!showDiagnostics)}
                  className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  🔧 Troubleshooting
                </button>
              </div>
            )}

            {/* Troubleshooting Tips */}
            {showDiagnostics && (
              <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                <div className="text-xs font-medium text-blue-800 mb-2">Troubleshooting Tips:</div>
                <ul className="text-xs text-blue-700 space-y-1">
                  {getNetworkTroubleshootingTips().map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!weather || !seasonal) return null

  return (
    <div className={`bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-lg ${compact ? 'p-3' : 'p-4'} ${isFallback ? 'border-orange-300 bg-gradient-to-r from-orange-50 to-yellow-50' : ''}`}>
      {/* Fallback indicator */}
      {isFallback && (
        <div className="mb-2 p-2 bg-orange-100 border border-orange-200 rounded text-xs text-orange-800">
          ⚠️ Using estimated weather data (API unavailable)
        </div>
      )}
      
      {/* Current Weather */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{weather.icon}</span>
          <div>
            <h3 className={`font-semibold text-gray-900 ${compact ? 'text-sm' : 'text-base'}`}>
              {destination}
            </h3>
            <p className={`text-gray-600 ${compact ? 'text-xs' : 'text-sm'}`}>
              {weather.description}
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className={`font-bold text-gray-900 ${compact ? 'text-lg' : 'text-2xl'}`}>
            {weather.temperature}°C
          </div>
          <div className={`text-gray-600 ${compact ? 'text-xs' : 'text-sm'}`}>
            Feels like {weather.feelsLike}°C
          </div>
        </div>
      </div>

      {/* Weather Details */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        <div className="text-center">
          <div className={`text-gray-500 ${compact ? 'text-xs' : 'text-sm'}`}>Humidity</div>
          <div className={`font-semibold ${compact ? 'text-sm' : 'text-base'}`}>{weather.humidity}%</div>
        </div>
        <div className="text-center">
          <div className={`text-gray-500 ${compact ? 'text-xs' : 'text-sm'}`}>Wind</div>
          <div className={`font-semibold ${compact ? 'text-sm' : 'text-base'}`}>{weather.windSpeed} km/h</div>
        </div>
        <div className="text-center">
          <div className={`text-gray-500 ${compact ? 'text-xs' : 'text-sm'}`}>Rain</div>
          <div className={`font-semibold ${compact ? 'text-sm' : 'text-base'}`}>{weather.precipitation}mm</div>
        </div>
      </div>

      {/* Seasonal Info */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={`text-gray-700 font-medium ${compact ? 'text-sm' : 'text-base'}`}>
            Best time to visit
          </span>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {showDetails ? 'Hide details' : 'Show details'}
          </button>
        </div>
        
        <div className="flex flex-wrap gap-1">
          {seasonal.bestMonths.slice(0, 3).map((month, index) => (
            <span
              key={index}
              className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full"
            >
              {month}
            </span>
          ))}
          {seasonal.bestMonths.length > 3 && (
            <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
              +{seasonal.bestMonths.length - 3} more
            </span>
          )}
        </div>

        {/* Detailed Seasonal Information */}
        {showDetails && (
          <div className="mt-4 space-y-3 pt-3 border-t border-blue-200">
            {/* Recommendations */}
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Travel Tips</h4>
              <ul className="space-y-1">
                {seasonal.recommendations.slice(0, 3).map((tip, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Clothing Recommendations */}
            <div>
              <h4 className="font-medium text-gray-900 mb-2">What to Pack</h4>
              <div className="flex flex-wrap gap-1">
                {seasonal.clothing.slice(0, 4).map((item, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                  >
                    {item}
                  </span>
                ))}
                {seasonal.clothing.length > 4 && (
                  <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                    +{seasonal.clothing.length - 4} more
                  </span>
                )}
              </div>
            </div>

            {/* Activities */}
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Best Activities</h4>
              <div className="flex flex-wrap gap-1">
                {seasonal.activities.slice(0, 4).map((activity, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full"
                  >
                    {activity}
                  </span>
                ))}
                {seasonal.activities.length > 4 && (
                  <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                    +{seasonal.activities.length - 4} more
                  </span>
                )}
              </div>
            </div>

            {/* Temperature Range */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Avg Temperature</span>
                <div className="font-semibold text-gray-900">
                  {seasonal.averageTemp.min}°C - {seasonal.averageTemp.max}°C
                </div>
              </div>
              <div>
                <span className="text-gray-500">Rainfall</span>
                <div className="font-semibold text-gray-900">
                  {seasonal.rainfall.min}mm - {seasonal.rainfall.max}mm
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
