import { ReactNode } from 'react'

export type MessageBubbleProps = {
	role: 'user' | 'assistant'
	children: ReactNode
}

export default function MessageBubble({ role, children }: MessageBubbleProps) {
	const isUser = role === 'user'
	return (
		<div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
			<div
				className={
					`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow ` +
					(isUser
						? 'bg-brand-600 text-white rounded-br-sm'
						: 'bg-gray-100 text-gray-900 rounded-bl-sm')
				}
			>
				{children}
			</div>
		</div>
	)
}

