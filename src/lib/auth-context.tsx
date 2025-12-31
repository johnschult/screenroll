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

	// Initialize auth state from localStorage
	useEffect(() => {
		const storedToken = localStorage.getItem("plexAccessToken");
		const storedUser = localStorage.getItem("plexUser");

		if (storedToken && storedUser) {
			try {
				setAccessToken(storedToken);
				setUser(JSON.parse(storedUser));
			} catch (error) {
				console.error("Failed to restore auth state:", error);
				localStorage.removeItem("plexAccessToken");
				localStorage.removeItem("plexUser");
			}
		}

		setIsLoading(false);
	}, []);

	const login = (token: string, userData: PlexUser) => {
		setAccessToken(token);
		setUser(userData);
		localStorage.setItem("plexAccessToken", token);
		localStorage.setItem("plexUser", JSON.stringify(userData));
	};

	const logout = () => {
		setAccessToken(null);
		setUser(null);
		localStorage.removeItem("plexAccessToken");
		localStorage.removeItem("plexUser");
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
