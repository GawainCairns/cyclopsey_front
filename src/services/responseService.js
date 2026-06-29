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

export async function getSurveyResponses() {
    return request("/survey-responses");
}

export async function getSurveyResponse(id) {
    return request(`/survey-responses/${id}`);
}

export async function getSurveyResponsesBySurveyId(surveyId) {
    return request(`/survey-responses?survey_id=${surveyId}`);
}

export async function createSurveyResponse(responseData) {
    return request("/survey-responses", {
        method: "POST",
        body: JSON.stringify(responseData),
    });
}

export async function updateSurveyResponse(id, responseData) {
    return request(`/survey-responses/${id}`, {
        method: "PUT",
        body: JSON.stringify(responseData),
    });
}

export async function deleteSurveyResponse(id) {
    return request(`/survey-responses/${id}`, { method: "DELETE" });
}

export async function getQuestionResponses() {
    return request("/question-responses");
}

export async function getQuestionResponse(id) {
    return request(`/question-responses/${id}`);
}

export async function getQuestionResponsesByQuestionId(questionId) {
    return request(`/question-responses/question?=${questionId}`);
}

export async function createQuestionResponse(responseData) {
    return request("/question-responses", {
        method: "POST",
        body: JSON.stringify(responseData),
    });
}

export async function updateQuestionResponse(id, responseData) {
    return request(`/question-responses/${id}`, {
        method: "PUT",
        body: JSON.stringify(responseData),
    });
}

export async function deleteQuestionResponse(id) {
    return request(`/question-responses/${id}`, { method: "DELETE" });
}
