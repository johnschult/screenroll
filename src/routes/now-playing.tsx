import { useAuth } from "@/lib/auth-context";
import { sessionsQuery } from "@/lib/plex-sessions";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Loader } from "lucide-react";
import { Session } from "../components/Session";

export const Route = createFileRoute("/now-playing")({
	component: NowPlayingPage,
});

function NowPlayingPage() {
	const { accessToken: token } = useAuth();

	const { data: sessions, isLoading, error } = useQuery(sessionsQuery(token));

	if (isLoading)
		return (
			<div className="min-h-screen bg-gray-900 flex items-center justify-center">
				<Loader className="w-12 h-12 text-cyan-400 animate-spin" />
			</div>
		);
	if (error)
		return <div className="text-white">Error: {(error as Error).message}</div>;

	return (
		<div className="p-6">
			<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
				{sessions?.map((session) => (
					<Session key={session.key} {...session} />
				))}
			</div>
		</div>
	);
}
