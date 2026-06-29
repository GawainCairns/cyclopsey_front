import { useContext } from "react";
import { SurveyResponseContext } from "../contexts/SurveyResponseContext";

export function useSurveyResponse() {
    const context = useContext(SurveyResponseContext);
    if (!context) {
        throw new Error("useSurveyResponse must be used within a SurveyResponseProvider");
    }
    return context;
}
