import { Session } from "@/components/Session";
import { useAuth } from "@/lib/auth";
import { sessionsQuery } from "@/lib/plex/queries/sessions";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Loader, Moon } from "lucide-react";

export const Route = createFileRoute("/now-playing")({
	component: NowPlayingPage,
});

function NowPlayingPage() {
	const { accessToken: token } = useAuth();
	const { data: sessions, isLoading, error } = useQuery(sessionsQuery(token));

	if (isLoading)
		return (
			<div className="min-h-[90vh] bg-gray-900 flex items-center justify-center">
				<Loader className="w-10 h-10 text-cyan-400 animate-spin" />
			</div>
		);
	if (error)
		return <div className="text-white">Error: {(error as Error).message}</div>;

	return (
		<div className="p-6 flex flex-col">
			{sessions?.length === 0 ? (
				<div className="flex flex-1 items-center justify-center min-h-[85vh]">
					<div className="flex items-center gap-2 font-semibold text-xl">
						<span className="text-gray-400">
							No one is watching anything right now
						</span>
						<Moon className="w-8 h-8 text-gray-500" />
					</div>
				</div>
			) : (
				<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
					{sessions?.map((session) => {
						delete session.key;
						return <Session key={session.index} {...session} />;
					})}
				</div>
			)}
		</div>
	);
}
