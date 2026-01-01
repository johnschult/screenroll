import { useAuth } from "@/lib/auth";
import {
	formatBandwidth,
	ratingGlyphs,
	type EnhancedMetadata,
} from "@/lib/plex/queries/sessions";
import {
	SiApple,
	SiAppletv,
	SiGooglechrome,
	SiRoku,
} from "@icons-pack/react-simple-icons";
import {
	Clock,
	Cloud,
	Film,
	ListVideo,
	Network,
	SquarePause,
	SquarePlay,
	Tv,
} from "lucide-react";

const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string;

export function getLocationIcon(location: string) {
	const className = "w-3 h-3 text-gray-400";

	if (location === "lan") {
		return <Network className={className} />;
	} else if (location === "wan") {
		return <Cloud className={className} />;
	}
}

function getPlayerIcon(platform: string) {
	const baseClass = "w-6 h-6 text-gray-400";

	switch (platform) {
		case "tvOS":
			return <SiAppletv className={baseClass} />;
		case "iOS":
		case "iPad":
			return (
				<div className="flex items-center gap-1 text-gray-400">
					<SiApple className="w-3 h-3" /> {platform}{" "}
				</div>
			);
		case "Roku":
			return <SiRoku className="w-8 h-8" />;
		case "macos":
			return (
				<div className="flex items-center gap-1 text-gray-400">
					<SiApple className="w-3 h-3" /> Plex for Mac
				</div>
			);
		case "Chrome":
			return (
				<div className="flex items-center gap-1 text-gray-400">
					<SiGooglechrome className="w-3 h-3" /> {platform}{" "}
				</div>
			);
		default:
			return platform;
	}
}

function getRatingGlyph(rating: string | null | undefined) {
	if (!rating) return "";

	return <span className="font-digitalSymbols">{ratingGlyphs[rating]}</span>;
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
	let artUrl = session.art
		? `${serverURL}${session.art}?X-Plex-Token=${token}`
		: null;

	if (!artUrl) {
		artUrl = session.grandparentThumb ?? null;
	}

	const grandparentTitleLength = session.grandparentTitle?.length ?? 0;

	return (
		<div
			key={session.index}
			className="bg-gray-900 text-white mb-4 p-0 border border-gray-700 rounded-xl shadow-lg w-full mx-auto flex flex-col justify-between relative overflow-hidden"
		>
			{artUrl && (
				<img
					src={artUrl}
					alt="Art"
					className="w-full h-60 object-cover object-top border-b border-gray-700"
					style={{ background: "#222" }}
				/>
			)}
			<div className="p-4 flex flex-col flex-1 gap-4">
				{session.type === "episode" ? (
					<div className="flex flex-col gap-0">
						<div className="flex items-center">
							<h2
								className={`${grandparentTitleLength > 20 ? "text-base" : "text-lg"} font-bold truncate flex-1`}
							>
								<div className="flex items-center gap-2">
									{session.grandparentTitle}
									{session.year && (
										<span className="text-gray-400 font-normal text-sm align-middle">
											({session.year})
										</span>
									)}
								</div>
							</h2>
							<div className="flex gap-2 items-center">
								<span className="text-gray-400 text-xs tracking-tighter font-extrabold -mb-1">
									{session.contentRating}
								</span>
								{typeIcon}
							</div>
						</div>
						{session.live === "1" ? (
							<div className="w-fit mt-1 uppercase inline-flex items-center rounded-md bg-green-400/10 px-2 py-1 text-xs font-medium text-green-400 inset-ring inset-ring-green-500/20">
								live
							</div>
						) : (
							<div className="text-base text-gray-300 flex items-center gap-1.5">
								<ListVideo className="w-4 h-4 inline-block" />
								{session.title}
								<span>&#8226;</span>
								{typeof session.parentIndex === "number" &&
									typeof session.index === "number" && (
										<span className="text-gray-400 text-xs">
											S{session.parentIndex} E{session.index}
										</span>
									)}
							</div>
						)}
					</div>
				) : (
					<div className="flex flex-col gap-2">
						<div className="flex items-center">
							<h2 className="text-xl font-bold truncate flex-1">
								<div className="flex items-center gap-2">
									{session.title}
									<span className="text-gray-400 font-normal text-base align-middle">
										({session.year})
									</span>
								</div>
							</h2>
							<div className="flex gap-2 items-center">
								{getRatingGlyph(session.contentRating)}
								{typeIcon}
							</div>
						</div>
						<span className="italic text-xs text-gray-300">
							{session.tagline}
						</span>
					</div>
				)}
				<div className="flex flex-col gap-2">
					<div className="flex items-center gap-1.5 font-semibold text-sm text-gray-300">
						<img
							src={session.User.thumb}
							alt={session.User.title}
							className="w-6 h-6 rounded-full object-cover"
						/>
						<span>{session.User.title}</span>
						<div className="flex flex-1 items-center justify-center gap-1">
							<span className="text-xs">
								{getPlayerIcon(session.Player.platform ?? "")}
							</span>
							<span>&#8226;</span>
							<span className="text-xs text-gray-400">
								{session.Player?.title}
							</span>
						</div>
						{session.Session.location && session.Session.bandwidth && (
							<div className="flex items-center justify-end gap-1">
								{getLocationIcon(session.Session.location)}
								<span className="text-xs text-gray-400">
									{formatBandwidth(session.Session.bandwidth)}
								</span>
							</div>
						)}
					</div>
					<div className="flex items-center gap-2">
						{session.Player?.state === "playing" && (
							<SquarePlay className="w-5 h-5 text-green-600" />
						)}
						{session.Player?.state === "paused" && (
							<SquarePause className="w-5 h-5 text-yellow-600" />
						)}
						<div className="flex-1">
							<div className="w-full bg-gray-700 rounded-full h-4 relative overflow-hidden">
								<div
									className="bg-cyan-800 h-4 rounded-full transition-all duration-300 absolute top-0 left-0"
									style={{ width: `${percent}%`, zIndex: 1 }}
								></div>
								<div className="absolute inset-0 flex items-center justify-center z-10">
									<span
										className={
											"text-xs font-semibold drop-shadow-sm text-gray-200"
										}
									>
										{percent}%
									</span>
								</div>
							</div>
						</div>
						{session.duration ? (
							<span className="flex items-center text-xs text-gray-400 min-w-15 gap-1">
								<Clock className="w-4 h-4" />
								{formatDuration(session.duration)}
							</span>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
