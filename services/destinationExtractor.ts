import { getDestinationCoordinates } from './weather'

export type ExtractedDestination = {
  name: string
  coordinates: { lat: number; lon: number; country: string }
  confidence: number
  context: string
}

// Enhanced destination patterns for better detection
const DESTINATION_PATTERNS = [
  // Direct city names
  /\b(tokyo|paris|new york|london|bangkok|singapore|dubai|rome|barcelona|amsterdam|berlin|prague|vienna|zurich|bali|phuket|seoul|hong kong|sydney|melbourne|cairo|marrakech|istanbul|athens|lisbon|porto|edinburgh|dublin|mumbai|delhi|jaipur|agra|kathmandu|pokhara|san jose|orlando|miami|los angeles|san francisco|chicago|boston|seattle|las vegas|maldives|santorini|mykonos|crete|rhodes)\b/gi,
  
  // Country names
  /\b(japan|france|usa|united states|uk|united kingdom|thailand|singapore|uae|united arab emirates|italy|spain|netherlands|germany|czech republic|austria|switzerland|indonesia|south korea|hong kong|australia|egypt|morocco|turkey|greece|portugal|scotland|ireland|india|nepal|costa rica|maldives)\b/gi,
  
  // Regional patterns
  /\b(europe|asia|southeast asia|east asia|middle east|north america|south america|africa|oceania)\b/gi,
  
  // Specific landmark patterns
  /\b(eiffel tower|taj mahal|colosseum|acropolis|machu picchu|angkor wat|petra|christ the redeemer|great wall|statue of liberty|big ben|sagrada familia|neuschwanstein|mount fuji|kilimanjaro|everest|matterhorn)\b/gi,
  
  // Travel-related patterns
  /\b(visit|travel to|go to|explore|discover|trip to|vacation in|holiday in|journey to)\s+([a-zA-Z\s]+)/gi,
  
  // "In [destination]" patterns
  /\bin\s+([a-zA-Z\s]+?)(?:\s|,|\.|$)/gi,
  
  // "Going to [destination]" patterns
  /\bgoing\s+to\s+([a-zA-Z\s]+?)(?:\s|,|\.|$)/gi
]

export function extractDestinationsFromText(text: string): ExtractedDestination[] {
  const destinations: ExtractedDestination[] = []
  const foundDestinations = new Set<string>()

  // Extract destinations using patterns
  for (const pattern of DESTINATION_PATTERNS) {
    const matches = text.matchAll(pattern)
    
    for (const match of matches) {
      let destinationName = ''
      
      if (match[1]) {
        // Pattern with capture group
        destinationName = match[1].trim()
      } else {
        // Direct pattern match
        destinationName = match[0].trim()
      }
      
      // Clean up the destination name
      destinationName = destinationName
        .replace(/^(visit|travel to|go to|explore|discover|trip to|vacation in|holiday in|journey to|in|going to)\s+/i, '')
        .replace(/[^\w\s-]/g, '')
        .trim()
      
      if (destinationName && !foundDestinations.has(destinationName.toLowerCase())) {
        foundDestinations.add(destinationName.toLowerCase())
        
        // Try to get coordinates
        const coords = getDestinationCoordinates(destinationName)
        if (coords) {
          destinations.push({
            name: destinationName,
            coordinates: coords,
            confidence: calculateConfidence(destinationName, text),
            context: extractContext(text, destinationName)
          })
        }
      }
    }
  }

  // Sort by confidence and return top results
  return destinations
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 3) // Return top 3 destinations
}

function calculateConfidence(destination: string, text: string): number {
  let confidence = 0.5 // Base confidence
  
  const destLower = destination.toLowerCase()
  const textLower = text.toLowerCase()
  
  // Increase confidence for exact matches
  if (textLower.includes(destLower)) {
    confidence += 0.3
  }
  
  // Increase confidence for travel-related context
  const travelKeywords = ['visit', 'travel', 'trip', 'vacation', 'holiday', 'journey', 'explore', 'discover', 'go to', 'going to']
  const hasTravelContext = travelKeywords.some(keyword => 
    textLower.includes(keyword) && textLower.indexOf(keyword) < textLower.indexOf(destLower) + 50
  )
  
  if (hasTravelContext) {
    confidence += 0.2
  }
  
  // Increase confidence for specific patterns
  if (textLower.includes(`in ${destLower}`) || textLower.includes(`to ${destLower}`)) {
    confidence += 0.2
  }
  
  // Decrease confidence for very common words
  const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']
  if (commonWords.includes(destLower)) {
    confidence -= 0.3
  }
  
  return Math.min(Math.max(confidence, 0), 1)
}

function extractContext(text: string, destination: string): string {
  const destIndex = text.toLowerCase().indexOf(destination.toLowerCase())
  if (destIndex === -1) return ''
  
  const start = Math.max(0, destIndex - 50)
  const end = Math.min(text.length, destIndex + destination.length + 50)
  
  return text.substring(start, end).trim()
}

export function getPrimaryDestination(destinations: ExtractedDestination[]): ExtractedDestination | null {
  if (destinations.length === 0) return null
  
  // Return the destination with highest confidence
  return destinations[0]
}

export function formatDestinationSummary(destination: ExtractedDestination): string {
  return `${destination.name}, ${destination.coordinates.country}`
}
