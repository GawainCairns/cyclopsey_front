const API_BASE = import.meta.env.VITE_API_URL ?? "/cyclopsey";

const STATUS_MESSAGES = {
    400: "Bad request — check the submitted data.",
    401: "Authentication required — please sign in.",
    403: "You do not have permission to perform this action.",
    404: "The requested resource was not found.",
    409: "Conflict — this resource may already exist.",
    422: "Validation error — check the submitted data.",
};

async function request(path, options = {}) {
    const url = `${API_BASE}${path}`;
    const method = options.method ?? "GET";
    const response = await fetch(url, {
        headers: { "Content-Type": "application/json", ...options.headers },
        credentials: "include",
        ...options,
    });
    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const message =
            body.message ??
            STATUS_MESSAGES[response.status] ??
            (response.status >= 500
                ? "Server error — please try again later."
                : `Request failed with status ${response.status}.`);
        console.error(`[API] ${method} ${url} → ${response.status}`, body);
        throw new Error(message);
    }
    return response.json();
}

export async function loginUser(credentials) {
    return request("/users/login", {
        method: "POST",
        body: JSON.stringify({ email: credentials.email, password_hash: credentials.password }),
    });
}

export async function registerUser(userData) {
    return request("/users", {
        method: "POST",
        body: JSON.stringify(userData),
    });
}

export async function updateUser(id, userData) {
    return request(`/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(userData),
    });
}

export async function deleteUser(id) {
    return request(`/users/${id}`, { method: "DELETE" });
}
