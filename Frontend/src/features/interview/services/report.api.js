import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
    withCredentials: true,
});

export async function createReport({ resumeFile, selfDescription, jobDescription }) {
    const formData = new FormData();
    formData.append("jobDescription", jobDescription);
    formData.append("selfDescription", selfDescription);
    formData.append("resume", resumeFile);

    const response = await api.post("/report/create", formData, {
        timeout: 120_000,
    });
    return response.data;
}

export async function getReportById(reportId) {
    const response = await api.get(`/report/${encodeURIComponent(reportId)}`);
    return response.data;
}

export async function getAllReports() {
    const response = await api.get("/report/");
    return response.data;
}
