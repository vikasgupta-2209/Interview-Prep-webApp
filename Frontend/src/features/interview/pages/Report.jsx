import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { useReport } from "../hooks/useReport.js";
import "../style/report.scss";

function QuestionCard({ item, index }) {
    return (
        <article className="question-card">
            <span className="question-number">{String(index + 1).padStart(2, "0")}</span>
            <div className="question-content">
                <h3>{item.question}</h3>
                <p className="question-intention"><strong>What it assesses:</strong> {item.intention}</p>
                <details className="answer-guide">
                    <summary>Answer guide</summary>
                    <p>{item.answer}</p>
                </details>
            </div>
        </article>
    );
}

function EmptySection({ children }) {
    return <p className="report-empty-section">{children}</p>;
}

export default function Report() {
    const { reportId } = useParams();
    const { report, isLoadingReport, error, loadReport } = useReport();

    useEffect(() => {
        loadReport(reportId).catch(() => {});
    }, [loadReport, reportId]);

    const reportMatchesRoute = report?._id === reportId;

    if (isLoadingReport || (!reportMatchesRoute && !error)) {
        return (
            <main className="report-page report-state">
                <div className="report-state-card" role="status">
                    <span className="loading-orbit" aria-hidden="true" />
                    <h1>Preparing your report</h1>
                    <p>Loading your interview plan…</p>
                </div>
            </main>
        );
    }

    if (error || !reportMatchesRoute) {
        return (
            <main className="report-page report-state">
                <div className="report-state-card">
                    <p className="eyebrow">REPORT UNAVAILABLE</p>
                    <h1>We couldn’t open this report.</h1>
                    <p role="alert">{error || "This report may have been removed or belongs to another account."}</p>
                    <div className="report-state-actions">
                        <button type="button" className="report-primary-button" onClick={() => loadReport(reportId).catch(() => {})}>
                            Try again
                        </button>
                        <Link className="report-secondary-button" to="/">Back to dashboard</Link>
                    </div>
                </div>
            </main>
        );
    }

    const score = Math.max(0, Math.min(100, Number(report.matchScore) || 0));
    const createdAt = report.createdAt ? new Date(report.createdAt) : null;
    const formattedDate = createdAt && !Number.isNaN(createdAt.getTime())
        ? createdAt.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })
        : "Just generated";

    return (
        <main className="report-page">
            <div className="report-shell">
                <header className="report-header no-print">
                    <Link className="report-brand" to="/">
                        <span className="brand-mark">IP</span>
                        <span>Interview Prep</span>
                    </Link>
                    <div className="report-header-actions">
                        <Link className="report-secondary-button" to="/">Dashboard</Link>
                        <button className="report-primary-button" type="button" onClick={() => window.print()}>
                            Print report
                        </button>
                    </div>
                </header>

                <section className="report-hero">
                    <div className="report-hero-copy">
                        <p className="eyebrow">YOUR PERSONALIZED INTERVIEW BRIEF</p>
                        <h1>{report.title || "Interview preparation report"}</h1>
                        <p className="report-date">Generated {formattedDate}</p>
                        <p className="report-lede">A focused look at how your experience lines up with the role, with concrete ways to prepare.</p>
                    </div>
                    <div className="match-card" aria-label={`${score} percent role match`}>
                        <div className="score-ring" style={{ "--score": `${score}%` }}>
                            <div className="score-ring-inner">
                                <strong>{score}<span>%</span></strong>
                                <small>match</small>
                            </div>
                        </div>
                        <p>Role alignment</p>
                        <small>Based on the evidence in your profile</small>
                    </div>
                </section>

                <nav className="report-toc no-print" aria-label="Report sections">
                    <a href="#skill-gaps">Skill gaps</a>
                    <a href="#technical-questions">Technical questions</a>
                    <a href="#behavioral-questions">Behavioral questions</a>
                    <a href="#preparation-plan">Preparation plan</a>
                </nav>

                <section className="report-section" id="skill-gaps">
                    <div className="report-section-heading">
                        <div>
                            <p className="eyebrow">WHERE TO FOCUS</p>
                            <h2>Skill gaps</h2>
                            <p>Areas worth strengthening for this role, based on the information you shared.</p>
                        </div>
                        <span className="section-count">{report.skillGaps?.length || 0} identified</span>
                    </div>
                    {report.skillGaps?.length ? (
                        <div className="skill-gap-grid">
                            {report.skillGaps.map((gap, index) => (
                                <article className="skill-gap-card" key={`${gap.skill}-${index}`}>
                                    <div className="skill-gap-topline">
                                        <span className={`severity-dot severity-${gap.severity}`} />
                                        <span className={`severity-label severity-text-${gap.severity}`}>{gap.severity} priority</span>
                                    </div>
                                    <h3>{gap.skill}</h3>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <EmptySection>No significant skill gaps were identified from the information provided.</EmptySection>
                    )}
                </section>

                <section className="report-section" id="technical-questions">
                    <div className="report-section-heading">
                        <div>
                            <p className="eyebrow">PRACTICE WITH PURPOSE</p>
                            <h2>Technical questions</h2>
                            <p>Role-specific prompts with an explanation of what each one is looking for.</p>
                        </div>
                        <span className="section-count">{report.technicalQuestions?.length || 0} questions</span>
                    </div>
                    {report.technicalQuestions?.length ? (
                        <div className="question-list">
                            {report.technicalQuestions.map((item, index) => (
                                <QuestionCard item={item} index={index} key={`${item.question}-${index}`} />
                            ))}
                        </div>
                    ) : (
                        <EmptySection>No technical questions are available for this report.</EmptySection>
                    )}
                </section>

                <section className="report-section" id="behavioral-questions">
                    <div className="report-section-heading">
                        <div>
                            <p className="eyebrow">TELL YOUR STORY</p>
                            <h2>Behavioral questions</h2>
                            <p>Prepare honest examples that show how you work, learn, and solve problems.</p>
                        </div>
                        <span className="section-count">{report.behavioralQuestions?.length || 0} questions</span>
                    </div>
                    {report.behavioralQuestions?.length ? (
                        <div className="question-list">
                            {report.behavioralQuestions.map((item, index) => (
                                <QuestionCard item={item} index={index} key={`${item.question}-${index}`} />
                            ))}
                        </div>
                    ) : (
                        <EmptySection>No behavioral questions are available for this report.</EmptySection>
                    )}
                </section>

                <section className="report-section preparation-section" id="preparation-plan">
                    <div className="report-section-heading">
                        <div>
                            <p className="eyebrow">A PLAN YOU CAN FOLLOW</p>
                            <h2>Preparation plan</h2>
                            <p>Small, practical steps to build confidence before the interview.</p>
                        </div>
                        <span className="section-count">{report.preparationPlan?.length || 0} days</span>
                    </div>
                    {report.preparationPlan?.length ? (
                        <ol className="preparation-timeline">
                            {report.preparationPlan.map((day) => (
                                <li className="preparation-day" key={day.day}>
                                    <div className="day-marker"><span>Day</span><strong>{day.day}</strong></div>
                                    <div className="day-content">
                                        <h3>{day.focus}</h3>
                                        <ul>
                                            {day.tasks?.map((task, index) => <li key={`${day.day}-${index}`}>{task}</li>)}
                                        </ul>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <EmptySection>No preparation steps are available for this report.</EmptySection>
                    )}
                </section>

                <footer className="report-footer no-print">
                    <p>Use this report as a guide, and keep your examples grounded in your real experience.</p>
                    <Link className="report-primary-button" to="/">Create another report <span aria-hidden="true">→</span></Link>
                </footer>
            </div>
        </main>
    );
}
