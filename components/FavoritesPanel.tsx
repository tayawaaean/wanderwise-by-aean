import { useState } from 'react'

export type FavoriteMessage = {
  id: string
  content: string
  timestamp: Date
  isLiked: boolean
  reactionCount: number
}

export type FavoritesPanelProps = {
  favorites: FavoriteMessage[]
  onRemoveFavorite: (messageId: string) => void
  onScrollToMessage: (messageId: string) => void
  isOpen: boolean
  onClose: () => void
}

export default function FavoritesPanel({
  favorites,
  onRemoveFavorite,
  onScrollToMessage,
  isOpen,
  onClose
}: FavoritesPanelProps) {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredFavorites = favorites.filter(fav =>
    fav.content.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col transition-colors duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⭐</span>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Favorites</h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">({favorites.length})</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-300"
          >
            ✕
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search favorites..."
              className="w-full px-4 py-2 pl-10 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-400 transition-colors duration-300"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500">
              🔍
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-300"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Favorites List */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredFavorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="text-gray-400 dark:text-gray-500 text-4xl mb-2">
                {searchTerm ? '🔍' : '⭐'}
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {searchTerm ? 'No favorites found' : 'No favorites yet'}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {searchTerm 
                  ? `No favorites match "${searchTerm}"`
                  : 'Start favoriting travel suggestions to see them here!'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFavorites.map((favorite) => (
                <div
                  key={favorite.id}
                  className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-gray-900 dark:text-gray-100 line-clamp-3">
                        {favorite.content}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {favorite.timestamp.toLocaleDateString()} at{' '}
                          {favorite.timestamp.toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                        {favorite.isLiked && (
                          <span className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
                            ❤️ {favorite.reactionCount}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onScrollToMessage(favorite.id)}
                        className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors duration-300"
                        title="Go to message"
                      >
                        🔗
                      </button>
                      <button
                        onClick={() => onRemoveFavorite(favorite.id)}
                        className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors duration-300"
                        title="Remove from favorites"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
            <span>
              {filteredFavorites.length} of {favorites.length} favorites
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-900 dark:bg-gray-600 text-white dark:text-gray-100 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-500 transition-colors duration-300"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
