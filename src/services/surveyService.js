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

export async function getSurveys() {
    return request("/survey");
}

export async function getSurvey(id) {
    return request(`/survey/${id}`);
}

export async function getSurveyByCreator(creatorId) {
    return request(`/survey/creator/${creatorId}`);
}

export async function getSurveyByCode(code) {
    return request(`/survey/code/${code}`);
}

export async function createSurvey(surveyData) {
    return request("/survey", {
        method: "POST",
        body: JSON.stringify(surveyData),
    });
}

export async function updateSurvey(id, surveyData) {
    return request(`/survey/${id}`, {
        method: "PUT",
        body: JSON.stringify(surveyData),
    });
}

export async function publishSurvey(id) {
    return request(`/survey/${id}`, {
        method: "PUT",
        body: JSON.stringify({ survey_status: "public" }),
    });
}

export async function deleteSurvey(id) {
    return request(`/survey/${id}`, { method: "DELETE" });
}
