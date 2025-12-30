import type { EnhancedMetadata } from "@/lib/plex-sessions";
import {
	SiApple,
	SiAppletv,
	SiGooglechrome,
	SiRoku,
} from "@icons-pack/react-simple-icons";
import { Clock, Film, PauseCircle, PlayCircle, Tv } from "lucide-react";
import { useAuth } from "../lib/auth-context";

const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string;

function getPlayerIcon(title: string) {
	const baseClass = "w-6 h-6 text-gray-400";

	switch (title) {
		case "Apple TV":
			return <SiAppletv className={baseClass} />;
		case "iPhone":
		case "iPad":
			return (
				<div className="flex items-center gap-1 text-gray-400">
					<SiApple className="w-3 h-3" /> {title}{" "}
				</div>
			);
		case "Roku":
			return <SiRoku className={baseClass} />;
		case "Chrome":
			return (
				<div className="flex items-center gap-1 text-gray-400">
					<SiGooglechrome className="w-3 h-3" /> {title}{" "}
				</div>
			);
		default:
			return title;
	}
}

export function Session(session: EnhancedMetadata) {
	// Helper to format ms to hh:mm:ss or mm:ss
	function formatDuration(ms: number) {
		if (!ms || Number.isNaN(ms)) return null;
		const totalSeconds = Math.floor(ms / 1000);
		const hours = Math.floor(totalSeconds / 3600);
		const minutes = Math.floor((totalSeconds % 3600) / 60);
		const seconds = totalSeconds % 60;
		if (hours > 0) {
			return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
		}
		return `${minutes}:${seconds.toString().padStart(2, "0")}`;
	}
	const duration = session.duration || 1; // Avoid division by zero
	const viewOffset = session.viewOffset || 0;
	const percent = Math.round((viewOffset / duration) * 100);

	let typeIcon = null;
	if (session.type === "movie") {
		typeIcon = <Film className="w-6 h-6 text-cyan-400" />;
	} else if (session.type === "episode") {
		typeIcon = <Tv className="w-6 h-6 text-cyan-400" />;
	}

	const { accessToken: token } = useAuth();
	const artUrl = session.art
		? `${serverURL}${session.art}?X-Plex-Token=${token}`
		: null;

	return (
		<div
			key={session.key}
			className="bg-gray-900 text-white mb-4 p-0 border border-gray-700 rounded-xl shadow-lg w-full mx-auto flex flex-col justify-between relative overflow-hidden"
		>
			{artUrl && (
				<img
					src={artUrl}
					alt="Art"
					className="w-full h-40 object-cover object-top border-b border-gray-700"
					style={{ background: "#222" }}
				/>
			)}
			<div className="p-4 flex flex-col flex-1">
				{session.type === "episode" ? (
					<>
						<div className="flex items-center mb-1">
							<h2 className="text-lg font-bold truncate flex-1">
								{session.grandparentTitle}
								{session.year && (
									<span className="ml-2 text-gray-400 font-normal text-sm align-middle">
										({session.year})
									</span>
								)}
							</h2>
							{typeIcon && <span className="ml-2">{typeIcon}</span>}
						</div>
						<p className="text-base text-gray-300 mb-0 truncate">
							{session.title}
							{typeof session.parentIndex === "number" &&
								typeof session.index === "number" && (
									<span className="ml-2 text-gray-400 text-xs align-middle">
										S{session.parentIndex} E{session.index}
									</span>
								)}
						</p>
					</>
				) : (
					<div className="flex items-center mb-2">
						<h2 className="text-xl font-bold truncate flex-1">
							{session.title}
							{session.year && (
								<span className="ml-2 text-gray-400 font-normal text-base align-middle">
									({session.year})
								</span>
							)}
						</h2>
						{typeIcon && <span className="ml-2">{typeIcon}</span>}
					</div>
				)}
				<div className="flex items-center gap-2 text-sm text-gray-300 mb-2">
					{session.User?.title && <span>{session.User.title}</span>}
					{session.Player?.title && (
						<span>{getPlayerIcon(session.Player?.title)}</span>
					)}
					{session.Player?.state === "playing" && (
						<PlayCircle className="w-5 h-5 text-green-400 ml-1" />
					)}
					{session.Player?.state === "paused" && (
						<PauseCircle className="w-5 h-5 text-yellow-400 ml-1" />
					)}
				</div>
			</div>
			<div className="px-4 pb-3">
				<div className="flex items-center gap-2">
					{session.duration ? (
						<span className="flex items-center text-xs text-gray-400 min-w-15">
							<Clock className="w-4 h-4 mr-1" />
							{formatDuration(session.duration)}
						</span>
					) : null}
					<div className="flex-1">
						<div className="w-full bg-gray-700 rounded-full h-4 relative overflow-hidden">
							<div
								className="bg-cyan-500 h-4 rounded-full transition-all duration-300 absolute top-0 left-0"
								style={{ width: `${percent}%`, zIndex: 1 }}
							></div>
							<div className="absolute inset-0 flex items-center justify-center z-10">
								<span
									className={`text-xs font-semibold drop-shadow-sm ${percent >= 60 ? "text-cyan-900" : "text-white"}`}
								>
									{percent}%
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
