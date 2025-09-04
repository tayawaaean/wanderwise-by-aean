type Suggestion = { key: string; label: string }

export type SuggestionChipsProps = {
	suggestions: Suggestion[]
	onPick: (value: string) => void
}

export default function SuggestionChips({ suggestions, onPick }: SuggestionChipsProps) {
	return (
		<div className="mt-4 flex flex-wrap gap-2">
			{suggestions.map(s => (
				<button
					key={s.key}
					onClick={() => onPick(s.label)}
					className="rounded-full bg-brand-600 px-3 py-1 text-xs font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-400"
				>
					{s.label}
				</button>
			))}
		</div>
	)
}

