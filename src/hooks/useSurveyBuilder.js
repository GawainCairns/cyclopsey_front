import { useContext } from "react";
import { SurveyBuilderContext } from "../contexts/SurveyBuilderContext";

export function useSurveyBuilder() {
    const context = useContext(SurveyBuilderContext);
    if (!context) {
        throw new Error("useSurveyBuilder must be used within a SurveyBuilderProvider");
    }
    return context;
}
