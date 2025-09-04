import { FormEvent, useMemo, useRef, useState, useEffect } from 'react'
import Head from 'next/head'
import SearchFilter, { FilterType } from '../components/SearchFilter'
import ReactionButtons from '../components/ReactionButtons'
import FavoritesPanel, { FavoriteMessage } from '../components/FavoritesPanel'
import TemplateSelector from '../components/TemplateSelector'
import TemplatePreview from '../components/TemplatePreview'
import WeatherWidget from '../components/WeatherWidget'
import { ItineraryTemplate } from '../data/templates'
import { extractDestinationsFromText, getPrimaryDestination } from '../services/destinationExtractor'
import { WeatherConditions, SeasonalInfo } from '../services/weather'
import { useTheme, useIsClient } from '../contexts/ThemeContext'

type Message = {
	id: string
	role: 'user' | 'assistant'
	content: string
	timestamp: Date
	isLiked?: boolean
	isFavorited?: boolean
	reactionCount?: number
	weather?: {
		destination: string
		weather: WeatherConditions
		seasonal: SeasonalInfo
	}
	// AI Intelligence enhancements
	extractedInfo?: {
		destinations?: string[]
		interests?: string[]
		travelStyle?: string
		duration?: string
		groupSize?: string
		season?: string
	}
	context?: {
		previousDestinations?: string[]
		userPreferences?: string[]
		conversationTheme?: string
	}
}

type Budget = {
	amount: number
	currency: string
}

type UserProfile = {
	travelStyle: 'adventure' | 'luxury' | 'budget' | 'cultural' | 'relaxation' | 'mixed'
	interests: string[]
	preferredDestinations: string[]
	visitedDestinations: string[]
	groupSize: 'solo' | 'couple' | 'family' | 'friends' | 'business'
	seasonPreference: 'spring' | 'summer' | 'autumn' | 'winter' | 'any'
	accessibilityNeeds: string[]
	languagePreference: string
	lastUpdated: Date
}

type ConversationContext = {
	theme: string
	previousDestinations: string[]
	userPreferences: string[]
	conversationHistory: string[]
	lastInteraction: Date
}


