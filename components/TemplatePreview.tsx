import { useState } from 'react'
import { ItineraryTemplate } from '../data/templates'

export type TemplatePreviewProps = {
  template: ItineraryTemplate
  onApplyTemplate: (template: ItineraryTemplate, customizations: {
    selectedSuggestions: string[]
    customMessage: string
  }) => void
  onClose: () => void
  isOpen: boolean
}

export default function TemplatePreview({
  template,
  onApplyTemplate,
  onClose,
  isOpen
}: TemplatePreviewProps) {
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>(template.suggestions)
  const [customMessage, setCustomMessage] = useState('')
  const [showAllSuggestions, setShowAllSuggestions] = useState(false)

  const handleSuggestionToggle = (suggestion: string) => {
    setSelectedSuggestions(prev =>
      prev.includes(suggestion)
        ? prev.filter(s => s !== suggestion)
        : [...prev, suggestion]
    )
  }

  const handleSelectAll = () => {
    setSelectedSuggestions(template.suggestions)
  }

  const handleSelectNone = () => {
    setSelectedSuggestions([])
  }

  const handleApply = () => {
    onApplyTemplate(template, {
      selectedSuggestions,
      customMessage: customMessage.trim()
    })
    onClose()
  }

  const displayedSuggestions = showAllSuggestions 
    ? template.suggestions 
    : template.suggestions.slice(0, 6)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col transition-colors duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{template.icon}</span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{template.name}</h2>
              <p className="text-gray-600 dark:text-gray-400">{template.destination} • {template.duration}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-300"
          >
            ✕
          </button>
        </div>

        {/* Template Info */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 dark:text-gray-400">💰</span>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {template.budget.currency} {template.budget.min.toLocaleString()} - {template.budget.max.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 dark:text-gray-400">⏱️</span>
              <span className="text-sm text-gray-700 dark:text-gray-300">{template.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 dark:text-gray-400">🏷️</span>
              <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{template.category.replace('-', ' ')}</span>
            </div>
          </div>
          <p className="mt-4 text-gray-700 dark:text-gray-300">{template.description}</p>
        </div>

        {/* Custom Message */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Add a custom message (optional)
          </label>
          <textarea
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            placeholder="Add any specific requirements or preferences..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-400 resize-none transition-colors duration-300"
            rows={3}
          />
        </div>

        {/* Suggestions Selection */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Select Activities ({selectedSuggestions.length} of {template.suggestions.length})
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleSelectAll}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
              >
                Select All
              </button>
              <button
                onClick={handleSelectNone}
                className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
              >
                Select None
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {displayedSuggestions.map((suggestion, index) => (
              <label
                key={index}
                className="flex items-start gap-3 p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors duration-300"
              >
                <input
                  type="checkbox"
                  checked={selectedSuggestions.includes(suggestion)}
                  onChange={() => handleSuggestionToggle(suggestion)}
                  className="mt-1 h-4 w-4 text-gray-900 dark:text-gray-100 focus:ring-gray-900 dark:focus:ring-gray-400 border-gray-300 dark:border-gray-600 rounded transition-colors"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{suggestion}</span>
              </label>
            ))}

            {template.suggestions.length > 6 && (
              <button
                onClick={() => setShowAllSuggestions(!showAllSuggestions)}
                className="w-full py-2 text-sm text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-300"
              >
                {showAllSuggestions ? 'Show Less' : `Show All ${template.suggestions.length} Activities`}
              </button>
            )}
          </div>

          {selectedSuggestions.length === 0 && (
            <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                ⚠️ Please select at least one activity to create your itinerary.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {selectedSuggestions.length} activities selected
            </div>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors duration-300"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                disabled={selectedSuggestions.length === 0}
                className="px-6 py-2 bg-gray-900 dark:bg-gray-600 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
              >
                Apply Template
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
