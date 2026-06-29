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

export async function getQuestions() {
    return request("/questions");
}

export async function getQuestion(id) {
    return request(`/questions/${id}`);
}

export async function createQuestion(questionData) {
    return request("/questions", {
        method: "POST",
        body: JSON.stringify(questionData),
    });
}

export async function updateQuestion(id, questionData) {
    return request(`/questions/${id}`, {
        method: "PUT",
        body: JSON.stringify(questionData),
    });
}

export async function deleteQuestion(id) {
    return request(`/questions/${id}`, { method: "DELETE" });
}

export async function getQuestionTypes() {
    return request("/question-types");
}

export async function getQuestionOptions() {
    return request("/question-options");
}

export async function createQuestionOption(optionData) {
    return request("/question-options", {
        method: "POST",
        body: JSON.stringify(optionData),
    });
}

export async function updateQuestionOption(id, optionData) {
    return request(`/question-options/${id}`, {
        method: "PUT",
        body: JSON.stringify(optionData),
    });
}

export async function deleteQuestionOption(id) {
    return request(`/question-options/${id}`, { method: "DELETE" });
}
