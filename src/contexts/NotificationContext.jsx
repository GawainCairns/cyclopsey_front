import React, { createContext, useState, useCallback } from "react";

export const NotificationContext = createContext(null);

let nextId = 1;

export function NotificationProvider({ children }) {
    const [notifications, setNotifications] = useState([]);

    const remove = useCallback((id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);

    const add = useCallback(
        (message, type = "info", duration = 4000) => {
            const id = nextId++;
            setNotifications((prev) => [...prev, { id, message, type }]);
            if (duration > 0) {
                setTimeout(() => remove(id), duration);
            }
        },
        [remove]
    );

    const showSuccess = useCallback(
        (message, duration) => add(message, "success", duration),
        [add]
    );

    const showError = useCallback(
        (message, duration) => add(message, "error", duration),
        [add]
    );

    const showInfo = useCallback(
        (message, duration) => add(message, "info", duration),
        [add]
    );

    return (
        <NotificationContext.Provider
            value={{ notifications, showSuccess, showError, showInfo, remove }}
        >
            {children}
        </NotificationContext.Provider>
    );
}
