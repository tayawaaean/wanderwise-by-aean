import type { AppProps } from 'next/app'
import '@/styles/globals.css'
import { ThemeProvider } from '../contexts/ThemeContext'

export default function MyApp({ Component, pageProps }: AppProps) {
	return (
		<ThemeProvider>
			<Component {...pageProps} />
		</ThemeProvider>
	)
}

