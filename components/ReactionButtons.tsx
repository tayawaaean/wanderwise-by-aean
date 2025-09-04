import { useState } from 'react'

export type ReactionButtonsProps = {
  messageId: string
  isLiked: boolean
  isFavorited: boolean
  reactionCount: number
  onLike: (messageId: string) => void
  onFavorite: (messageId: string) => void
  role: 'user' | 'assistant'
}

export default function ReactionButtons({
  messageId,
  isLiked,
  isFavorited,
  reactionCount,
  onLike,
  onFavorite,
  role
}: ReactionButtonsProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  const handleLike = () => {
    setIsAnimating(true)
    onLike(messageId)
    setTimeout(() => setIsAnimating(false), 300)
  }

  const handleFavorite = () => {
    setIsAnimating(true)
    onFavorite(messageId)
    setTimeout(() => setIsAnimating(false), 300)
  }

  // Only show reaction buttons for assistant messages
  if (role !== 'assistant') return null

  return (
    <div className="flex items-center gap-2 mt-2">
      {/* Like Button */}
      <button
        onClick={handleLike}
        className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full transition-all duration-200 ${
          isLiked
            ? 'bg-red-100 text-red-600 border border-red-200'
            : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-red-50 hover:text-red-500 hover:border-red-200'
        } ${isAnimating ? 'scale-110' : 'scale-100'}`}
        title={isLiked ? 'Unlike this suggestion' : 'Like this suggestion'}
      >
        <span className={`transition-transform duration-200 ${isLiked ? 'scale-110' : 'scale-100'}`}>
          {isLiked ? '❤️' : '🤍'}
        </span>
        {reactionCount > 0 && (
          <span className="text-xs font-medium">{reactionCount}</span>
        )}
      </button>

      {/* Favorite Button */}
      <button
        onClick={handleFavorite}
        className={`flex items-center gap-1 px-2 py-1 text-xs rounded-full transition-all duration-200 ${
          isFavorited
            ? 'bg-yellow-100 text-yellow-600 border border-yellow-200'
            : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-yellow-50 hover:text-yellow-500 hover:border-yellow-200'
        } ${isAnimating ? 'scale-110' : 'scale-100'}`}
        title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
      >
        <span className={`transition-transform duration-200 ${isFavorited ? 'scale-110' : 'scale-100'}`}>
          {isFavorited ? '⭐' : '☆'}
        </span>
      </button>
    </div>
  )
}
