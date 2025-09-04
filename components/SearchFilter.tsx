import { useState } from 'react'

export type FilterType = 'all' | 'user' | 'assistant'
export type SearchFilterProps = {
  searchTerm: string
  onSearchChange: (term: string) => void
  filterType: FilterType
  onFilterChange: (type: FilterType) => void
  onClearSearch: () => void
  resultCount: number
  totalCount: number
}

export default function SearchFilter({
  searchTerm,
  onSearchChange,
  filterType,
  onFilterChange,
  onClearSearch,
  resultCount,
  totalCount
}: SearchFilterProps) {
  const [showFilters, setShowFilters] = useState(false)

  return (
    <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
      {/* Search Input */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search messages, destinations, activities..."
            className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            🔍
          </div>
          {searchTerm && (
            <button
              onClick={onClearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {/* Filter Options */}
      {showFilters && (
        <div className="space-y-3">
          {/* Message Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message Type
            </label>
            <div className="flex gap-2">
              {[
                { key: 'all', label: 'All Messages', icon: '💬' },
                { key: 'user', label: 'Your Messages', icon: '👤' },
                { key: 'assistant', label: 'Bot Responses', icon: '🤖' }
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => onFilterChange(option.key as FilterType)}
                  className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                    filterType === option.key
                      ? 'bg-gray-900 text-white border-gray-900'
                      : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {option.icon} {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Search Suggestions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quick Search
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                'Tokyo', 'Paris', 'New York', 'Bangkok', 'London',
                'food', 'adventure', 'culture', 'beach', 'shopping',
                'budget', 'luxury', 'family', 'solo', 'couple'
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => onSearchChange(suggestion)}
                  className="px-3 py-1 text-xs text-gray-600 border border-gray-300 rounded-full hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Search Results Summary */}
      {(searchTerm || filterType !== 'all') && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Showing {resultCount} of {totalCount} messages
            {searchTerm && ` matching "${searchTerm}"`}
            {filterType !== 'all' && ` (${filterType} only)`}
          </p>
        </div>
      )}
    </div>
  )
}
