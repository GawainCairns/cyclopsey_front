import React, { createContext, useState, useCallback } from "react";
import { useAuth } from "../hooks/useAuth";

export const SurveyBuilderContext = createContext(null);

const defaultSurvey = {
    id: null,
    survey_title: "",
    description: "",
    survey_status: "draft",
    questions: [],
};

export function SurveyBuilderProvider({ children }) {
    const { user } = useAuth();
    const [survey, setSurvey] = useState(defaultSurvey);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getReadyMadeOptions = useCallback((questionType) => {
        const normalized = String(questionType ?? "").toLowerCase().replace(/[^a-z]/g, "");
        if (normalized.includes("yesno")) {
            return [
                { id: Date.now(), option_text: "Yes" },
                { id: Date.now() + 1, option_text: "No" }
            ];
        }
        if (normalized.includes("truefalse")) {
            return [
                { id: Date.now(), option_text: "True" },
                { id: Date.now() + 1, option_text: "False" }
            ];
        }
        return null;
    }, []);

    const updateSurveyField = useCallback((field, value) => {
        setSurvey((prev) => ({ ...prev, [field]: value }));
        setHasUnsavedChanges(true);
    }, []);

    const addQuestion = useCallback(() => {
        const newQuestion = {
            id: Date.now(),
            question_text: "",
            question_type_id: 1,
            options: [],
        };
        setSurvey((prev) => ({
            ...prev,
            questions: [...prev.questions, newQuestion],
        }));
        setHasUnsavedChanges(true);
    }, []);

    const removeQuestion = useCallback((questionId) => {
        setSurvey((prev) => ({
            ...prev,
            questions: prev.questions.filter((q) => q.id !== questionId),
        }));
        setHasUnsavedChanges(true);
    }, []);

    const updateQuestion = useCallback((questionId, field, value) => {
        if (field === "question_type_id") {
            const readyMadeOptions = getReadyMadeOptions(value?.question_type ?? value?.questionType ?? value?.name ?? value);
            setSurvey((prev) => ({
                ...prev,
                questions: prev.questions.map((q) =>
                    q.id === questionId
                        ? {
                            ...q,
                            [field]: value,
                            options: readyMadeOptions ?? q.options,
                        }
                        : q
                ),
            }));
            setHasUnsavedChanges(true);
            return;
        }

        setSurvey((prev) => ({
            ...prev,
            questions: prev.questions.map((q) =>
                q.id === questionId ? { ...q, [field]: value } : q
            ),
        }));
        setHasUnsavedChanges(true);
    }, []);

    const addOption = useCallback((questionId) => {
        const newOption = { id: Date.now(), option_text: "" };
        setSurvey((prev) => ({
            ...prev,
            questions: prev.questions.map((q) =>
                q.id === questionId
                    ? { ...q, options: [...q.options, newOption] }
                    : q
            ),
        }));
        setHasUnsavedChanges(true);
    }, []);

    const removeOption = useCallback((questionId, optionId) => {
        setSurvey((prev) => ({
            ...prev,
            questions: prev.questions.map((q) =>
                q.id === questionId
                    ? { ...q, options: q.options.filter((o) => o.id !== optionId) }
                    : q
            ),
        }));
        setHasUnsavedChanges(true);
    }, []);

    const updateOption = useCallback((questionId, optionId, value) => {
        setSurvey((prev) => ({
            ...prev,
            questions: prev.questions.map((q) =>
                q.id === questionId
                    ? {
                        ...q,
                        options: q.options.map((o) =>
                            o.id === optionId ? { ...o, option_text: value } : o
                        ),
                    }
                    : q
            ),
        }));
        setHasUnsavedChanges(true);
    }, []);

    const setQuestionOptions = useCallback((questionId, options) => {
        setSurvey((prev) => ({
            ...prev,
            questions: prev.questions.map((q) =>
                q.id === questionId ? { ...q, options } : q
            ),
        }));
        setHasUnsavedChanges(true);
    }, []);

    const saveSurvey = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { createSurvey: apiCreate, updateSurvey: apiUpdate } =
                await import("../services/surveyService");
            const {
                createQuestion, updateQuestion,
                createQuestionOption, updateQuestionOption,
            } = await import("../services/questionService");

            // 1. Save survey metadata
            const meta = {
                survey_title: survey.survey_title,
                description: survey.description,
                survey_status: survey.survey_status,
                created_by: user?.id,
            };
            const surveyRes = await (survey.id ? apiUpdate(survey.id, meta) : apiCreate(meta));
            const surveyId = surveyRes.data?.id ?? survey.id;

            // 2. Save each question and its options
            const updatedQuestions = [];
            for (let qi = 0; qi < survey.questions.length; qi++) {
                const q = survey.questions[qi];
                const qPayload = {
                    survey_id: surveyId,
                    question_text: q.question_text,
                    question_type_id: q.question_type_id,
                    order_index: qi,
                };
                const qRes = q.serverId
                    ? await updateQuestion(q.serverId, qPayload)
                    : await createQuestion(qPayload);
                const serverId = qRes.data?.id ?? q.serverId;

                const updatedOptions = [];
                for (let oi = 0; oi < q.options.length; oi++) {
                    const opt = q.options[oi];
                    const optPayload = {
                        question_id: serverId,
                        option_text: opt.option_text,
                        order_index: oi,
                    };
                    const optRes = opt.serverId
                        ? await updateQuestionOption(opt.serverId, optPayload)
                        : await createQuestionOption(optPayload);
                    updatedOptions.push({ ...opt, serverId: optRes.data?.id ?? opt.serverId });
                }
                updatedQuestions.push({ ...q, serverId, options: updatedOptions });
            }

            setSurvey((prev) => ({ ...prev, id: surveyId, questions: updatedQuestions }));
            setHasUnsavedChanges(false);
        } catch (err) {
            console.error("[SurveyBuilder] saveSurvey failed:", err);
            setError(err.message ?? "Failed to save survey.");
            throw err;
        } finally {
            setLoading(false);
        }
    }, [survey]);

    const publishSurvey = useCallback(async () => {
        if (!survey.id) {
            const msg = "Cannot publish: survey has not been saved yet.";
            setError(msg);
            throw new Error(msg);
        }
        setLoading(true);
        setError(null);
        try {
            const { publishSurvey: publishApi } = await import("../services/surveyService");
            await publishApi(survey.id);
            setSurvey((prev) => ({ ...prev, survey_status: "public" }));
            setHasUnsavedChanges(false);
        } catch (err) {
            console.error("[SurveyBuilder] publishSurvey failed:", err);
            setError(err.message ?? "Failed to publish survey.");
            throw err;
        } finally {
            setLoading(false);
        }
    }, [survey.id]);

    const loadSurvey = useCallback((surveyData) => {
        const mapped = {
            ...surveyData,
            questions: (surveyData.questions ?? []).map((q) => ({
                id: q.id,
                serverId: q.id,
                question_text: q.question_text,
                question_type_id: q.question_type_id,
                order_index: q.order_index ?? 0,
                options: (q.options ?? []).map((opt) => ({
                    id: opt.id,
                    serverId: opt.id,
                    option_text: opt.option_text,
                    order_index: opt.order_index ?? 0,
                })),
            })),
        };
        setSurvey(mapped);
        setHasUnsavedChanges(false);
    }, []);

    const resetSurvey = useCallback(() => {
        setSurvey(defaultSurvey);
        setHasUnsavedChanges(false);
    }, []);

    return (
        <SurveyBuilderContext.Provider
            value={{
                survey,
                hasUnsavedChanges,
                loading,
                error,
                updateSurveyField,
                addQuestion,
                removeQuestion,
                updateQuestion,
                addOption,
                removeOption,
                updateOption,
                setQuestionOptions,
                saveSurvey,
                publishSurvey,
                loadSurvey,
                resetSurvey,
            }}
        >
            {children}
        </SurveyBuilderContext.Provider>
    );
}
