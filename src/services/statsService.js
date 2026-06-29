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

function buildQuery(params = {}) {
    const entries = Object.entries(params).filter(([, v]) => v != null && v !== "");
    if (!entries.length) return "";
    return "?" + new URLSearchParams(Object.fromEntries(entries)).toString();
}

export async function getDashboardStats(params = {}, userId) {
    return request(`/stats/dashboard${buildQuery(params)}`, {
        headers: { "X-User-Id": String(userId) },
    });
}


export async function getSurveysStats(params = {}) {
    return request(`/stats/surveys${buildQuery(params)}`);
}

export async function getSurveyStats(surveyId, params = {}) {
    return request(`/stats/survey/${surveyId}${buildQuery(params)}`);
}

export async function getSurveyQuestionsStats(surveyId, params = {}) {
    return request(`/stats/survey/${surveyId}/questions${buildQuery(params)}`);
}

export async function getSurveyQuestionStats(surveyId, questionId, params = {}) {
    return request(`/stats/survey/${surveyId}/question/${questionId}${buildQuery(params)}`);
}

export async function getUsersStats(adminUserId) {
    return request("/stats/users", {
        headers: { "X-User-Id": String(adminUserId) },
    });
}

export async function getUsersList(adminUserId, page = 1, limit = 20) {
    return request(`/stats/users/list?page=${page}&limit=${limit}`, {
        headers: { "X-User-Id": String(adminUserId) },
    });
}

export async function getUserStatById(adminUserId, userId) {
    return request(`/stats/user/${userId}`, {
        headers: { "X-User-Id": String(adminUserId) },
    });
}
