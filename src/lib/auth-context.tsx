import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";

export interface PlexUser {
	id: string;
	email: string;
	username: string;
	thumb?: string;
}

export interface AuthContextType {
	user: PlexUser | null;
	accessToken: string | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	login: (accessToken: string, user: PlexUser) => void;
	logout: () => void;
	checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const [user, setUser] = useState<PlexUser | null>(null);
	const [accessToken, setAccessToken] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	// Initialize auth state from SQLite database via API
	useEffect(() => {
		const restoreAuth = async () => {
			try {
				const response = await fetch("/api/auth");
				if (!response.ok) {
					setIsLoading(false);
					return;
				}

				const data = await response.json();
				if (data?.accessToken && data?.userData) {
					setAccessToken(data.accessToken);
					setUser(JSON.parse(data.userData));
				}
			} catch (error) {
				console.error("Failed to restore auth state:", error);
			} finally {
				setIsLoading(false);
			}
		};

		restoreAuth();
	}, []);

	const login = async (token: string, userData: PlexUser) => {
		setAccessToken(token);
		setUser(userData);
		try {
			await fetch("/api/auth", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					accessToken: token,
					userData: JSON.stringify(userData),
				}),
			});
		} catch (error) {
			console.error("Failed to save auth to database:", error);
		}
	};

	const logout = async () => {
		setAccessToken(null);
		setUser(null);
		try {
			await fetch("/api/auth", { method: "DELETE" });
		} catch (error) {
			console.error("Failed to delete auth from database:", error);
		}
		window.location.href = "/";
	};

	const checkAuth = async (): Promise<boolean> => {
		if (!accessToken) {
			return false;
		}

		try {
			// Verify token is still valid by calling Plex API
			const response = await fetch("https://plex.tv/api/v2/user", {
				headers: {
					"X-Plex-Token": accessToken,
				},
			});

			if (!response.ok) {
				logout();
				return false;
			}

			return true;
		} catch (error) {
			console.error("Failed to verify auth:", error);
			logout();
			return false;
		}
	};

	const value: AuthContextType = {
		user,
		accessToken,
		isAuthenticated: !!accessToken && !!user,
		isLoading,
		login,
		logout,
		checkAuth,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};
