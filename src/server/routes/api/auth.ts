import { getAuth, saveAuth, deleteAuth } from "../../../lib/db";

export default async (event: any) => {
	const method = event.method;

	if (method === "GET") {
		try {
			const auth = await getAuth();
			if (!auth) {
				event.node.res.statusCode = 404;
				return null;
			}
			return {
				accessToken: auth.accessToken,
				userData: auth.userData,
			};
		} catch (error) {
			console.error("Failed to get auth:", error);
			event.node.res.statusCode = 500;
			return { error: "Failed to get auth" };
		}
	}

	if (method === "POST") {
		try {
			let body: any = {};
			try {
				const chunks: any[] = [];
				for await (const chunk of event.node.req) {
					chunks.push(chunk);
				}
				const bodyText = Buffer.concat(chunks).toString();
				if (bodyText) {
					body = JSON.parse(bodyText);
				}
			} catch {
				body = {};
			}
			const { accessToken, userData } = body;

			if (!accessToken || !userData) {
				event.node.res.statusCode = 400;
				return { error: "Missing accessToken or userData" };
			}

			await saveAuth(accessToken, userData);
			return { success: true };
		} catch (error) {
			console.error("Failed to save auth:", error);
			event.node.res.statusCode = 500;
			return { error: "Failed to save auth" };
		}
	}

	if (method === "DELETE") {
		try {
			await deleteAuth();
			return { success: true };
		} catch (error) {
			console.error("Failed to delete auth:", error);
			event.node.res.statusCode = 500;
			return { error: "Failed to delete auth" };
		}
	}

	event.node.res.statusCode = 405;
	return { error: "Method not allowed" };
};
