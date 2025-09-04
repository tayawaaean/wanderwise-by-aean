Create a file named `.env.local` in the project root with:

**Option 1: Groq (FREE - 6,000 requests/day)**
```
GROQ_API_KEY=gsk_your-groq-api-key
```

**Option 2: DeepSeek (FREE - 1M tokens/month)**
```
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
```

**Option 3: OpenAI (Paid)**
```
OPENAI_API_KEY=sk-your-openai-api-key
```

**Getting Groq API Key (Easiest):**
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up (free, no payment method needed)
3. Get 6,000 requests/day free
4. Generate API key
5. Uses `llama-3.3-70b-versatile` model (fast and powerful)

**Getting DeepSeek API Key:**
1. Go to [platform.deepseek.com](https://platform.deepseek.com)
2. Sign up (free)
3. Add payment method (required even for free tier)
4. Get 1M free tokens/month
5. Generate API key

**Getting OpenAI API Key:**
1. Go to [platform.openai.com](https://platform.openai.com)
2. Add payment method
3. Generate API key

## Weather API (WeatherAPI.com - FREE)
Get your free API key from [WeatherAPI.com](https://www.weatherapi.com/)
```
WEATHER_API_KEY=your_weatherapi_key_here
```
- Free plan: 1,000,000 calls/month
- Provides current weather, 7-day forecasts, and historical data
- Supports location search by city name, coordinates, etc.
- Getting WeatherAPI Key:
  1. Go to [weatherapi.com](https://www.weatherapi.com)
  2. Sign up (free, no payment method needed)
  3. Get 1,000,000 requests/month free
  4. Generate API key

Notes:
- Never commit your real keys.
- The API route `pages/api/chat.ts` supports all providers.
- Weather integration uses WeatherAPI.com for accurate weather data.

