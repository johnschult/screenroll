import { useAuth } from "@/lib/auth-context";
import { sessionsQuery } from "@/lib/plex-activities";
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
			<details className="mt-8">
				<summary className="cursor-pointer text-xs text-cyan-300 select-none">
					Show raw session JSON
				</summary>
				<div className="w-full overflow-x-auto">
					<pre className="text-white text-xs bg-gray-800 p-2 rounded-lg w-full block wrap-break-word whitespace-pre-wrap mt-2">
						{JSON.stringify(sessions, null, 2)}
					</pre>
				</div>
			</details>
		</div>
	);
}
