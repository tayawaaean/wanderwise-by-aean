# 🧭 WanderWise by Aean

A comprehensive Next.js + Tailwind CSS intelligent travel companion created by **Aean Gabrielle Tayawa** that generates detailed day-by-day travel itineraries using AI. Features intelligent destination extraction, weather integration, template system, and advanced conversation management with wisdom and insight.

## ✨ Features

### 🤖 AI-Powered Itinerary Generation
- **Multiple AI Providers**: Support for Groq (FREE), DeepSeek (FREE), and OpenAI (Paid)
- **Smart Prompting**: Enhanced system prompts for detailed, practical itineraries
- **Budget Integration**: Automatic budget consideration and cost estimates
- **Regional Expertise**: Context-aware suggestions based on destination

### 🌍 Destination Intelligence
- **Smart Extraction**: Automatically detects destinations from conversations
- **Recent Destinations**: Quick access to previously discussed locations
- **Weather Integration**: Real-time weather data with fallback mechanisms
- **Seasonal Recommendations**: Best times to visit and seasonal tips

### 📋 Template System
- **Pre-built Templates**: 20+ curated itineraries for popular destinations
- **Category Filtering**: City breaks, beach holidays, adventure, cultural, family, budget, luxury
- **Customizable**: Select specific activities and add custom requirements
- **Budget Matching**: Templates filtered by budget range

### 💬 Advanced Chat Features
- **Message Management**: Like, favorite, and organize conversations
- **Search & Filter**: Find specific messages by content, type, or destination
- **Export/Import**: Save and restore conversation history
- **Reaction System**: Visual feedback for helpful suggestions
- **Keyboard Shortcuts**: Enter to send, Shift+Enter for new lines

### 🌤️ Weather Integration
- **Real-time Data**: Current weather and 14-day forecasts
- **Fallback System**: Estimated data when API is unavailable
- **Network Diagnostics**: Troubleshooting for connection issues
- **Seasonal Insights**: Best travel times and packing recommendations

### 🎨 User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Theme**: Clean, modern interface
- **Loading States**: Visual feedback during AI processing
- **Error Handling**: Comprehensive error messages and recovery
- **Accessibility**: Keyboard navigation and screen reader support

## 👨‍💻 About the Creator

**Aean Gabrielle Tayawa** is a passionate developer who created WanderWise to help fellow travelers discover amazing destinations and plan unforgettable journeys. This intelligent travel companion combines cutting-edge AI technology with personal travel insights to provide a unique and wise travel planning experience.

### 🔗 Connect with Aean
- **GitHub**: [@aeantayawa](https://github.com/tayawaaean)
- **LinkedIn**: [Aean Gabrielle Tayawa](https://www.linkedin.com/in/aean-gabrielle-tayawa-710b8b201/)
- **Email**: [tayawaaean@gmail.com](mailto:tayawaaean@gmail.com)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- One of the following API keys:
  - **Groq API Key** (FREE - 6,000 requests/day) - Recommended
  - **DeepSeek API Key** (FREE - 1M tokens/month)
  - **OpenAI API Key** (Paid)
- **WeatherAPI Key** (FREE - 1M requests/month)

### Installation

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd chat-bot-travel-focused
npm install
```

2. **Set up environment variables:**
Create a `.env.local` file in the project root:
```bash
# AI API Keys (choose one or more)
GROQ_API_KEY=your_groq_api_key_here
DEEPSEEK_API_KEY=your_deepseek_api_key_here
OPENAI_API_KEY=your_openai_api_key_here

# Weather API
WEATHER_API_KEY=your_weatherapi_key_here
```

3. **Get API Keys:**
   - **Groq**: [console.groq.com](https://console.groq.com) (easiest, no payment needed)
   - **DeepSeek**: [platform.deepseek.com](https://platform.deepseek.com) (requires payment method)
   - **OpenAI**: [platform.openai.com](https://platform.openai.com) (requires payment)
   - **WeatherAPI**: [weatherapi.com](https://www.weatherapi.com) (free, no payment needed)

4. **Run the development server:**
```bash
npm run dev
```

5. **Open your browser:**
Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Usage

### Basic Usage
1. **Start a conversation**: Type your travel request (e.g., "Tokyo for 3 days, love food and anime")
2. **Set budget**: Click the budget button to set your spending limit
3. **Use suggestions**: Click on suggestion chips to add interests
4. **Browse templates**: Use the Templates button for pre-made itineraries

### Advanced Features
- **Search messages**: Use the search bar to find specific conversations
- **Filter by type**: Show only user messages or bot responses
- **Save favorites**: Star important suggestions for later
- **Export conversations**: Download your chat history as JSON
- **Import conversations**: Restore previous chat sessions

### Keyboard Shortcuts
- **Enter**: Send message
- **Shift + Enter**: New line
- **Ctrl/Cmd + Enter**: Send message (alternative)

## 🏗️ Architecture

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **React Hooks**: State management and side effects

### Backend
- **API Routes**: Next.js API routes for chat and weather
- **AI Integration**: OpenAI-compatible API calls
- **Weather Service**: WeatherAPI.com integration with fallbacks
- **Error Handling**: Comprehensive error management

### Key Components
- **Chat Interface**: Main conversation UI
- **Weather Widget**: Real-time weather display
- **Template System**: Pre-built itinerary templates
- **Search & Filter**: Message organization tools
- **Favorites Panel**: Saved suggestions management

## 🔧 Configuration

### Environment Variables
```bash
# AI Providers (choose one or more)
GROQ_API_KEY=gsk_your-groq-api-key
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
OPENAI_API_KEY=sk-your-openai-api-key

# Weather Service
WEATHER_API_KEY=your_weatherapi_key_here
```

### Customization
- **Templates**: Add new templates in `data/templates.ts`
- **Destinations**: Extend destination list in `services/weather.ts`
- **Styling**: Modify Tailwind classes in components
- **AI Prompts**: Update system prompts in `pages/api/chat.ts`

## 🐛 Troubleshooting

### Common Issues
1. **API Key Errors**: Verify your API keys are correctly set
2. **Weather Not Loading**: Check WeatherAPI key and internet connection
3. **AI Not Responding**: Verify AI provider API key and balance
4. **Import/Export Issues**: Ensure JSON file format is correct

### Error Messages
- **401**: Invalid API key
- **402**: Insufficient API balance
- **429**: Rate limit exceeded
- **500**: Server error
- **Network**: Connection issues

## 📱 Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License
This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments
- **OpenAI** for AI capabilities
- **WeatherAPI.com** for weather data
- **Next.js** team for the framework
- **Tailwind CSS** for styling utilities