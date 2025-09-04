import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Landing() {
	const [isMobile, setIsMobile] = useState(false)
	const year = new Date().getFullYear()

	useEffect(() => {
		const mq = window.matchMedia('(max-width: 767px)')
		const onChange = () => setIsMobile(mq.matches)
		onChange()
		mq.addEventListener('change', onChange)
		return () => mq.removeEventListener('change', onChange)
	}, [])

	const features = [
		{ icon: '🗺️', title: 'Smart Planning', desc: 'AI-powered itineraries tailored to you' },
		{ icon: '🌤️', title: 'Weather-aware', desc: 'Plans adapt to real-time weather' },
		{ icon: '💡', title: 'Personalized', desc: 'Understands your style and interests' },
		{ icon: '⚡', title: 'Fast', desc: 'Streaming responses for instant feedback' },
		{ icon: '🧠', title: 'Learns', desc: 'Gets better the more you use it' },
		{ icon: '📍', title: 'Local Tips', desc: 'Smart suggestions by season and location' }
	]

	return (
		<>
			<Head>
				<title>WanderWise by Aean — Your Intelligent Travel Companion</title>
				<meta name="description" content="Design your perfect trip with an AI that understands your style. Personalized itineraries, weather-aware planning, and smart suggestions." />
				<meta name="keywords" content="travel, itinerary, AI, planner, WanderWise, Aean" />
				<meta property="og:title" content="WanderWise by Aean" />
				<meta property="og:description" content="Personalized, weather-aware itineraries. Start planning in seconds." />
			</Head>
			<div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
				<header className="border-b border-gray-200 dark:border-gray-700">
					<div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
						<h1 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">🧭 WanderWise by Aean</h1>
						<Link href="/chat" className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors">
							Start Planning
						</Link>
					</div>
				</header>

				<main className="flex-1">
					<section className="max-w-6xl mx-auto px-4 py-12 sm:py-16">
						<div className="grid md:grid-cols-2 gap-8 items-center">
							<div>
								<div className={`text-5xl mb-5 ${isMobile ? 'animate-bounce' : 'animate-pulse'}`}>🌍</div>
								<h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-white mb-4">
									Plan unforgettable trips with AI
								</h2>
								<p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg mb-6">
									WanderWise learns your preferences, adapts to weather, and builds beautiful itineraries in seconds.
								</p>
								<div className="flex items-center gap-3">
									<Link href="/chat" className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base shadow">
										Start Planning
									</Link>
									<a href="#features" className="px-5 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 text-sm sm:text-base hover:bg-gray-50 dark:hover:bg-gray-800">
										Learn more
									</a>
								</div>
							</div>
							<div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-800/40">
								<div className="grid grid-cols-2 gap-4 text-sm">
									{features.slice(0,4).map((f, i) => (
										<div key={i} className="p-4 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
											<div className="text-2xl mb-2">{f.icon}</div>
											<div className="font-semibold text-gray-900 dark:text-white">{f.title}</div>
											<div className="text-gray-600 dark:text-gray-400">{f.desc}</div>
										</div>
									))}
								</div>
							</div>
						</div>
					</section>

					<section id="features" className="max-w-6xl mx-auto px-4 pb-12 sm:pb-16">
						<h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">Why WanderWise?</h3>
						<ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
							{features.map((f, i) => (
								<li key={i} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
									<div className="text-2xl mb-2">{f.icon}</div>
									<div className="font-semibold text-gray-900 dark:text-white">{f.title}</div>
									<div className="text-gray-600 dark:text-gray-400 text-sm">{f.desc}</div>
								</li>
							))}
						</ul>
					</section>
				</main>

				<footer className="border-t border-gray-200 dark:border-gray-700">
					<div className="max-w-6xl mx-auto px-4 py-4 text-xs text-gray-500 dark:text-gray-400 flex flex-col sm:flex-row items-center justify-between gap-2">
						<div>© {year} WanderWise by Aean</div>
						<div className="flex items-center gap-3">
							<a href="https://github.com/tayawaaean" target="_blank" rel="noopener noreferrer" className="hover:text-gray-700 dark:hover:text-gray-300">GitHub</a>
							<a href="https://www.linkedin.com/in/aean-gabrielle-tayawa-710b8b201/" target="_blank" rel="noopener noreferrer" className="hover:text-gray-700 dark:hover:text-gray-300">LinkedIn</a>
							<a href="mailto:tayawaaean@gmail.com" className="hover:text-gray-700 dark:hover:text-gray-300">Email</a>
						</div>
					</div>
				</footer>
			</div>
		</>
	)
}


