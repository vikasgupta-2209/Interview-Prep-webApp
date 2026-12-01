import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useReport } from "../hooks/useReport.js";
import "../style/home.scss";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function Home() {
    const navigate = useNavigate();
    const { user, handleLogout } = useAuth();
    const {
        reports,
        isGenerating,
        isLoadingReports,
        error,
        setError,
        createReport,
        loadReports,
    } = useReport();

    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const [formError, setFormError] = useState("");
    const [logoutError, setLogoutError] = useState("");

    useEffect(() => {
        loadReports().catch(() => {});
    }, [loadReports]);

    const handleFileChange = (event) => {
        const file = event.target.files?.[0] || null;
        setFormError("");
        setResumeFile(null);

        if (!file) return;

        const extension = file.name.split(".").pop()?.toLowerCase();
        if (!["pdf", "docx", "txt"].includes(extension)) {
            setFormError("Choose a PDF, DOCX, or TXT resume file.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setFormError("Your resume must be 5 MB or smaller.");
            event.target.value = "";
            return;
        }

        setResumeFile(file);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");
        setError("");

        if (!resumeFile) {
            setFormError("Upload a PDF, DOCX, or TXT resume to continue.");
            return;
        }

        try {
            const report = await createReport({
                resumeFile,
                selfDescription,
                jobDescription,
            });
            navigate(`/report/${report._id}`);
        } catch (requestError) {
            setFormError(requestError.response?.data?.message || "We could not generate your report. Please try again.");
        }
    };

    const handleSignOut = async () => {
        setLogoutError("");
        try {
            await handleLogout();
            navigate("/login", { replace: true });
        } catch (requestError) {
            setLogoutError(requestError.response?.data?.message || "Could not sign out. Please retry.");
        }
    };

    return (
        <main className="home">
            <div className="home-shell">
                <header className="home-header">
                    <Link className="brand" to="/" aria-label="Interview Prep home">
                        <span className="brand-mark">IP</span>
                        <span>Interview Prep</span>
                    </Link>
                    <div className="account-controls">
                        <span className="account-name">{user?.username || "Your workspace"}</span>
                        <button className="sign-out-button" type="button" onClick={handleSignOut}>
                            Sign out
                        </button>
                    </div>
                </header>

                {logoutError && <p className="form-alert" role="alert">{logoutError}</p>}

                <section className="home-intro" aria-labelledby="home-title">
                    <p className="eyebrow">YOUR NEXT ROLE, BETTER PREPARED</p>
                    <h1 id="home-title">Turn your experience into a focused interview plan.</h1>
                    <p>Share the role, your background, and a resume. Get tailored questions, skill gaps, and a practical preparation plan.</p>
                </section>

                <form className="interview-form" onSubmit={handleSubmit}>
                    <div className="interview-input-group">
                        <section className="form-panel job-panel">
                            <label htmlFor="jobDescription">Job description</label>
                            <textarea
                                name="jobDescription"
                                id="jobDescription"
                                value={jobDescription}
                                onChange={(event) => setJobDescription(event.target.value)}
                                maxLength={20000}
                                placeholder="Paste the role, responsibilities, and skills you are applying for…"
                                required
                            />
                            <span className="field-hint">Include the key requirements so your report can focus on what matters.</span>
                        </section>

                        <div className="form-side">
                            <section className="form-panel upload-panel">
                                <p className="field-label">Your resume</p>
                                <input
                                    className="visually-hidden"
                                    type="file"
                                    name="resume"
                                    id="resume"
                                    accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                                    onChange={handleFileChange}
                                    required
                                />
                                <label className="file-picker" htmlFor="resume">
                                    <span className="file-picker-icon" aria-hidden="true">↑</span>
                                    <span>
                                        <strong>{resumeFile ? resumeFile.name : "Choose a resume file"}</strong>
                                        <small>PDF, DOCX, or TXT · up to 5 MB</small>
                                    </span>
                                </label>
                            </section>

                            <section className="form-panel self-description-panel">
                                <label htmlFor="selfDescription">A little about you</label>
                                <textarea
                                    name="selfDescription"
                                    id="selfDescription"
                                    value={selfDescription}
                                    onChange={(event) => setSelfDescription(event.target.value)}
                                    maxLength={5000}
                                    placeholder="What are your strengths, goals, and areas you are working on?"
                                    required
                                />
                            </section>
                        </div>
                    </div>

                    {(formError || error) && (
                        <p className="form-alert" role="alert">{formError || error}</p>
                    )}

                    <div className="form-submit-row">
                        <p>Your resume is used to create this report and is only visible to your account.</p>
                        <button className="generate-btn" type="submit" disabled={isGenerating}>
                            {isGenerating ? "Building your report…" : "Generate my Plan"}
                        </button>
                    </div>
                </form>

                <section className="recent-reports" aria-labelledby="recent-title">
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p>
                            <h2 id="recent-title">Recent reports</h2>
                        </div>
                        {isLoadingReports && <span className="loading-note">Loading…</span>}
                    </div>
                    {!isLoadingReports && reports.length === 0 ? (
                        <p className="empty-reports">Your reports will appear here after your first analysis.</p>
                    ) : (
                        <div className="report-list">
                            {reports.map((item) => (
                                <Link className="report-list-item" to={`/report/${item._id}`} key={item._id}>
                                    <span className="report-list-title">{item.title || "Interview report"}</span>
                                    <span className="report-list-meta">
                                        {Number.isFinite(item.matchScore) ? `${item.matchScore}% match` : "View report"}
                                        {item.createdAt && ` · ${new Date(item.createdAt).toLocaleDateString()}`}
                                    </span>
                                    <span className="report-list-arrow" aria-hidden="true">↗</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
