export interface NetworkStatus {
  isOnline: boolean
  latency: number | null
  error: string | null
}

export async function checkInternetConnectivity(): Promise<NetworkStatus> {
  const startTime = Date.now()

  try {
    // Try to connect to a reliable endpoint
    const response = await fetch('https://httpbin.org/status/200', {
      method: 'GET',
      cache: 'no-cache',
      signal: AbortSignal.timeout(5000) // 5 second timeout
    })

    const latency = Date.now() - startTime

    if (response.ok) {
      return {
        isOnline: true,
        latency,
        error: null
      }
    } else {
      return {
        isOnline: false,
        latency: null,
        error: `HTTP ${response.status}: ${response.statusText}`
      }
    }
  } catch (error: any) {
    const latency = Date.now() - startTime

    // Determine the type of connectivity issue
    let errorMessage = 'Unknown connectivity error'

    if (error.name === 'TimeoutError') {
      errorMessage = 'Connection timeout - your internet may be slow'
    } else if (error.message.includes('ERR_NETWORK_CHANGED')) {
      errorMessage = 'Network changed - please check your connection'
    } else if (error.message.includes('ERR_INTERNET_DISCONNECTED')) {
      errorMessage = 'No internet connection detected'
    } else if (error.message.includes('ERR_CONNECTION_REFUSED')) {
      errorMessage = 'Connection blocked - check firewall settings'
    } else if (error.message.includes('ERR_NAME_NOT_RESOLVED')) {
      errorMessage = 'DNS resolution failed - check your network settings'
    }

    return {
      isOnline: false,
      latency,
      error: errorMessage
    }
  }
}

export async function checkWeatherAPIConnectivity(): Promise<NetworkStatus> {
  const startTime = Date.now()

  try {
    // Try to connect to WeatherAPI.com
    const response = await fetch('http://api.weatherapi.com/v1/forecast.json?key=test&q=London&days=1&aqi=no&alerts=no', {
      method: 'GET',
      cache: 'no-cache',
      signal: AbortSignal.timeout(10000) // 10 second timeout
    })

    const latency = Date.now() - startTime

    // Even if the key is invalid, we should get a response (401)
    if (response.status === 401 || response.status === 403) {
      return {
        isOnline: true,
        latency,
        error: null
      }
    }

    if (response.ok) {
      return {
        isOnline: true,
        latency,
        error: null
      }
    } else {
      return {
        isOnline: false,
        latency,
        error: `Weather API responded with HTTP ${response.status}`
      }
    }
  } catch (error: any) {
    const latency = Date.now() - startTime

    let errorMessage = 'Unable to connect to weather service'

    if (error.name === 'TimeoutError') {
      errorMessage = 'Weather API timeout - service may be slow or unavailable'
    } else if (error.message.includes('ERR_CONNECTION_REFUSED')) {
      errorMessage = 'Weather API connection refused - service may be down'
    } else if (error.message.includes('ERR_NAME_NOT_RESOLVED')) {
      errorMessage = 'Cannot resolve weather API hostname - DNS issue'
    }

    return {
      isOnline: false,
      latency,
      error: errorMessage
    }
  }
}

export function getNetworkTroubleshootingTips(): string[] {
  return [
    '🔍 Check your internet connection by trying to load other websites',
    '🔄 Restart your router/modem if connection issues persist',
    '⚙️ Try disabling any VPN or proxy services temporarily',
    '🔥 Check if firewall/antivirus is blocking connections',
    '📱 Try switching between WiFi and mobile data (if available)',
    '🌐 Contact your ISP if the problem persists',
    '⏰ Wait a few minutes and try again - service may be temporarily overloaded'
  ]
}