const CURRENCIES = [
	{ code: 'USD', symbol: '$', name: 'US Dollar' },
	{ code: 'EUR', symbol: '€', name: 'Euro' },
	{ code: 'GBP', symbol: '£', name: 'British Pound' },
	{ code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
	{ code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
	{ code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
	{ code: 'PHP', symbol: '₱', name: 'Philippine Peso' },
	{ code: 'INR', symbol: '₹', name: 'Indian Rupee' },
	{ code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
	{ code: 'KRW', symbol: '₩', name: 'South Korean Won' },
	{ code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
	{ code: 'THB', symbol: '฿', name: 'Thai Baht' },
	{ code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
	{ code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
	{ code: 'VND', symbol: '₫', name: 'Vietnamese Dong' },
	{ code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
	{ code: 'MXN', symbol: '$', name: 'Mexican Peso' },
	{ code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
	{ code: 'ZAR', symbol: 'R', name: 'South African Rand' },
	{ code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
]

export default function Home() {
	const { theme, toggleTheme } = useTheme()
	const isClient = useIsClient()
	const [input, setInput] = useState('')
	const [messages, setMessages] = useState<Message[]>([])
	const [loading, setLoading] = useState(false)
	const [streamingResponse, setStreamingResponse] = useState('')
	const [isStreaming, setIsStreaming] = useState(false)
	
	// Enhanced Interface: Progress tracking
	const [tripPlanningProgress, setTripPlanningProgress] = useState({
		destinations: 0,
		activities: 0,
		accommodations: 0,
		transportation: 0,
		completed: false
	})
	
	// Enhanced Interface: Photo gallery state
	const [selectedDestination, setSelectedDestination] = useState<string | null>(null)
	const [showPhotoGallery, setShowPhotoGallery] = useState(false)
	
	// Enhanced Interface: Interactive map state
	const [showMap, setShowMap] = useState(false)
	const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null)
	const [budget, setBudget] = useState<Budget>({ amount: 0, currency: 'USD' })
	const [showBudgetInput, setShowBudgetInput] = useState(false)
	const [searchTerm, setSearchTerm] = useState('')
	const [filterType, setFilterType] = useState<FilterType>('all')
	const [showFavorites, setShowFavorites] = useState(false)
	const [showTemplates, setShowTemplates] = useState(false)
	const [selectedTemplate, setSelectedTemplate] = useState<ItineraryTemplate | null>(null)
	const [showTemplatePreview, setShowTemplatePreview] = useState(false)
	
	// AI Intelligence enhancements
	const [userProfile, setUserProfile] = useState<UserProfile>({
		travelStyle: 'mixed',
		interests: [],
		preferredDestinations: [],
		visitedDestinations: [],
		groupSize: 'solo',
		seasonPreference: 'any',
		accessibilityNeeds: [],
		languagePreference: 'en',
		lastUpdated: new Date()
	})
	const [conversationContext, setConversationContext] = useState<ConversationContext>({
		theme: '',
		previousDestinations: [],
		userPreferences: [],
		conversationHistory: [],
		lastInteraction: new Date()
	})
	const bottomRef = useRef<HTMLDivElement | null>(null)
	const chatContainerRef = useRef<HTMLDivElement | null>(null)
	const [isAtBottom, setIsAtBottom] = useState(true)
	const [showScrollButton, setShowScrollButton] = useState(false)
	const [showNewChatConfirm, setShowNewChatConfirm] = useState(false)
	
	// Mobile-First Design: Touch and gesture handling
	const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null)
	const [touchEnd, setTouchEnd] = useState<{ x: number; y: number } | null>(null)
	const [isMobile, setIsMobile] = useState(false)
	
	// Mobile-First Design: Check if mobile device
	useEffect(() => {
		const checkMobile = () => {
			setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window)
		}
		checkMobile()
		window.addEventListener('resize', checkMobile)
		return () => window.removeEventListener('resize', checkMobile)
	}, [])

	// Mobile-First Design: Offline functionality
	const [isOnline, setIsOnline] = useState(true)
	const [offlineMessages, setOfflineMessages] = useState<Message[]>([])
	
	useEffect(() => {
		const handleOnline = () => setIsOnline(true)
		const handleOffline = () => setIsOnline(false)
		
		window.addEventListener('online', handleOnline)
		window.addEventListener('offline', handleOffline)
		
		// Check initial status
		setIsOnline(navigator.onLine)
		
		return () => {
			window.removeEventListener('online', handleOnline)
			window.removeEventListener('offline', handleOffline)
		}
	}, [])

	// Mobile-First Design: Push notifications
	const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default')
	
	useEffect(() => {
		if ('Notification' in window) {
			setNotificationPermission(Notification.permission)
		}
	}, [])

	const requestNotificationPermission = async () => {
		if ('Notification' in window && Notification.permission === 'default') {
			const permission = await Notification.requestPermission()
			setNotificationPermission(permission)
		}
	}

	const showNotification = (title: string, body: string) => {
		if (Notification.permission === 'granted') {
			new Notification(title, { body, icon: '/favicon.ico' })
		}
	}
	
	// Mobile-First Design: Swipe gesture handling
	const handleTouchStart = (e: React.TouchEvent) => {
		setTouchEnd(null)
		setTouchStart({
			x: e.targetTouches[0].clientX,
			y: e.targetTouches[0].clientY
		})
	}
	
	const handleTouchMove = (e: React.TouchEvent) => {
		setTouchEnd({
			x: e.targetTouches[0].clientX,
			y: e.targetTouches[0].clientY
		})
	}
	
	const handleTouchEnd = () => {
		if (!touchStart || !touchEnd) return
		
		const deltaX = touchStart.x - touchEnd.x
		const deltaY = touchStart.y - touchEnd.y
		const isLeftSwipe = deltaX > 50
		const isRightSwipe = deltaX < -50
		const isUpSwipe = deltaY > 50
		const isDownSwipe = deltaY < -50
		
		// Handle swipe gestures
		if (isLeftSwipe && Math.abs(deltaY) < 100) {
			// Swipe left - show next suggestion
			console.log('Swipe left detected')
		}
		if (isRightSwipe && Math.abs(deltaY) < 100) {
			// Swipe right - show previous suggestion
			console.log('Swipe right detected')
		}
		if (isUpSwipe && Math.abs(deltaX) < 100) {
			// Swipe up - scroll to top
			scrollToBottom()
		}
		if (isDownSwipe && Math.abs(deltaX) < 100) {
			// Swipe down - scroll to bottom
			scrollToBottom()
		}
	}

	// AI Intelligence: Extract information from user messages
	const extractUserInfo = (content: string) => {
		const interests = [
			'food', 'dining', 'restaurant', 'cooking', 'cuisine',
			'adventure', 'hiking', 'climbing', 'surfing', 'extreme',
			'culture', 'history', 'museum', 'art', 'gallery', 'temple',
			'relaxation', 'spa', 'beach', 'wellness', 'meditation',
			'nightlife', 'bar', 'club', 'entertainment', 'music',
			'shopping', 'market', 'boutique', 'souvenir',
			'photography', 'nature', 'wildlife', 'landscape',
			'architecture', 'design', 'fashion', 'technology'
		]
		
		const travelStyles = [
			'luxury', 'budget', 'backpacking', 'business', 'family',
			'romantic', 'solo', 'group', 'adventure', 'cultural'
		]
		
		const seasons = ['spring', 'summer', 'autumn', 'winter', 'fall']
		const groupSizes = ['solo', 'couple', 'family', 'friends', 'group', 'business']
		
		const foundInterests = interests.filter(interest => 
			content.toLowerCase().includes(interest)
		)
		
		const foundTravelStyle = travelStyles.find(style => 
			content.toLowerCase().includes(style)
		)
		
		const foundSeason = seasons.find(season => 
			content.toLowerCase().includes(season)
		)
		
		const foundGroupSize = groupSizes.find(size => 
			content.toLowerCase().includes(size)
		)
		
		// Extract duration (e.g., "3 days", "1 week", "2 weeks")
		const durationMatch = content.match(/(\d+)\s*(day|week|month)s?/i)
		const duration = durationMatch ? `${durationMatch[1]} ${durationMatch[2]}s` : undefined
		
		return {
			interests: foundInterests,
			travelStyle: foundTravelStyle,
			season: foundSeason,
			groupSize: foundGroupSize,
			duration
		}
	}

	// AI Intelligence: Update user profile based on conversation
	const updateUserProfile = (extractedInfo: any) => {
		setUserProfile(prev => {
			const updated = { ...prev }
			
			// Update interests (add new ones, keep existing)
			if (extractedInfo.interests) {
				updated.interests = [...new Set([...prev.interests, ...extractedInfo.interests])]
			}
			
			// Update travel style if detected
			if (extractedInfo.travelStyle) {
				updated.travelStyle = extractedInfo.travelStyle as any
			}
			
			// Update group size if detected
			if (extractedInfo.groupSize) {
				updated.groupSize = extractedInfo.groupSize as any
			}
			
			// Update season preference if detected
			if (extractedInfo.season) {
				updated.seasonPreference = extractedInfo.season as any
			}
			
			updated.lastUpdated = new Date()
			return updated
		})
	}

	// AI Intelligence: Update conversation context
	const updateConversationContext = (message: Message) => {
		setConversationContext(prev => {
			const updated = { ...prev }
			
			// Add to conversation history
			updated.conversationHistory = [...prev.conversationHistory, message.content]
			
			// Keep only last 10 messages for context
			if (updated.conversationHistory.length > 10) {
				updated.conversationHistory = updated.conversationHistory.slice(-10)
			}
			
			// Update theme based on recent messages
			const recentMessages = updated.conversationHistory.slice(-3)
			const themeKeywords = recentMessages.join(' ').toLowerCase()
			
			if (themeKeywords.includes('budget') || themeKeywords.includes('cheap')) {
				updated.theme = 'budget-travel'
			} else if (themeKeywords.includes('luxury') || themeKeywords.includes('expensive')) {
				updated.theme = 'luxury-travel'
			} else if (themeKeywords.includes('adventure') || themeKeywords.includes('hiking')) {
				updated.theme = 'adventure-travel'
			} else if (themeKeywords.includes('culture') || themeKeywords.includes('history')) {
				updated.theme = 'cultural-travel'
			} else {
				updated.theme = 'general-travel'
			}
			
			updated.lastInteraction = new Date()
			return updated
		})
	}

	// Load conversation from localStorage on component mount
	useEffect(() => {
		const savedMessages = localStorage.getItem('travel-chat-messages')
		const savedBudget = localStorage.getItem('travel-chat-budget')
		const savedProfile = localStorage.getItem('travel-chat-profile')
		const savedContext = localStorage.getItem('travel-chat-context')
		
		if (savedMessages) {
			try {
				const parsedMessages = JSON.parse(savedMessages)
				// Convert timestamp strings back to Date objects
				const messagesWithDates = parsedMessages.map((msg: any) => ({
					...msg,
					timestamp: new Date(msg.timestamp)
				}))
				setMessages(messagesWithDates)
			} catch (error) {
				console.error('Error loading saved messages:', error)
			}
		}
		
		if (savedBudget) {
			try {
				setBudget(JSON.parse(savedBudget))
			} catch (error) {
				console.error('Error loading saved budget:', error)
			}
		}
		
		if (savedProfile) {
			try {
				const profile = JSON.parse(savedProfile)
				setUserProfile({
					...profile,
					lastUpdated: new Date(profile.lastUpdated)
				})
			} catch (error) {
				console.error('Error loading saved profile:', error)
			}
		}
		
		if (savedContext) {
			try {
				const context = JSON.parse(savedContext)
				setConversationContext({
					...context,
					lastInteraction: new Date(context.lastInteraction)
				})
			} catch (error) {
				console.error('Error loading saved context:', error)
			}
		}
	}, [])

	// Save messages to localStorage whenever messages change
	useEffect(() => {
		if (messages.length > 0) {
			localStorage.setItem('travel-chat-messages', JSON.stringify(messages))
		}
	}, [messages])

	// Save budget to localStorage whenever budget changes
	useEffect(() => {
		localStorage.setItem('travel-chat-budget', JSON.stringify(budget))
	}, [budget])

	// Save user profile to localStorage whenever it changes
	useEffect(() => {
		localStorage.setItem('travel-chat-profile', JSON.stringify(userProfile))
	}, [userProfile])

	// Save conversation context to localStorage whenever it changes
	useEffect(() => {
		localStorage.setItem('travel-chat-context', JSON.stringify(conversationContext))
	}, [conversationContext])

	// Track scroll position to show/hide scroll to bottom button
	useEffect(() => {
		const handleScroll = () => {
			if (chatContainerRef.current) {
				const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current
				const atBottom = scrollTop + clientHeight >= scrollHeight - 10 // 10px tolerance
				setIsAtBottom(atBottom)
				setShowScrollButton(!atBottom && messages.length > 0)
			}
		}

		const container = chatContainerRef.current
		if (container) {
			container.addEventListener('scroll', handleScroll)
			// Check initial position
			handleScroll()
		}

		return () => {
			if (container) {
				container.removeEventListener('scroll', handleScroll)
			}
		}
	}, [messages.length])

	// Auto-scroll to bottom only when user sends a message (not when receiving response)
	useEffect(() => {
		if (messages.length > 0 && messages[messages.length - 1].role === 'user') {
			setTimeout(scrollToBottom, 100)
		}
	}, [messages])

	// Keyboard shortcuts
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Ctrl/Cmd + K for new chat
			if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
				e.preventDefault()
				startNewChat()
			}
			// Ctrl/Cmd + / for templates
			if ((e.ctrlKey || e.metaKey) && e.key === '/') {
				e.preventDefault()
				setShowTemplates(true)
			}
			// Escape to close modals
			if (e.key === 'Escape') {
				setShowTemplates(false)
				setShowTemplatePreview(false)
				setShowFavorites(false)
				setShowNewChatConfirm(false)
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => document.removeEventListener('keydown', handleKeyDown)
	}, [])

	const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading])

	// Filter messages based on search term and filter type
	const filteredMessages = useMemo(() => {
		let filtered = messages

		// Filter by message type
		if (filterType !== 'all') {
			filtered = filtered.filter(msg => msg.role === filterType)
		}

		// Filter by search term
		if (searchTerm.trim()) {
			const searchLower = searchTerm.toLowerCase()
			filtered = filtered.filter(msg => 
				msg.content.toLowerCase().includes(searchLower)
			)
		}

		return filtered
	}, [messages, searchTerm, filterType])

	// Get favorites from messages
	const favorites = useMemo(() => {
		return messages
			.filter(msg => msg.isFavorited)
			.map(msg => ({
				id: msg.id,
				content: msg.content,
				timestamp: msg.timestamp,
				isLiked: msg.isLiked || false,
				reactionCount: msg.reactionCount || 0
			}))
	}, [messages])

	// Get liked messages count
	const likedCount = useMemo(() => {
		return messages.filter(msg => msg.isLiked).length
	}, [messages])

	// AI Intelligence: Advanced smart contextual suggestions with scoring
	const smartSuggestions = useMemo(() => {
		const suggestions = []
		const currentDate = new Date()
		const currentMonth = currentDate.getMonth() + 1
		const currentHour = currentDate.getHours()
		
		// Advanced suggestion database with scoring
		const suggestionDatabase = {
			// Interest-based suggestions with seasonal relevance
			food: [
				{ text: "🍽️ Best local restaurants and food tours", score: 10, seasonal: true },
				{ text: "🥘 Traditional cooking classes and food experiences", score: 8, seasonal: false },
				{ text: "🍷 Wine tasting and vineyard tours", score: 7, seasonal: true },
				{ text: "🌮 Street food adventures and local markets", score: 9, seasonal: false },
				{ text: "🍰 Dessert tours and sweet experiences", score: 6, seasonal: false }
			],
			adventure: [
				{ text: "🏔️ Top adventure activities and outdoor experiences", score: 10, seasonal: true },
				{ text: "🏄‍♂️ Water sports and beach adventures", score: 8, seasonal: true },
				{ text: "🚁 Helicopter tours and aerial experiences", score: 7, seasonal: false },
				{ text: "🧗‍♀️ Rock climbing and extreme sports", score: 9, seasonal: true },
				{ text: "🚴‍♂️ Cycling tours and bike adventures", score: 8, seasonal: true }
			],
			culture: [
				{ text: "🏛️ Must-visit museums and cultural sites", score: 10, seasonal: false },
				{ text: "🎭 Local festivals and cultural events", score: 9, seasonal: true },
				{ text: "🏺 Art galleries and creative districts", score: 8, seasonal: false },
				{ text: "🎪 Traditional performances and shows", score: 7, seasonal: false },
				{ text: "📚 Historical walking tours and heritage sites", score: 9, seasonal: false }
			],
			relaxation: [
				{ text: "🏖️ Perfect spots for relaxation and wellness", score: 10, seasonal: true },
				{ text: "🧘‍♀️ Spa retreats and wellness centers", score: 9, seasonal: false },
				{ text: "🌅 Sunrise and sunset viewing spots", score: 8, seasonal: true },
				{ text: "🌊 Beach yoga and meditation sessions", score: 7, seasonal: true },
				{ text: "🍵 Tea ceremonies and mindfulness experiences", score: 6, seasonal: false }
			],
			nightlife: [
				{ text: "🌃 Best bars and entertainment venues", score: 10, seasonal: false },
				{ text: "🎵 Live music venues and concerts", score: 9, seasonal: false },
				{ text: "🍸 Rooftop bars with city views", score: 8, seasonal: true },
				{ text: "🎭 Night shows and performances", score: 7, seasonal: false },
				{ text: "🕺 Nightclub experiences and dancing", score: 6, seasonal: false }
			],
			shopping: [
				{ text: "🛍️ Local markets and shopping districts", score: 10, seasonal: false },
				{ text: "🎨 Artisan workshops and craft experiences", score: 8, seasonal: false },
				{ text: "💎 Luxury shopping and designer boutiques", score: 7, seasonal: false },
				{ text: "🏪 Vintage and antique shopping", score: 6, seasonal: false },
				{ text: "🎁 Souvenir hunting and local specialties", score: 9, seasonal: false }
			],
			photography: [
				{ text: "📸 Instagram-worthy photo spots", score: 10, seasonal: true },
				{ text: "🌅 Golden hour photography locations", score: 9, seasonal: true },
				{ text: "🏙️ Urban photography and street art", score: 8, seasonal: false },
				{ text: "🌌 Night photography and city lights", score: 7, seasonal: false },
				{ text: "🌸 Seasonal photography opportunities", score: 8, seasonal: true }
			],
			nature: [
				{ text: "🌿 Beautiful natural landscapes and parks", score: 10, seasonal: true },
				{ text: "🐦 Wildlife watching and nature tours", score: 9, seasonal: true },
				{ text: "🏔️ Hiking trails and mountain views", score: 8, seasonal: true },
				{ text: "🌊 Waterfalls and natural wonders", score: 7, seasonal: true },
				{ text: "🌺 Botanical gardens and flower displays", score: 6, seasonal: true }
			]
		}
		
		// Time-based suggestions
		const timeBasedSuggestions = {
			morning: [
				{ text: "🌅 Sunrise activities and morning markets", score: 8 },
				{ text: "☕ Coffee culture and breakfast spots", score: 7 },
				{ text: "🏃‍♀️ Morning jogging routes and fitness", score: 6 }
			],
			afternoon: [
				{ text: "🏛️ Museum visits and indoor attractions", score: 8 },
				{ text: "🍽️ Lunch experiences and food tours", score: 7 },
				{ text: "🛍️ Shopping and market exploration", score: 6 }
			],
			evening: [
				{ text: "🌅 Sunset viewing and golden hour", score: 9 },
				{ text: "🍷 Wine tasting and evening entertainment", score: 8 },
				{ text: "🌃 Night markets and evening strolls", score: 7 }
			]
		}
		
		// Seasonal suggestions
		const seasonalSuggestions = {
			spring: [
				{ text: "🌸 Cherry blossom viewing and spring festivals", score: 9 },
				{ text: "🌱 Garden tours and nature awakening", score: 7 },
				{ text: "🎪 Spring markets and outdoor events", score: 6 }
			],
			summer: [
				{ text: "🏖️ Beach activities and water sports", score: 10 },
				{ text: "🌞 Outdoor festivals and summer events", score: 8 },
				{ text: "🍦 Ice cream tours and summer treats", score: 6 }
			],
			autumn: [
				{ text: "🍂 Fall foliage viewing and harvest festivals", score: 9 },
				{ text: "🍷 Wine harvest and autumn tastings", score: 8 },
				{ text: "🎃 Halloween events and autumn markets", score: 6 }
			],
			winter: [
				{ text: "❄️ Winter sports and snow activities", score: 9 },
				{ text: "🎄 Christmas markets and winter festivals", score: 8 },
				{ text: "☕ Cozy cafes and indoor experiences", score: 7 }
			]
		}
		
		// Cross-destination suggestions based on conversation history
		const crossDestinationSuggestions = {
			'Tokyo': [
				{ text: "🗾 Similar destinations: Kyoto, Osaka, Seoul", score: 8 },
				{ text: "🍣 Food experiences: Sushi making, ramen tours", score: 9 },
				{ text: "🏯 Cultural sites: Temples, shrines, traditional districts", score: 8 }
			],
			'Paris': [
				{ text: "🗼 Similar destinations: Rome, Barcelona, Prague", score: 8 },
				{ text: "🍷 Food experiences: Wine tasting, patisserie tours", score: 9 },
				{ text: "🎨 Cultural sites: Museums, art galleries, historic districts", score: 8 }
			],
			'New York': [
				{ text: "🏙️ Similar destinations: London, Tokyo, Hong Kong", score: 8 },
				{ text: "🍕 Food experiences: Pizza tours, food truck adventures", score: 9 },
				{ text: "🎭 Cultural sites: Broadway shows, museums, neighborhoods", score: 8 }
			]
		}
		
		// Calculate suggestion scores and add to array
		type Suggestion = { text: string; score: number; seasonal?: boolean }
		const scoredSuggestions: Suggestion[] = []
		
		// Interest-based suggestions
		userProfile.interests.forEach(interest => {
			if (suggestionDatabase[interest as keyof typeof suggestionDatabase]) {
				suggestionDatabase[interest as keyof typeof suggestionDatabase].forEach(suggestion => {
					let score = suggestion.score
					
					// Boost score for seasonal relevance
					if (suggestion.seasonal) {
						const season = getCurrentSeason(currentMonth)
						if (season === 'spring' && currentMonth >= 3 && currentMonth <= 5) score += 2
						else if (season === 'summer' && currentMonth >= 6 && currentMonth <= 8) score += 2
						else if (season === 'autumn' && currentMonth >= 9 && currentMonth <= 11) score += 2
						else if (season === 'winter' && (currentMonth >= 12 || currentMonth <= 2)) score += 2
					}
					
					scoredSuggestions.push({ ...suggestion, score })
				})
			}
		})
		
		// Time-based suggestions
		let timeOfDay = 'afternoon'
		if (currentHour >= 6 && currentHour < 12) timeOfDay = 'morning'
		else if (currentHour >= 18) timeOfDay = 'evening'
		
		if (timeBasedSuggestions[timeOfDay as keyof typeof timeBasedSuggestions]) {
			timeBasedSuggestions[timeOfDay as keyof typeof timeBasedSuggestions].forEach(suggestion => {
				scoredSuggestions.push(suggestion)
			})
		}
		
		// Seasonal suggestions
		const currentSeason = getCurrentSeason(currentMonth)
		if (seasonalSuggestions[currentSeason as keyof typeof seasonalSuggestions]) {
			seasonalSuggestions[currentSeason as keyof typeof seasonalSuggestions].forEach(suggestion => {
				scoredSuggestions.push(suggestion)
			})
		}
		
		// Cross-destination suggestions
		conversationContext.previousDestinations.forEach(dest => {
			if (crossDestinationSuggestions[dest as keyof typeof crossDestinationSuggestions]) {
				crossDestinationSuggestions[dest as keyof typeof crossDestinationSuggestions].forEach(suggestion => {
					scoredSuggestions.push(suggestion)
				})
			}
		})
		
		// Theme-based suggestions
		if (conversationContext.theme) {
			const themeSuggestions = {
				'budget-travel': [
					{ text: "💰 Budget-friendly travel tips and free activities", score: 10 },
					{ text: "🏠 Hostel recommendations and shared accommodations", score: 8 },
					{ text: "🚌 Public transportation guides and city passes", score: 7 },
					{ text: "🍕 Street food adventures and local eats", score: 9 }
				],
				'luxury-travel': [
					{ text: "✨ Luxury experiences and premium accommodations", score: 10 },
					{ text: "🍾 Fine dining and Michelin-starred restaurants", score: 9 },
					{ text: "🏨 Five-star hotels and exclusive resorts", score: 8 },
					{ text: "🚁 Private tours and VIP experiences", score: 7 }
				],
				'adventure-travel': [
					{ text: "🏔️ Extreme sports and outdoor adventures", score: 10 },
					{ text: "🧗‍♀️ Rock climbing and mountain expeditions", score: 9 },
					{ text: "🏄‍♂️ Water sports and extreme activities", score: 8 },
					{ text: "🚁 Adventure tours and adrenaline experiences", score: 7 }
				],
				'cultural-travel': [
					{ text: "🏛️ Cultural immersion and local traditions", score: 10 },
					{ text: "🎭 Traditional performances and cultural shows", score: 9 },
					{ text: "🏺 Art galleries and cultural districts", score: 8 },
					{ text: "📚 Historical tours and heritage sites", score: 7 }
				]
			}
			
			if (themeSuggestions[conversationContext.theme as keyof typeof themeSuggestions]) {
				themeSuggestions[conversationContext.theme as keyof typeof themeSuggestions].forEach(suggestion => {
					scoredSuggestions.push(suggestion)
				})
			}
		}
		
		// Sort by score and remove duplicates
		const uniqueSuggestions = scoredSuggestions
			.filter((suggestion, index, self) => 
				index === self.findIndex(s => s.text === suggestion.text)
			)
			.sort((a, b) => b.score - a.score)
			.slice(0, 5) // Top 5 suggestions
		
		return uniqueSuggestions.map(s => s.text)
	}, [userProfile, conversationContext])

	// Helper function to get current season
	function getCurrentSeason(month: number) {
		if (month >= 3 && month <= 5) return 'spring'
		if (month >= 6 && month <= 8) return 'summer'
		if (month >= 9 && month <= 11) return 'autumn'
		return 'winter'
	}


	// Extract destinations and activities from messages for advanced filtering
	const extractDestinationsAndActivities = (content: string) => {
		const destinations = [
			'Tokyo', 'Paris', 'New York', 'London', 'Bangkok', 'Singapore', 'Dubai',
			'Rome', 'Barcelona', 'Amsterdam', 'Berlin', 'Prague', 'Vienna', 'Zurich',
			'Bali', 'Phuket', 'Seoul', 'Hong Kong', 'Sydney', 'Melbourne', 'Cairo',
			'Marrakech', 'Istanbul', 'Athens', 'Lisbon', 'Porto', 'Edinburgh', 'Dublin'
		]
		
		const activities = [
			'food', 'restaurant', 'dining', 'adventure', 'hiking', 'climbing', 'surfing',
			'culture', 'museum', 'gallery', 'history', 'beach', 'relaxation', 'spa',
			'shopping', 'market', 'nightlife', 'bar', 'club', 'nature', 'wildlife',
			'photography', 'sightseeing', 'temple', 'church', 'palace', 'garden'
		]

		const foundDestinations = destinations.filter(dest => 
			content.toLowerCase().includes(dest.toLowerCase())
		)
		
		const foundActivities = activities.filter(activity => 
			content.toLowerCase().includes(activity.toLowerCase())
		)

		return { destinations: foundDestinations, activities: foundActivities }
	}

	// Highlight search terms in message content
	const highlightSearchTerm = (content: string, searchTerm: string) => {
		if (!searchTerm.trim()) return content
		
		const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
		return content.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>')
	}

	const scrollToBottom = () => {
		bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
	}

	// Performance Optimization: Streaming response handler
	const handleStreamingResponse = async (response: Response) => {
		const reader = response.body?.getReader()
		if (!reader) return

		let fullResponse = ''
		setIsStreaming(true)
		setStreamingResponse('')

		try {
			while (true) {
				const { done, value } = await reader.read()
				if (done) break

				const chunk = new TextDecoder().decode(value)
				const lines = chunk.split('\n')
				
				for (const line of lines) {
					if (line.startsWith('data: ')) {
						const data = line.slice(6)
						if (data === '[DONE]') {
							setIsStreaming(false)
							setStreamingResponse('')
							return
						}
						
						try {
							const parsed = JSON.parse(data)
							const content = parsed.choices?.[0]?.delta?.content
							if (content) {
								fullResponse += content
								setStreamingResponse(fullResponse)
							}
						} catch (e) {
							// Ignore parsing errors for incomplete chunks
						}
					}
				}
			}
		} finally {
			reader.releaseLock()
		}
	}

	async function sendMessage(e?: FormEvent) {
		e?.preventDefault()
		if (!canSend) return
		
		// Performance Optimization: Check cache first
		const cacheKey = `${input.trim()}_${JSON.stringify(userProfile)}_${JSON.stringify(conversationContext)}`
		if (responseCache.has(cacheKey)) {
			const cachedResponse = responseCache.get(cacheKey)!
			const userMessage: Message = {
				id: crypto.randomUUID(),
				role: 'user',
				content: input.trim(),
				timestamp: new Date(),
			}
			const botMessage: Message = {
				id: crypto.randomUUID(),
				role: 'assistant',
				content: cachedResponse,
				timestamp: new Date(),
			}
			setMessages(prev => [...prev, userMessage, botMessage])
			setInput('')
			return
		}
		
		// Extract destinations from user message for weather info
		const destinations = extractDestinationsFromText(input.trim())
		const primaryDestination = getPrimaryDestination(destinations)
		
		// AI Intelligence: Extract user information
		const extractedInfo = extractUserInfo(input.trim())
		
		const userMessage: Message = {
			id: crypto.randomUUID(),
			role: 'user',
			content: input.trim(),
			timestamp: new Date(),
			extractedInfo: {
				destinations: destinations.map(d => d.name),
				...extractedInfo
			},
			context: {
				previousDestinations: conversationContext.previousDestinations,
				userPreferences: userProfile.interests,
				conversationTheme: conversationContext.theme
			}
		}
		
		// Update user profile and conversation context
		updateUserProfile(extractedInfo)
		updateConversationContext(userMessage)
		
		setMessages(prev => [...prev, userMessage])
		setInput('')
		setLoading(true)
		try {
			const res = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ 
					message: userMessage.content,
					budget: budget.amount > 0 ? budget : null,
					userProfile: userProfile,
					conversationContext: conversationContext,
					extractedInfo: extractedInfo,
					stream: true // Enable streaming
				})
			})
			if (!res.ok) throw new Error('Failed to get response')
			
			// Handle streaming response
			if (res.headers.get('content-type')?.includes('text/stream')) {
				await handleStreamingResponse(res)
				
				// Add final message when streaming is complete
				const botMessage: Message = {
					id: crypto.randomUUID(),
					role: 'assistant',
					content: streamingResponse,
					timestamp: new Date(),
				}
				setMessages(prev => [...prev, botMessage])
				
				// Cache the response
				setResponseCache(prev => new Map(prev.set(cacheKey, streamingResponse)))
			} else {
				// Fallback to regular response
				const data = await res.json()
			const botMessage: Message = {
				id: crypto.randomUUID(),
				role: 'assistant',
				content: data.reply as string,
				timestamp: new Date(),
			}
			setMessages(prev => [...prev, botMessage])
				
				// Cache the response
				setResponseCache(prev => new Map(prev.set(cacheKey, data.reply as string)))
			}
		} catch (err: any) {
			let errorMessage = 'Sorry, something went wrong. Please try again.'
			let errorDetails = ''

			if (err.status === 402) {
				errorMessage = 'API balance insufficient. Please check your AI provider account and add a payment method if needed.'
				errorDetails = 'Even free tiers may require payment method verification.'
			} else if (err.status === 401) {
				errorMessage = 'API key invalid or expired. Please check your environment configuration.'
				errorDetails = 'Make sure your API key is correctly set in the .env.local file.'
			} else if (err.status === 429) {
				errorMessage = 'Rate limit exceeded. Please wait a moment before trying again.'
				errorDetails = 'You\'ve made too many requests. Please wait a few minutes.'
			} else if (err.status === 500) {
				errorMessage = 'Server error occurred. Please try again in a moment.'
				errorDetails = 'Our servers are experiencing issues. Please try again shortly.'
			} else if (err.message?.includes('Failed to fetch')) {
				errorMessage = 'Network error. Please check your internet connection.'
				errorDetails = 'Unable to connect to our servers. Please check your connection and try again.'
			}

			const botMessage: Message = {
				id: crypto.randomUUID(),
				role: 'assistant',
				content: `${errorMessage}${errorDetails ? `\n\n${errorDetails}` : ''}`,
				timestamp: new Date(),
			}
			setMessages(prev => [...prev, botMessage])
		} finally {
			setLoading(false)
			// Show scroll button when new message arrives if user is not at bottom
			if (!isAtBottom) {
				setShowScrollButton(true)
			}
		}
	}


	function formatBudget() {
		if (budget.amount === 0) return 'No budget set'
		const currency = CURRENCIES.find(c => c.code === budget.currency)
		return `${currency?.symbol || '$'}${budget.amount.toLocaleString()} ${budget.currency}`
	}

	// AI Intelligence: Insert smart suggestion
	function insertSmartSuggestion(suggestion: string) {
		setInput(prev => (prev ? prev + ' ' + suggestion : suggestion))
	}

	// AI Intelligence: Advanced personalization engine
	const personalizationEngine = useMemo(() => {
		const getPersonalizedGreeting = () => {
			const hour = new Date().getHours()
			const timeGreeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
			
			if (userProfile.interests.length > 0) {
				const topInterest = userProfile.interests[0]
				const interestGreetings = {
					food: 'foodie',
					adventure: 'adventurer',
					culture: 'culture enthusiast',
					relaxation: 'wellness seeker',
					nightlife: 'night owl',
					shopping: 'shopping enthusiast',
					photography: 'photography lover',
					nature: 'nature lover'
				}
				return `${timeGreeting}, ${interestGreetings[topInterest as keyof typeof interestGreetings]}!`
			}
			return `${timeGreeting}!`
		}

		const getPersonalizedRecommendations = () => {
			const recommendations = []
			
			// Based on travel style
			if (userProfile.travelStyle === 'adventure') {
				recommendations.push('Consider adding some extreme sports to your itinerary!')
			} else if (userProfile.travelStyle === 'luxury') {
				recommendations.push('How about some premium dining experiences?')
			} else if (userProfile.travelStyle === 'budget') {
				recommendations.push('I can help you find amazing free activities!')
			}
			
			// Based on group size
			if (userProfile.groupSize === 'family') {
				recommendations.push('Looking for family-friendly activities?')
			} else if (userProfile.groupSize === 'couple') {
				recommendations.push('Perfect for romantic getaways!')
			}
			
			// Based on interests
			if (userProfile.interests.includes('food')) {
				recommendations.push('I know some incredible local food experiences!')
			}
			if (userProfile.interests.includes('culture')) {
				recommendations.push('Ready to explore some amazing cultural sites?')
			}
			
			return recommendations
		}

		const getPersonalizedTips = () => {
			const tips = []
			
			// Seasonal tips
			const currentMonth = new Date().getMonth() + 1
			const season = getCurrentSeason(currentMonth)
			
			if (season === 'summer') {
				tips.push('☀️ Perfect time for beach activities and outdoor adventures!')
			} else if (season === 'winter') {
				tips.push('❄️ Great season for winter sports and cozy indoor experiences!')
			} else if (season === 'spring') {
				tips.push('🌸 Beautiful season for nature walks and outdoor festivals!')
			} else if (season === 'autumn') {
				tips.push('🍂 Perfect for fall foliage viewing and harvest festivals!')
			}
			
			// Time-based tips
			const currentHour = new Date().getHours()
			if (currentHour >= 6 && currentHour < 12) {
				tips.push('🌅 Great morning for sunrise activities and breakfast spots!')
			} else if (currentHour >= 18) {
				tips.push('🌃 Perfect evening for sunset viewing and nightlife!')
			}
			
			return tips
		}

		return {
			greeting: getPersonalizedGreeting(),
			recommendations: getPersonalizedRecommendations(),
			tips: getPersonalizedTips()
		}
	}, [userProfile])

	// Performance Optimization: Response caching
	const [responseCache, setResponseCache] = useState<Map<string, string>>(new Map())
	
	// Performance Optimization: Debounced input for better performance
	const [debouncedInput, setDebouncedInput] = useState('')
	
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedInput(input)
		}, 300)
		return () => clearTimeout(timer)
	}, [input])

	// Performance Optimization: Memoized expensive calculations
	const memoizedSuggestions = useMemo(() => smartSuggestions, [userProfile, conversationContext])
	const memoizedPersonalization = useMemo(() => personalizationEngine, [userProfile])

	// Performance Optimization: Virtual scrolling for large message lists
	const [visibleMessages, setVisibleMessages] = useState<Message[]>([])
	const [messageStartIndex, setMessageStartIndex] = useState(0)
	const MESSAGES_PER_PAGE = 20

	useEffect(() => {
		const start = Math.max(0, filteredMessages.length - MESSAGES_PER_PAGE)
		setMessageStartIndex(start)
		setVisibleMessages(filteredMessages.slice(start))
	}, [filteredMessages])

	// Performance Optimization: Intersection Observer for lazy loading
	const [isNearBottom, setIsNearBottom] = useState(true)
	
	useEffect(() => {
		const observer = new IntersectionObserver(
			([entry]) => {
				setIsNearBottom(entry.isIntersecting)
			},
			{ threshold: 0.1 }
		)
		
		if (bottomRef.current) {
			observer.observe(bottomRef.current)
		}
		
		return () => observer.disconnect()
	}, [])

	// AI Intelligence: Learning from user interactions
	const learnFromInteraction = (message: Message, userReaction: 'like' | 'dislike' | 'favorite') => {
		if (message.role === 'assistant') {
			setUserProfile(prev => {
				const updated = { ...prev }
				
				// Learn from positive reactions
				if (userReaction === 'like' || userReaction === 'favorite') {
					// Extract interests from liked content
					const content = message.content.toLowerCase()
					const newInterests = []
					
					if (content.includes('restaurant') || content.includes('food') || content.includes('dining')) {
						newInterests.push('food')
					}
					if (content.includes('adventure') || content.includes('hiking') || content.includes('extreme')) {
						newInterests.push('adventure')
					}
					if (content.includes('museum') || content.includes('culture') || content.includes('history')) {
						newInterests.push('culture')
					}
					if (content.includes('spa') || content.includes('relaxation') || content.includes('wellness')) {
						newInterests.push('relaxation')
					}
					if (content.includes('nightlife') || content.includes('bar') || content.includes('club')) {
						newInterests.push('nightlife')
					}
					if (content.includes('shopping') || content.includes('market') || content.includes('boutique')) {
						newInterests.push('shopping')
					}
					if (content.includes('photo') || content.includes('instagram') || content.includes('scenic')) {
						newInterests.push('photography')
					}
					if (content.includes('nature') || content.includes('park') || content.includes('garden')) {
						newInterests.push('nature')
					}
					
					// Add new interests
					updated.interests = [...new Set([...prev.interests, ...newInterests])]
				}
				
				updated.lastUpdated = new Date()
				return updated
			})
		}
	}

	function clearConversation() {
		setMessages([])
		localStorage.removeItem('travel-chat-messages')
	}

	function startNewChat() {
		if (messages.length > 0) {
			setShowNewChatConfirm(true)
		} else {
			// No messages, start fresh immediately
			setMessages([])
			setInput('')
			setSearchTerm('')
			setFilterType('all')
			setShowFavorites(false)
			setSelectedTemplate(null)
			setShowTemplatePreview(false)
			localStorage.removeItem('travel-chat-messages')
		}
	}

	function confirmNewChat() {
		setMessages([])
		setInput('')
		setSearchTerm('')
		setFilterType('all')
		setShowFavorites(false)
		setSelectedTemplate(null)
		setShowTemplatePreview(false)
		localStorage.removeItem('travel-chat-messages')
		setShowNewChatConfirm(false)
	}

	function handleSearchChange(term: string) {
		setSearchTerm(term)
	}

	function handleFilterChange(type: FilterType) {
		setFilterType(type)
	}

	function clearSearch() {
		setSearchTerm('')
		setFilterType('all')
	}

	function handleLike(messageId: string) {
		setMessages(prev => prev.map(msg => {
			if (msg.id === messageId) {
				const wasLiked = msg.isLiked
				const newMsg = { 
					...msg, 
					isLiked: !msg.isLiked,
					reactionCount: msg.isLiked 
						? Math.max(0, (msg.reactionCount || 0) - 1)
						: (msg.reactionCount || 0) + 1
				}
				
				// AI Intelligence: Learn from user interaction
				if (!wasLiked && newMsg.isLiked) {
					learnFromInteraction(newMsg, 'like')
				}
				
				return newMsg
			}
			return msg
		}))
	}

	function handleFavorite(messageId: string) {
		setMessages(prev => prev.map(msg => {
			if (msg.id === messageId) {
				const wasFavorited = msg.isFavorited
				const newMsg = { ...msg, isFavorited: !msg.isFavorited }
				
				// AI Intelligence: Learn from user interaction
				if (!wasFavorited && newMsg.isFavorited) {
					learnFromInteraction(newMsg, 'favorite')
				}
				
				return newMsg
			}
			return msg
		}))
	}

	function handleRemoveFavorite(messageId: string) {
		setMessages(prev => prev.map(msg => 
			msg.id === messageId 
				? { ...msg, isFavorited: false }
				: msg
		))
	}

	function handleScrollToMessage(messageId: string) {
		const element = document.getElementById(`message-${messageId}`)
		if (element) {
			element.scrollIntoView({ behavior: 'smooth', block: 'center' })
			// Highlight the message briefly
			element.classList.add('ring-2', 'ring-yellow-400', 'ring-opacity-50')
			setTimeout(() => {
				element.classList.remove('ring-2', 'ring-yellow-400', 'ring-opacity-50')
			}, 2000)
		}
		setShowFavorites(false)
	}

	function handleTemplateSelect(template: ItineraryTemplate) {
		setSelectedTemplate(template)
		setShowTemplatePreview(true)
	}

	function handleApplyTemplate(template: ItineraryTemplate, customizations: {
		selectedSuggestions: string[]
		customMessage: string
	}) {
		// Create a comprehensive message from the template
		let templateMessage = `I'd like to plan a ${template.duration.toLowerCase()} trip to ${template.destination}.\n\n`
		
		if (customizations.customMessage) {
			templateMessage += `Additional requirements: ${customizations.customMessage}\n\n`
		}

		templateMessage += `I'm interested in these activities:\n`
		customizations.selectedSuggestions.forEach((suggestion, index) => {
			templateMessage += `${index + 1}. ${suggestion}\n`
		})

		templateMessage += `\nPlease create a detailed itinerary for this ${template.category.replace('-', ' ')} trip.`
		
		// Set the input with the template message
		setInput(templateMessage)
		
		// Close template panels
		setShowTemplatePreview(false)
		setShowTemplates(false)
		setSelectedTemplate(null)
		
		// Focus on the input
		setTimeout(() => {
			const inputElement = document.querySelector('textarea[placeholder*="Tell me about your dream trip"]') as HTMLTextAreaElement
			if (inputElement) {
				inputElement.focus()
			}
		}, 100)
	}

	function exportConversation() {
		const conversationData = {
			messages: messages,
			budget: budget,
			exportDate: new Date().toISOString(),
			messageCount: messages.length,
			version: '1.0'
		}
		
		const dataStr = JSON.stringify(conversationData, null, 2)
		const dataBlob = new Blob([dataStr], { type: 'application/json' })
		const url = URL.createObjectURL(dataBlob)
		
		const link = document.createElement('a')
		link.href = url
		link.download = `travel-conversation-${new Date().toISOString().split('T')[0]}.json`
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)
		URL.revokeObjectURL(url)
	}

	function importConversation() {
		const input = document.createElement('input')
		input.type = 'file'
		input.accept = '.json'
		input.onchange = (e) => {
			const file = (e.target as HTMLInputElement).files?.[0]
			if (file) {
				const reader = new FileReader()
				reader.onload = (e) => {
					try {
						const data = JSON.parse(e.target?.result as string)
						if (data.messages && Array.isArray(data.messages)) {
							// Convert timestamp strings back to Date objects
							const messagesWithDates = data.messages.map((msg: any) => ({
								...msg,
								timestamp: new Date(msg.timestamp)
							}))
							setMessages(messagesWithDates)
							if (data.budget) {
								setBudget(data.budget)
							}
							alert('Conversation imported successfully!')
						} else {
							alert('Invalid conversation file format.')
						}
					} catch (error) {
						alert('Error importing conversation file.')
					}
				}
				reader.readAsText(file)
			}
		}
		input.click()
	}

	return (
		<>
			<Head>
				<title>WanderWise by Aean - Your Intelligent Travel Companion</title>
				<meta name="description" content="WanderWise is your intelligent travel companion created by Aean Gabrielle Tayawa. Get personalized itineraries, weather insights, and smart travel recommendations." />
				<meta name="keywords" content="WanderWise, travel, AI, itinerary, planning, Aean Tayawa, travel companion, smart travel" />
				<meta name="author" content="Aean Gabrielle Tayawa" />
				<meta property="og:title" content="WanderWise by Aean - Your Intelligent Travel Companion" />
				<meta property="og:description" content="WanderWise is your intelligent travel companion created by Aean Gabrielle Tayawa. Get personalized itineraries, weather insights, and smart travel recommendations." />
				<meta property="og:type" content="website" />
				<meta name="twitter:card" content="summary_large_image" />
				<meta name="twitter:title" content="WanderWise by Aean" />
				<meta name="twitter:description" content="Your Intelligent Travel Companion" />
			</Head>
			<div className="h-screen flex flex-col bg-white dark:bg-gray-900 transition-colors duration-300 overflow-hidden">
			{/* Minimal Header - Collapsed when chatting */}
			<header className={`border-b border-gray-200 dark:border-gray-700 transition-all duration-300 ${messages.length > 0 ? 'py-2' : 'py-6'}`}>
				<div className="max-w-6xl mx-auto px-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
							<h1 className={`${messages.length > 0 ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'} font-bold text-gray-900 dark:text-white transition-all duration-300 truncate`}>🧭 WanderWise by Aean</h1>
							{messages.length > 0 && (
								<div className="flex items-center gap-1 sm:gap-2 flex-wrap">
									<div className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 text-xs rounded-full border border-green-200 dark:border-green-700 whitespace-nowrap">
										🟢 {messages.length}
								</div>
									{userProfile.interests.length > 0 && (
										<>
											<div className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-400 text-xs rounded-full border border-blue-200 dark:border-blue-700 whitespace-nowrap hidden sm:block">
												🧠 {userProfile.travelStyle}
											</div>
											<div className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-800 dark:text-purple-400 text-xs rounded-full border border-purple-200 dark:border-purple-700 whitespace-nowrap hidden sm:block">
												⭐ {userProfile.interests.length}
											</div>
										</>
									)}
									
									{/* Mobile-First Design: Offline status indicator */}
									{!isOnline && (
										<div className="px-2 py-1 bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-400 text-xs rounded-full border border-orange-200 dark:border-orange-700 whitespace-nowrap">
											📡 Offline
										</div>
									)}
								</div>
							)}
						</div>
						<div className="flex items-center gap-1 sm:gap-2 flex-wrap">
							{/* New Chat Button - Always visible */}
							<button
								onClick={startNewChat}
								className={`px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all duration-300 ${
									messages.length > 0
										? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transform hover:scale-105'
										: 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
								} ${isMobile ? 'min-h-[44px] min-w-[44px] active:scale-95' : ''}`}
								title="Start a new conversation (Ctrl+K)"
							>
								<span className="hidden sm:inline">💬 New Chat</span>
								<span className="sm:hidden">💬</span>
							</button>

							{messages.length === 0 && (
								<>
									{/* Social Links - only show when not chatting */}
									<div className="hidden lg:flex items-center gap-1 sm:gap-2 mr-2">
										<a
											href="https://github.com/tayawaaean"
											target="_blank"
											rel="noopener noreferrer"
											className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-300"
											title="Visit Aean's GitHub"
										>
											<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
												<path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
											</svg>
										</a>
										<a
											href="https://www.linkedin.com/in/aean-gabrielle-tayawa-710b8b201/"
											target="_blank"
											rel="noopener noreferrer"
											className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-300"
											title="Connect with Aean on LinkedIn"
										>
											<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
												<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
											</svg>
										</a>
										<a
											href="mailto:tayawaaean@gmail.com"
											className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-300"
											title="Email Aean"
										>
											<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
												<path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.904.732-1.636 1.636-1.636h3.819L12 8.73l6.545-4.909h3.819c.904 0 1.636.732 1.636 1.636z"/>
											</svg>
										</a>
									</div>
									<button
										onClick={() => setShowTemplates(true)}
										className={`px-2 sm:px-3 py-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${isMobile ? 'min-h-[44px] min-w-[44px]' : ''}`}
										title="Templates (Ctrl+/)"
									>
										<span className="hidden sm:inline">📋 Templates</span>
										<span className="sm:hidden">📋</span>
									</button>
								</>
							)}
							{messages.length > 0 && (
								<>
									{/* Action buttons when chatting */}
									<div className="flex items-center gap-1 flex-wrap">
										<button
											onClick={() => setShowFavorites(true)}
											className="px-2 py-1 text-xs text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-300"
											title="View favorites"
										>
											⭐
										</button>
										<button
											onClick={importConversation}
											className="px-2 py-1 text-xs text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-300"
											title="Import conversation"
										>
											📁
										</button>
										<button
											onClick={exportConversation}
											className="px-2 py-1 text-xs text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-300"
											title="Export conversation"
										>
											💾
										</button>
										<button
											onClick={clearConversation}
											className="px-2 py-1 text-xs text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-300"
											title="Clear conversation"
										>
											🗑️
										</button>
										<button
											onClick={() => setShowTemplates(true)}
											className="px-2 py-1 text-xs text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-300"
											title="Templates"
										>
											📋
										</button>
									</div>
								</>
							)}
							<button
								onClick={toggleTheme}
								className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
								title={`Switch to ${isClient ? (theme === 'light' ? 'dark' : 'light') : 'dark'} mode`}
							>
								{isClient ? (theme === 'light' ? '🌙' : '☀️') : '🌙'}
							</button>
							{messages.length === 0 && (
								<button
									onClick={() => setShowBudgetInput(!showBudgetInput)}
									className="px-2 sm:px-4 py-2 text-xs sm:text-sm bg-gray-900 dark:bg-gray-700 text-white dark:text-gray-100 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors duration-300"
								>
									{formatBudget()}
								</button>
							)}
							
							{/* Mobile-First Design: Notification permission request */}
							{notificationPermission === 'default' && (
								<button
									onClick={requestNotificationPermission}
									className="px-2 sm:px-4 py-2 text-xs sm:text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors duration-300"
									title="Enable notifications for travel updates"
								>
									🔔 Enable Notifications
								</button>
							)}
						</div>
					</div>
					
					{/* Budget Input */}
					{showBudgetInput && (
						<div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg transition-colors duration-300">
							<div className="flex gap-3">
								<input
									type="number"
									value={budget.amount || ''}
									onChange={(e) => setBudget(prev => ({ ...prev, amount: Number(e.target.value) || 0 }))}
									placeholder="Budget amount"
									className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-400 transition-colors duration-300"
								/>
								<select
									value={budget.currency}
									onChange={(e) => setBudget(prev => ({ ...prev, currency: e.target.value }))}
									className="px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-400 transition-colors duration-300"
								>
									{CURRENCIES.map(currency => (
										<option key={currency.code} value={currency.code}>
											{currency.symbol} {currency.code}
										</option>
									))}
								</select>
								<button
									onClick={() => setShowBudgetInput(false)}
									className="px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white dark:text-gray-100 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors duration-300"
								>
									Done
								</button>
							</div>
						</div>
					)}
				</div>
			</header>

			<main className="flex-1 flex flex-col min-h-0 overflow-hidden">
				{/* Search and Filter - Hidden when chatting for cleaner look */}
				{messages.length > 10 && (
					<div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 max-w-6xl mx-auto">
						<SearchFilter
							searchTerm={searchTerm}
							onSearchChange={handleSearchChange}
							filterType={filterType}
							onFilterChange={handleFilterChange}
							onClearSearch={clearSearch}
							resultCount={filteredMessages.length}
							totalCount={messages.length}
						/>
					</div>
				)}


				{/* Chat Container - ChatGPT style */}
				<div
					ref={chatContainerRef}
					className="flex-1 overflow-y-auto relative"
				>
					{messages.length === 0 ? (
						<div className="flex h-full flex-col items-center justify-start px-4 py-4 sm:py-8 text-center overflow-y-auto">
							<div className="mb-6 sm:mb-8">
								<div className={`text-4xl sm:text-6xl mb-3 sm:mb-4 ${isMobile ? 'animate-bounce' : 'animate-pulse'}`}>🌍</div>
								<h3 className="mb-3 sm:mb-4 text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white px-2">
									{userProfile.interests.length > 0 ? personalizationEngine.greeting : "Ready to explore the world?"}
								</h3>
								<p className="mb-4 sm:mb-6 text-gray-600 dark:text-gray-400 max-w-lg text-base sm:text-lg leading-relaxed px-2">
									Hi! I'm <span className="font-semibold text-blue-600 dark:text-blue-400">WanderWise</span>, your intelligent travel companion created by Aean. 
									{userProfile.interests.length > 0 
										? `I know you love ${userProfile.interests.slice(0, 2).join(' and ')}! Tell me your destination and I'll create the perfect ${userProfile.travelStyle} itinerary for you!`
										: "Tell me your destination, number of days, and interests to create your perfect itinerary!"
									}
								</p>
								
								{/* AI Intelligence: Personalized recommendations */}
								{personalizationEngine.recommendations.length > 0 && (
									<div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
										<h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2">💡 Personalized for you:</h4>
										<ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
											{personalizationEngine.recommendations.map((rec, index) => (
												<li key={index}>• {rec}</li>
											))}
										</ul>
							</div>
								)}
								
								{/* AI Intelligence: Personalized tips */}
								{personalizationEngine.tips.length > 0 && (
									<div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
										<h4 className="text-sm font-semibold text-green-800 dark:text-green-200 mb-2">🌟 Current tips:</h4>
										<ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
											{personalizationEngine.tips.map((tip, index) => (
												<li key={index}>• {tip}</li>
											))}
										</ul>
									</div>
								)}
							</div>
							
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 max-w-4xl w-full mb-6 sm:mb-8">
								<div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl border border-blue-200 dark:border-blue-700">
									<div className="text-2xl mb-2">🗺️</div>
									<h4 className="font-semibold text-gray-900 dark:text-white mb-1">Smart Planning</h4>
									<p className="text-sm text-gray-600 dark:text-gray-400">AI-powered itinerary generation</p>
								</div>
								<div className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl border border-green-200 dark:border-green-700">
									<div className="text-2xl mb-2">🌤️</div>
									<h4 className="font-semibold text-gray-900 dark:text-white mb-1">Weather Insights</h4>
									<p className="text-sm text-gray-600 dark:text-gray-400">Real-time weather data</p>
								</div>
								<div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl border border-purple-200 dark:border-purple-700">
									<div className="text-2xl mb-2">💡</div>
									<h4 className="font-semibold text-gray-900 dark:text-white mb-1">Personalized</h4>
									<p className="text-sm text-gray-600 dark:text-gray-400">Tailored to your preferences</p>
								</div>
							</div>

							{budget.amount > 0 && (
								<div className="px-6 py-3 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-200 rounded-xl border border-green-200 dark:border-green-700 shadow-sm">
									💰 Budget: {formatBudget()} will be considered
								</div>
							)}

							{/* Enhanced Interface: Progress Tracking */}
							{tripPlanningProgress.destinations > 0 && (
								<div className="mt-6 max-w-4xl w-full">
									<h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 text-center">
										📊 Trip Planning Progress
									</h4>
									<div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
										<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
											<div className="text-center">
												<div className="text-2xl mb-1">📍</div>
												<div className="text-xs text-gray-600 dark:text-gray-400">Destinations</div>
												<div className="text-sm font-semibold">{tripPlanningProgress.destinations}</div>
											</div>
											<div className="text-center">
												<div className="text-2xl mb-1">🎯</div>
												<div className="text-xs text-gray-600 dark:text-gray-400">Activities</div>
												<div className="text-sm font-semibold">{tripPlanningProgress.activities}</div>
											</div>
											<div className="text-center">
												<div className="text-2xl mb-1">🏨</div>
												<div className="text-xs text-gray-600 dark:text-gray-400">Hotels</div>
												<div className="text-sm font-semibold">{tripPlanningProgress.accommodations}</div>
											</div>
											<div className="text-center">
												<div className="text-2xl mb-1">🚗</div>
												<div className="text-xs text-gray-600 dark:text-gray-400">Transport</div>
												<div className="text-sm font-semibold">{tripPlanningProgress.transportation}</div>
											</div>
										</div>
										<div className="mt-3">
											<div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
												<div 
													className="bg-blue-600 h-2 rounded-full transition-all duration-500"
													style={{ 
														width: `${Math.min(100, (tripPlanningProgress.destinations + tripPlanningProgress.activities + tripPlanningProgress.accommodations + tripPlanningProgress.transportation) * 10)}%` 
													}}
												></div>
											</div>
										</div>
									</div>
								</div>
							)}

							{/* AI Intelligence: Smart Contextual Suggestions */}
							{memoizedSuggestions.length > 0 && (
								<div className="mt-6 max-w-4xl w-full">
									<h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 text-center">
										💡 Smart suggestions based on your preferences:
									</h4>
									<div 
										className="flex flex-wrap gap-2 justify-center"
										onTouchStart={handleTouchStart}
										onTouchMove={handleTouchMove}
										onTouchEnd={handleTouchEnd}
									>
										{memoizedSuggestions.map((suggestion, index) => (
											<button
												key={index}
												onClick={() => insertSmartSuggestion(suggestion)}
												className={`px-3 py-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-900 dark:hover:bg-gray-700 hover:text-white dark:hover:text-gray-100 hover:border-gray-900 dark:hover:border-gray-500 transition-colors duration-300 ${
													isMobile ? 'min-h-[44px] min-w-[44px] active:scale-95 active:bg-gray-800 active:text-white' : ''
												}`}
											>
												{suggestion}
											</button>
										))}
									</div>
								</div>
							)}
						</div>
					) : (
						<div className="px-4 py-6 max-w-6xl mx-auto">
							{filteredMessages.length === 0 && (searchTerm || filterType !== 'all') ? (
								<div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center">
									<div className="text-gray-400 text-4xl mb-2">🔍</div>
									<h3 className="text-lg font-medium text-gray-900 mb-2">No messages found</h3>
									<p className="text-gray-600 mb-4">
										{searchTerm 
											? `No messages match "${searchTerm}"` 
											: `No ${filterType} messages found`
										}
									</p>
									<button
										onClick={clearSearch}
										className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
									>
										Clear search
									</button>
								</div>
							) : (
								<div className="space-y-4">
									{filteredMessages.map((m, index) => {
										const { destinations, activities } = extractDestinationsAndActivities(m.content)
										return (
											<div
												key={m.id}
												id={`message-${m.id}`}
												className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} mb-6 animate-in slide-in-from-bottom-4 duration-500`}
											>
												<div className={`max-w-[70%] px-4 py-3 rounded-2xl transition-all duration-300 hover:shadow-md ${m.role === 'user'
													? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white ml-12 shadow-lg'
													: 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 mr-12 border border-gray-200 dark:border-gray-700'
												}`}>
													<div 
														className="whitespace-pre-wrap text-sm"
														dangerouslySetInnerHTML={{
															__html: highlightSearchTerm(m.content, searchTerm)
														}}
													/>
													
													{/* Show extracted destinations and activities */}
													{(destinations.length > 0 || activities.length > 0) && (
														<div className="mt-2 pt-2 border-t border-gray-300">
															{destinations.length > 0 && (
																<div className="flex flex-wrap gap-1 mb-1">
																	<span className="text-xs text-gray-500">📍</span>
																	{destinations.map((dest, idx) => (
																		<span key={idx} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
																			{dest}
																		</span>
																	))}
																</div>
															)}
															{activities.length > 0 && (
																<div className="flex flex-wrap gap-1">
																	<span className="text-xs text-gray-500">🎯</span>
																	{activities.map((activity, idx) => (
																		<span key={idx} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
																			{activity}
																		</span>
																	))}
																</div>
															)}
														</div>
													)}
													
													{/* Weather Widget for Assistant Messages */}
													{m.role === 'assistant' && !m.weather && (
														<div className="mt-3">
															<WeatherWidget
																destination={m.content}
																compact={true}
																apiKey={process.env.WEATHER_API_KEY}
																onWeatherLoaded={(weather, seasonal) => {
																	// Update message with weather data
																	setMessages(prev => prev.map(msg =>
																		msg.id === m.id
																			? {
																				...msg,
																				weather: {
																					destination: extractDestinationsFromText(m.content)[0]?.name || 'Unknown',
																					weather,
																					seasonal
																				}
																			}
																			: msg
																	))
																}}
															/>
														</div>
													)}

													{/* Show Weather Info if Available */}
													{m.weather && (
														<div className="mt-3">
															<WeatherWidget
																destination={m.weather.destination}
																compact={true}
																apiKey={process.env.WEATHER_API_KEY}
															/>
														</div>
													)}

													{/* Message Actions */}
													<div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-200 dark:border-gray-600">
														<div className="flex items-center gap-2">
															<ReactionButtons
																messageId={m.id}
																isLiked={m.isLiked || false}
																isFavorited={m.isFavorited || false}
																reactionCount={m.reactionCount || 0}
																onLike={handleLike}
																onFavorite={handleFavorite}
																role={m.role}
															/>
														</div>
														<div className="flex items-center gap-2">
															<button
																onClick={() => {
																	navigator.clipboard.writeText(m.content)
																	// You could add a toast notification here
																}}
																className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200"
																title="Copy message"
															>
																<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
																	<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
																</svg>
															</button>
															<span className="text-xs text-gray-400 dark:text-gray-500">
																{m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
															</span>
														</div>
													</div>
													
												</div>
											</div>
										)
									})}
									{loading && (
										<div className="flex justify-start mb-6">
											<div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-sm text-gray-600 dark:text-gray-300 flex items-center gap-3 transition-colors duration-300 mr-12">
												<div className="flex space-x-1">
													<div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
													<div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
													<div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
												</div>
												<span>WanderWise is thinking...</span>
											</div>
										</div>
									)}
									
									{/* Performance Optimization: Streaming Response Display */}
									{isStreaming && streamingResponse && (
										<div className="flex justify-start mb-6">
											<div className="px-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-sm text-gray-600 dark:text-gray-300 flex items-center gap-3 transition-colors duration-300 mr-12">
												<div className="flex space-x-1">
													<div className="w-2 h-2 bg-blue-400 dark:bg-blue-500 rounded-full animate-pulse"></div>
													<div className="w-2 h-2 bg-blue-400 dark:bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '200ms' }}></div>
													<div className="w-2 h-2 bg-blue-400 dark:bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '400ms' }}></div>
												</div>
												<span>WanderWise is typing...</span>
											</div>
										</div>
									)}
									<div ref={bottomRef} />
								</div>
							)}
						</div>
					)}
				</div>

				{/* Scroll to Bottom Button */}
				{showScrollButton && (
					<button
						onClick={() => {
							scrollToBottom()
							setShowScrollButton(false)
							setIsAtBottom(true)
						}}
						className="absolute bottom-20 right-6 bg-gray-900 dark:bg-gray-700 text-white dark:text-gray-100 p-3 rounded-full shadow-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-all duration-300 animate-bounce"
						title="Scroll to latest message"
					>
						<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
						</svg>
					</button>
				)}

				{/* Sticky Input Form - Mobile-First Design */}
				<div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
					<div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 sm:py-3">
						<form onSubmit={sendMessage}>
							<div className="flex gap-2 sm:gap-3 items-end">
								<div className="flex-1 relative">
									<textarea
										className={`w-full px-3 sm:px-4 py-3 pr-10 sm:pr-12 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-300 placeholder-gray-500 dark:placeholder-gray-400 ${
											isMobile ? 'text-base min-h-[48px]' : 'text-sm'
										}`}
										rows={1}
										value={input}
										onChange={(e) => {
											setInput(e.target.value)
											// Auto-resize textarea
											e.target.style.height = 'auto'
											e.target.style.height = e.target.scrollHeight + 'px'
										}}
										placeholder={isMobile ? "Tell me about your dream trip..." : "Tell me about your dream trip... (e.g., Tokyo for 3 days, love food and anime)"}
										onKeyDown={e => {
											if (e.key === 'Enter' && !e.shiftKey) {
												e.preventDefault()
												sendMessage()
											}
											// Ctrl/Cmd + Enter to send
											if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
												e.preventDefault()
												sendMessage()
											}
										}}
									/>
									{messages.length === 0 && (
										<div className="absolute bottom-3 right-3 text-xs text-gray-400 flex items-center gap-1">
											<span>Press Enter to send</span>
											<kbd className="px-1 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">↵</kbd>
										</div>
									)}
									{messages.length > 0 && (
										<div className="absolute bottom-3 right-3 text-xs text-gray-400 flex items-center gap-1">
											<kbd className="px-1 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">Ctrl</kbd>
											<span>+</span>
											<kbd className="px-1 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">↵</kbd>
										</div>
									)}
								</div>
								<button
									type="submit"
									disabled={!canSend}
									className={`px-3 sm:px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white rounded-xl transition-all duration-300 flex items-center justify-center hover:shadow-lg transform hover:scale-105 disabled:transform-none disabled:scale-100 ${
										isMobile ? 'min-h-[48px] min-w-[48px] active:scale-95 active:bg-blue-800' : ''
									}`}
								>
									{loading ? (
										<div className="flex space-x-1">
											<div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
											<div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
											<div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
										</div>
									) : (
										<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
										</svg>
									)}
								</button>
							</div>
						</form>
					</div>
				</div>
			</main>

			{/* Compact Footer - Hidden when chatting - Mobile Optimized */}
			{messages.length === 0 && (
				<footer className="border-t border-gray-200 dark:border-gray-700 mt-4 sm:mt-8 transition-colors duration-300">
				<div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 sm:py-3 text-center text-xs text-gray-500 dark:text-gray-400">
					<div className="flex flex-col sm:flex-row items-center justify-between gap-2">
						<div className="flex items-center gap-1">
							<strong className="text-gray-700 dark:text-gray-300">WanderWise by Aean</strong>
							<span className="hidden sm:inline">- Your Intelligent Travel Companion</span>
					</div>
					
						{/* Compact Social Links - Mobile Optimized */}
						<div className="flex items-center gap-2 sm:gap-3">
						<a
							href="https://github.com/tayawaaean"
							target="_blank"
							rel="noopener noreferrer"
								className={`text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-300 ${isMobile ? 'p-2' : 'p-1.5'}`}
								title="GitHub"
						>
								<svg className={`${isMobile ? 'w-4 h-4' : 'w-3.5 h-3.5'}`} fill="currentColor" viewBox="0 0 24 24">
								<path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
							</svg>
						</a>
						<a
							href="https://www.linkedin.com/in/aean-gabrielle-tayawa-710b8b201/"
							target="_blank"
							rel="noopener noreferrer"
								className={`text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-300 ${isMobile ? 'p-2' : 'p-1.5'}`}
								title="LinkedIn"
						>
								<svg className={`${isMobile ? 'w-4 h-4' : 'w-3.5 h-3.5'}`} fill="currentColor" viewBox="0 0 24 24">
								<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
							</svg>
						</a>
						<a
							href="mailto:tayawaaean@gmail.com"
								className={`text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors duration-300 ${isMobile ? 'p-2' : 'p-1.5'}`}
								title="Email"
						>
								<svg className={`${isMobile ? 'w-4 h-4' : 'w-3.5 h-3.5'}`} fill="currentColor" viewBox="0 0 24 24">
								<path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.904.732-1.636 1.636-1.636h3.819L12 8.73l6.545-4.909h3.819c.904 0 1.636.732 1.636 1.636z"/>
							</svg>
						</a>
						</div>
					</div>
					
					<div className="mt-1 sm:mt-2 text-xs text-gray-400 dark:text-gray-500 px-2">
						Created by <strong>Aean Gabrielle Tayawa</strong> • Powered by Next.js + Tailwind CSS + AI
					</div>
				</div>
			</footer>
			)}
			</div>

			{/* Favorites Panel */}
			<FavoritesPanel
				favorites={favorites}
				onRemoveFavorite={handleRemoveFavorite}
				onScrollToMessage={handleScrollToMessage}
				isOpen={showFavorites}
				onClose={() => setShowFavorites(false)}
			/>

			{/* Template Selector */}
			<TemplateSelector
				onSelectTemplate={handleTemplateSelect}
				onClose={() => setShowTemplates(false)}
				isOpen={showTemplates}
				currentBudget={budget.amount > 0 ? budget : undefined}
			/>

			{/* Template Preview */}
			{selectedTemplate && (
				<TemplatePreview
					template={selectedTemplate}
					onApplyTemplate={handleApplyTemplate}
					onClose={() => {
						setShowTemplatePreview(false)
						setSelectedTemplate(null)
					}}
					isOpen={showTemplatePreview}
				/>
			)}

			{/* New Chat Confirmation Dialog */}
			{showNewChatConfirm && (
				<div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
					<div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 transition-colors duration-300">
						<div className="text-center">
							<div className="text-4xl mb-4">💬</div>
							<h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
								Start a New Conversation?
							</h3>
							<p className="text-gray-600 dark:text-gray-400 mb-6">
								This will clear your current conversation. Make sure to export it first if you want to save it.
							</p>
							<div className="flex gap-3 justify-center">
								<button
									onClick={() => setShowNewChatConfirm(false)}
									className="px-4 py-2 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
								>
									Cancel
								</button>
								<button
									onClick={confirmNewChat}
									className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors duration-300"
								>
									Start New Chat
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</>
	)
}

