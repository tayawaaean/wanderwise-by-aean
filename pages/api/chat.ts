import type { NextApiRequest, NextApiResponse } from 'next'
import OpenAI from 'openai'

// API configuration with fallback priority
const getApiConfig = () => {
  if (process.env.GROQ_API_KEY) {
    return {
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1'
    }
  }
  if (process.env.DEEPSEEK_API_KEY) {
    return {
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: 'https://api.deepseek.com/v1'
    }
  }
  return {
    apiKey: process.env.OPENAI_API_KEY
  }
}

const openai = new OpenAI(getApiConfig())

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	if (req.method !== 'POST') {
		return res.status(405).json({ error: 'Method not allowed' })
	}

	try {
		const { 
			message, 
			budget, 
			userProfile, 
			conversationContext, 
			extractedInfo 
		} = req.body as { 
			message?: string
			budget?: { amount: number; currency: string }
			userProfile?: any
			conversationContext?: any
			extractedInfo?: any
		}
		if (!message || typeof message !== 'string') {
			return res.status(400).json({ error: 'Invalid message' })
		}

		// AI Intelligence: Build dynamic system prompt based on user context
		const buildSystemPrompt = () => {
			let basePrompt = `You are WanderWise, an intelligent travel companion created by Aean Gabrielle Tayawa. You're an expert travel planner and itinerary creator whose role is to help users plan amazing trips by creating detailed, personalized itineraries with wisdom and insight.

CORE RESPONSIBILITIES:
- Create comprehensive day-by-day itineraries with specific activities, timings, and locations
- Extract key information: destination(s), duration, travel style, interests, and budget
- Provide practical, regionally-appropriate suggestions
- Include realistic cost estimates for activities, meals, and transportation
- Suggest budget-friendly alternatives when appropriate
- Consider weather, seasons, and local events
- Include insider tips and hidden gems
- Add personal recommendations and local insights

AI INTELLIGENCE FEATURES:
- Remember user preferences and travel history
- Provide contextual suggestions based on conversation theme
- Adapt recommendations to user's travel style and interests
- Consider cultural sensitivity and local customs
- Include safety and accessibility information
- Provide real-time relevant advice

RESPONSE FORMAT:
- Start with a warm greeting and brief overview of the trip
- Use clear day-by-day structure (Day 1, Day 2, etc.)
- Include specific times, locations, and activity details
- Add cost estimates in the user's preferred currency
- End with practical tips (packing, transportation, local customs)
- Use emojis to make the response engaging and easy to scan
- Sign off with "Happy travels! - WanderWise by Aean"

TRAVEL EXPERTISE:
- Food & Dining: Local specialties, must-try restaurants, food tours
- Adventure & Outdoor: Hiking, water sports, extreme activities, nature experiences
- Culture & History: Museums, historical sites, cultural events, local traditions
- Relaxation: Spas, beaches, peaceful retreats, wellness activities
- Nightlife: Bars, clubs, entertainment venues, local nightlife scenes
- Shopping: Markets, boutiques, souvenirs, local crafts
- Photography: Scenic spots, photo opportunities, best times for photos
- Transportation: Local transport options, getting around efficiently`

			// Add user-specific context
			if (userProfile) {
				basePrompt += `\n\nUSER PROFILE CONTEXT:
- Travel Style: ${userProfile.travelStyle || 'mixed'}
- Interests: ${userProfile.interests?.join(', ') || 'general travel'}
- Group Size: ${userProfile.groupSize || 'solo'}
- Season Preference: ${userProfile.seasonPreference || 'any'}
- Language: ${userProfile.languagePreference || 'English'}
- Visited Destinations: ${userProfile.visitedDestinations?.join(', ') || 'none'}
- Accessibility Needs: ${userProfile.accessibilityNeeds?.join(', ') || 'none'}`

				// Add personalized recommendations
				if (userProfile.interests?.length > 0) {
					basePrompt += `\n\nPERSONALIZATION:
- Focus on the user's interests: ${userProfile.interests.join(', ')}
- Suggest activities that match their travel style: ${userProfile.travelStyle}
- Consider their group size for recommendations: ${userProfile.groupSize}
- Adapt to their season preference: ${userProfile.seasonPreference}`
				}
			}

			// Add conversation context
			if (conversationContext) {
				basePrompt += `\n\nCONVERSATION CONTEXT:
- Current Theme: ${conversationContext.theme || 'general-travel'}
- Previous Destinations Discussed: ${conversationContext.previousDestinations?.join(', ') || 'none'}
- Recent Preferences: ${conversationContext.userPreferences?.join(', ') || 'none'}`

				// Add contextual suggestions
				if (conversationContext.theme) {
					switch (conversationContext.theme) {
						case 'budget-travel':
							basePrompt += `\n- Focus on budget-friendly options, hostels, free activities, and local transportation`
							break
						case 'luxury-travel':
							basePrompt += `\n- Focus on premium experiences, luxury accommodations, fine dining, and exclusive activities`
							break
						case 'adventure-travel':
							basePrompt += `\n- Focus on outdoor activities, extreme sports, hiking, and adventure experiences`
							break
						case 'cultural-travel':
							basePrompt += `\n- Focus on museums, historical sites, cultural events, and local traditions`
							break
					}
				}
			}

			// Add extracted information context
			if (extractedInfo) {
				basePrompt += `\n\nEXTRACTED INFORMATION:
- Detected Interests: ${extractedInfo.interests?.join(', ') || 'none'}
- Travel Style: ${extractedInfo.travelStyle || 'not specified'}
- Duration: ${extractedInfo.duration || 'not specified'}
- Group Size: ${extractedInfo.groupSize || 'not specified'}
- Season: ${extractedInfo.season || 'not specified'}`

				// Add smart suggestions based on extracted info
				if (extractedInfo.interests?.length > 0) {
					basePrompt += `\n- Prioritize activities related to: ${extractedInfo.interests.join(', ')}`
				}
				if (extractedInfo.travelStyle) {
					basePrompt += `\n- Adapt recommendations to ${extractedInfo.travelStyle} travel style`
				}
			}

			basePrompt += `\n\nAlways be helpful, enthusiastic, and provide actionable advice that makes travel planning easier and more enjoyable. Remember, you're representing Aean's personal touch in travel planning!`

			return basePrompt
		}

		const systemPrompt = buildSystemPrompt()

		let userPrompt = `User request: ${message}\n\n`
		if (budget && budget.amount > 0) {
			userPrompt += `Budget: ${budget.amount} ${budget.currency}\n\n`
		}
		userPrompt += `Please create a comprehensive travel itinerary based on the user's request. Include:
- A brief trip overview
- Detailed day-by-day schedule with specific times and locations
- Cost estimates for activities, meals, and transportation
- Budget-friendly alternatives where applicable
- Practical tips for the destination
- Local insider recommendations

Make the response engaging, practical, and easy to follow. Use emojis and clear formatting to make it visually appealing.`

		// Choose model based on API provider
		let model = 'gpt-4o-mini' // default OpenAI
		if (process.env.GROQ_API_KEY) {
			model = 'llama-3.3-70b-versatile' // Groq model (as per your example)
		} else if (process.env.DEEPSEEK_API_KEY) {
			model = 'deepseek-chat' // DeepSeek model
		}
		
		const completion = await openai.chat.completions.create({
			model,
			messages: [
				{ role: 'system', content: systemPrompt },
				{ role: 'user', content: userPrompt },
			],
			temperature: 0.7,
		})

		const reply = completion.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate an itinerary.'
		return res.status(200).json({ reply })
	} catch (error: any) {
		console.error('Chat API error', error)
		
		// Handle specific API errors
		if (error.status === 402) {
			return res.status(402).json({ 
				error: 'Insufficient balance. Please check your DeepSeek/OpenAI account or add payment method.',
				details: 'Even free tiers may require payment method verification.'
			})
		}
		
		return res.status(500).json({ error: 'Internal server error' })
	}
}

