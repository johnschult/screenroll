import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/callback")({
	component: CallbackClose,
});

function CallbackClose() {
	// If loaded in a popup, close it immediately
	if (window?.opener) {
		window.opener.postMessage(
			{ type: "plex-auth-success" },
			window.opener.location.origin,
		);
		window.close();
		return null;
	}
	// If not in a popup, render nothing
	return null;
}
