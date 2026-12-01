import { useCallback, useContext } from "react";
import {
    createReport as createReportRequest,
    getAllReports,
    getReportById,
} from "../services/report.api.js";
import { ReportContext } from "../report.context.jsx";

function getErrorMessage(error, fallback) {
    return error.response?.data?.message || error.message || fallback;
}

export function useReport() {
    const context = useContext(ReportContext);
    if (!context) {
        throw new Error("useReport must be used within a ReportProvider.");
    }

    const {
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
    } = context;

    const createReport = useCallback(async (input) => {
        setIsGenerating(true);
        setError("");
        try {
            const data = await createReportRequest(input);
            setReport(data.report);
            setReports((current) => [
                {
                    _id: data.report._id,
                    title: data.report.title,
                    matchScore: data.report.matchScore,
                    createdAt: data.report.createdAt,
                },
                ...current.filter((item) => item._id !== data.report._id),
            ]);
            return data.report;
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Could not generate the report."));
            throw requestError;
        } finally {
            setIsGenerating(false);
        }
    }, [setError, setIsGenerating, setReport, setReports]);

    const loadReport = useCallback(async (reportId) => {
        setIsLoadingReport(true);
        setError("");
        try {
            const data = await getReportById(reportId);
            setReport(data.report);
            return data.report;
        } catch (requestError) {
            setReport(null);
            setError(getErrorMessage(requestError, "Could not load this report."));
            throw requestError;
        } finally {
            setIsLoadingReport(false);
        }
    }, [setError, setIsLoadingReport, setReport]);

    const loadReports = useCallback(async () => {
        setIsLoadingReports(true);
        try {
            const data = await getAllReports();
            setReports(data.reports);
            return data.reports;
        } catch (requestError) {
            setError(getErrorMessage(requestError, "Could not load your recent reports."));
            throw requestError;
        } finally {
            setIsLoadingReports(false);
        }
    }, [setError, setIsLoadingReports, setReports]);

    return {
        report,
        reports,
        isGenerating,
        isLoadingReport,
        isLoadingReports,
        error,
        setError,
        createReport,
        loadReport,
        loadReports,
    };
}
