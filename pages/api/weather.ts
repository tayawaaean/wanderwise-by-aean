import type { NextApiRequest, NextApiResponse } from 'next'

// Retry utility function
async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3): Promise<Response> {
  let lastError: Error

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        // Increase timeout for retries
        signal: AbortSignal.timeout(attempt === 1 ? 15000 : 30000) // 15s first attempt, 30s for retries
      })

      // If we get a successful response, return it
      if (response.ok) {
        return response
      }

      // For server errors (5xx), retry
      if (response.status >= 500 && response.status < 600 && attempt < maxRetries) {
        console.log(`Weather API attempt ${attempt} failed with ${response.status}, retrying...`)
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt)) // Exponential backoff
        continue
      }

      // For client errors (4xx) or final attempt, return the response
      return response

    } catch (error: any) {
      lastError = error

      // For network errors, timeout errors, or connection errors, retry
      if ((error.name === 'TimeoutError' ||
           error.message.includes('fetch failed') ||
           error.message.includes('ConnectTimeoutError') ||
           error.message.includes('ECONNRESET') ||
           error.message.includes('ENOTFOUND')) &&
          attempt < maxRetries) {

        console.log(`Weather API attempt ${attempt} failed with network error, retrying...`)
        await new Promise(resolve => setTimeout(resolve, 2000 * attempt)) // Longer backoff for network issues
        continue
      }

      // If this is the last attempt or not a retryable error, throw
      if (attempt === maxRetries) {
        throw error
      }
    }
  }

  throw lastError!
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { latitude, longitude, key } = req.query

  if (!latitude || !longitude) {
    return res.status(400).json({ error: 'Latitude and longitude are required' })
  }

  // Use API key from environment or request parameter
  const apiKey = key || process.env.WEATHER_API_KEY

  if (!apiKey) {
    return res.status(500).json({
      error: 'API key not configured',
      message: 'Weather API key is not set up. Please check your environment configuration.'
    })
  }

  const startTime = Date.now()

  try {
    // WeatherAPI.com forecast endpoint with 14-day forecast
    const url = `http://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${latitude},${longitude}&days=14&aqi=no&alerts=no`

    console.log(`Weather API request started for ${latitude},${longitude}`)

    const response = await fetchWithRetry(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Travel-Chatbot/1.0',
        'Accept': 'application/json',
      }
    })

    const responseTime = Date.now() - startTime
    console.log(`Weather API request completed in ${responseTime}ms with status ${response.status}`)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))

      // Handle specific WeatherAPI.com error codes
      if (response.status === 401) {
        return res.status(401).json({
          error: 'Invalid API key',
          message: 'The provided Weather API key is invalid or expired.'
        })
      }

      if (response.status === 403) {
        return res.status(403).json({
          error: 'API key limit exceeded',
          message: 'Your Weather API key has exceeded the request limit.'
        })
      }

      if (response.status === 400) {
        return res.status(400).json({
          error: 'Invalid location',
          message: 'The requested location could not be found.'
        })
      }

      throw new Error(errorData.error?.message || `Weather API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    return res.status(200).json(data)
  } catch (error: any) {
    const responseTime = Date.now() - startTime
    console.error(`Weather API request failed after ${responseTime}ms:`, error)

    // Return a more user-friendly error with specific guidance
    if (error.name === 'TimeoutError') {
      return res.status(408).json({
        error: 'Weather service timeout',
        message: 'Weather service is taking too long to respond. This might be due to slow internet connection or temporary service issues.'
      })
    }

    if (error.message.includes('fetch failed') ||
        error.message.includes('ConnectTimeoutError') ||
        error.message.includes('ECONNRESET') ||
        error.message.includes('ENOTFOUND')) {
      return res.status(503).json({
        error: 'Connection failed',
        message: 'Unable to connect to weather service. This might be due to network issues, firewall settings, or temporary service unavailability.'
      })
    }

    return res.status(500).json({
      error: 'Weather service error',
      message: error.message || 'Failed to fetch weather data. Please try again later.'
    })
  }
}
