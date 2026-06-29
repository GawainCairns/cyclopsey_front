import React, { createContext, useState, useCallback, useEffect } from "react";

export const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = "cyclopsey.auth.user";

function readStoredUser() {
    try {
        const storedUser = window.localStorage.getItem(AUTH_STORAGE_KEY);
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (err) {
        console.warn("[Auth] Failed to read stored user:", err);
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        if (typeof window === "undefined") {
            return null;
        }

        return readStoredUser();
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const loggedIn = Boolean(user);
    const isAuthenticated = Boolean(user);
    const isAdmin = user?.permissions?.includes("{\"admin\":true}") ?? false;

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        try {
            if (user) {
                window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
            } else {
                window.localStorage.removeItem(AUTH_STORAGE_KEY);
            }
        } catch (err) {
            console.warn("[Auth] Failed to persist user:", err);
        }
    }, [user]);

    const login = useCallback(async (credentials) => {
        setLoading(true);
        setError(null);
        try {
            const { loginUser } = await import("../services/authService");
            const res = await loginUser(credentials);
            setUser(res.data);
            const loggedIn = true;
        } catch (err) {
            console.error('[Auth] login failed:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setError(null);
        const loggedIn = false;
    }, []);

    const updateProfile = useCallback(async (fields) => {
        setLoading(true);
        setError(null);
        try {
            const { updateUser } = await import("../services/authService");
            const res = await updateUser(user.id, fields);
            setUser((prev) => ({ ...prev, ...res.data }));
        } catch (err) {
            console.error('[Auth] updateProfile failed:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    const deleteAccount = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { deleteUser } = await import("../services/authService");
            await deleteUser(user.id);
            setUser(null);
        } catch (err) {
            console.error('[Auth] deleteAccount failed:', err);
            setError(err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [user]);

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, isAdmin, loggedIn, loading, error, login, logout, updateProfile, deleteAccount }}>
            {children}
        </AuthContext.Provider>
    );
}
