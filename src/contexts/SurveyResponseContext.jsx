import React, { createContext, useState, useCallback } from "react";

export const SurveyResponseContext = createContext(null);

export function SurveyResponseProvider({ children }) {
    const [surveyId, setSurveyId] = useState(null);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(false);

    const startSurvey = useCallback((id) => {
        setSurveyId(id);
        setAnswers({});
        setSubmitted(false);
        setError(null);
    }, []);

    const setAnswer = useCallback((questionId, value) => {
        setAnswers((prev) => ({ ...prev, [questionId]: value }));
    }, []);

    const clearAnswer = useCallback((questionId) => {
        setAnswers((prev) => {
            const next = { ...prev };
            delete next[questionId];
            return next;
        });
    }, []);

    const submitSurvey = useCallback(async () => {
        if (!surveyId) {
            const msg = "Cannot submit: no active survey. Call startSurvey(id) first.";
            setError(msg);
            throw new Error(msg);
        }
        setLoading(true);
        setError(null);
        try {
            const { createSurveyResponse, createQuestionResponse } = await import("../services/responseService");
            const srRes = await createSurveyResponse({ survey_id: surveyId, is_anonymous: true });
            const surveyResponseId = srRes.data?.id;
            if (!surveyResponseId) {
                throw new Error("Failed to create survey response — no ID returned from server.");
            }
            for (const [questionId, answer] of Object.entries(answers)) {
                if (answer == null || answer === "") continue;
                if (Array.isArray(answer)) {
                    for (const optId of answer) {
                        await createQuestionResponse({
                            question_id: Number(questionId),
                            survey_response_id: surveyResponseId,
                            option_id: optId,
                        });
                    }
                } else if (typeof answer === "string") {
                    await createQuestionResponse({
                        question_id: Number(questionId),
                        survey_response_id: surveyResponseId,
                        response_text: answer,
                    });
                } else {
                    await createQuestionResponse({
                        question_id: Number(questionId),
                        survey_response_id: surveyResponseId,
                        option_id: answer,
                    });
                }
            }
            setSubmitted(true);
        } catch (err) {
            console.error("[SurveyResponse] submitSurvey failed:", err);
            setError(err.message ?? "Failed to submit survey response.");
            throw err;
        } finally {
            setLoading(false);
        }
    }, [surveyId, answers]);

    const resetResponse = useCallback(() => {
        setSurveyId(null);
        setAnswers({});
        setSubmitted(false);
        setError(null);
    }, []);

    return (
        <SurveyResponseContext.Provider
            value={{
                surveyId,
                answers,
                loading,
                error,
                submitted,
                startSurvey,
                setAnswer,
                clearAnswer,
                submitSurvey,
                resetResponse,
            }}
        >
            {children}
        </SurveyResponseContext.Provider>
    );
}
