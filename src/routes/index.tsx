import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";
import { useAuth } from "../lib/auth-context";

export const Route = createFileRoute("/")({ component: HomeOrDashboard });

function HomeOrDashboard() {
	const { user, isAuthenticated, isLoading } = useAuth();

	if (isLoading) {
		return (
			<div className="min-h-screen bg-gray-900 flex items-center justify-center">
				<Loader className="w-12 h-12 text-cyan-400 animate-spin" />
			</div>
		);
	}

	if (!isAuthenticated || !user) {
		return (
			<div className="min-h-screen bg-linear-to-br from-gray-900 to-black text-white flex items-center justify-center p-4">
				<div className="max-w-2xl text-center">
					<h1 className="text-5xl font-bold mb-4">ScreenRoll</h1>
					<p className="text-xl text-gray-300 mb-8">
						Showcase your Plex library with beautiful, customizable poster
						displays
					</p>
					<p className="text-gray-500 text-sm mt-8">
						Create stunning poster layouts and share your Now Playing content
					</p>
				</div>
			</div>
		);
	}

	// Dashboard content (from dashboard.tsx)
	return (
		<div className="min-h-screen bg-gray-900">
			<div className="max-w-7xl mx-auto px-6 py-12">
				<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
					{/* Coming Soon Card: Now Playing */}
					<div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
						<div className="text-4xl mb-4">🎬</div>
						<h2 className="text-xl font-bold text-white mb-2">Now Playing</h2>
						<p className="text-gray-400 text-sm mb-4 grow">
							Display your Plex library's currently playing content
						</p>
						<button
							type="button"
							className="w-full px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-lg transition-colors"
						>
							Coming Soon
						</button>
					</div>
					{/* Coming Soon Card: Design Poster */}
					<div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
						<div className="text-4xl mb-4">🎨</div>
						<h2 className="text-xl font-bold text-white mb-2">Design Poster</h2>
						<p className="text-gray-400 text-sm mb-4 grow">
							Create custom poster layouts and styling
						</p>
						<button
							type="button"
							className="w-full px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-lg transition-colors"
						>
							Coming Soon
						</button>
					</div>
					{/* Coming Soon Card: Customize Display */}
					<div className="bg-gray-800 border border-gray-700 rounded-lg p-8 text-center hover:border-cyan-500/50 transition-colors flex flex-col">
						<div className="text-4xl mb-4">⚙️</div>
						<h2 className="text-xl font-bold text-white mb-2">
							Customize Display
						</h2>
						<p className="text-gray-400 text-sm mb-4 grow">
							Choose headings, colors, and layout options
						</p>
						<button
							type="button"
							className="w-full px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black font-semibold rounded-lg transition-colors"
						>
							Coming Soon
						</button>
					</div>
				</div>
				{/* User Info Card */}
				<div className="mt-12 bg-gray-800 border border-gray-700 rounded-lg p-6">
					<h3 className="text-lg font-bold text-white mb-4">
						Account Information
					</h3>
					<div className="space-y-2 text-gray-300">
						<p>
							<span className="font-semibold">Username:</span> {user.username}
						</p>
						<p>
							<span className="font-semibold">Email:</span> {user.email}
						</p>
						<p>
							<span className="font-semibold">User ID:</span>{" "}
							<code className="text-cyan-400 font-mono text-sm bg-gray-900 px-2 py-1 rounded">
								{user.id}
							</code>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
