import { createContext, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const ReportContext = createContext(null);

export function ReportProvider({ children }) {
    const [report, setReport] = useState(null);
    const [reports, setReports] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [isLoadingReports, setIsLoadingReports] = useState(false);
    const [error, setError] = useState("");

    return (
        <ReportContext.Provider value={{
            report,
            setReport,
            reports,
            setReports,
            isGenerating,
            setIsGenerating,
            isLoadingReport,
            setIsLoadingReport,
            isLoadingReports,
            setIsLoadingReports,
            error,
            setError,
        }}>
            {children}
        </ReportContext.Provider>
    );
}
