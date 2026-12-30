import { useState } from "react";
import { analyzeSkills, roleData } from "./roleData";
import { firebaseConfig } from "./firebase.config";

const initialRole = "Frontend Developer";
const initialSkills = "HTML, CSS, JavaScript, React";
const roadmapProgressStorageKey = "career-dashboard-learning-progress";

function loadRoadmapProgress() {
  try {
    const storedProgress = localStorage.getItem(roadmapProgressStorageKey);
    if (!storedProgress) return {};

    const parsedProgress = JSON.parse(storedProgress);
    if (!parsedProgress || typeof parsedProgress !== "object" || Array.isArray(parsedProgress)) {
      throw new Error("Saved learning progress has an invalid format.");
    }

    return parsedProgress;
  } catch (error) {
    console.warn("Unable to load saved learning progress:", error);
    return {};
  }
}

function getRecommendationEndpoint() {
  const configuredEndpoint = import.meta.env.VITE_RECOMMENDATIONS_URL?.trim();
  if (configuredEndpoint) return configuredEndpoint;

  if (import.meta.env.DEV) {
    return `http://127.0.0.1:5001/${firebaseConfig.projectId}/us-central1/getJobRecommendations`;
  }

  return `https://us-central1-${firebaseConfig.projectId}.cloudfunctions.net/getJobRecommendations`;
}

function buildFallback(skills, jobRole, analysis) {
  return [
    "LOCAL RULE-BASED CAREER GUIDANCE",
    "",
    `Selected job role: ${jobRole}`,
    `Skill checklist match: ${analysis.matchPercentage}%`,
    "",
    `Matching skills: ${analysis.matchedSkills.length ? analysis.matchedSkills.join(", ") : "None yet"}`,
    `Skills to build: ${analysis.missingSkills.length ? analysis.missingSkills.join(", ") : "All checklist skills matched"}`,
    "",
    "Suggested learning roadmap:",
    ...analysis.roadmap.map((step, index) => `${index + 1}. ${step}`),
    "",
    `Skills entered: ${skills.trim() || "None"}`,
    "",
    "This is a local checklist-based estimate, not Gemini output or a hiring score."
  ].join("\n");
}

function AIRecommendation() {
  const [skills, setSkills] = useState(initialSkills);
  const [jobRole, setJobRole] = useState(initialRole);
  const [jobDescription, setJobDescription] = useState(
    roleData[initialRole].description
  );
  const [recommendation, setRecommendation] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("demo");
  const [modeMessage, setModeMessage] = useState(
    "Skill matching runs locally. Gemini will be used only after a successful response from the secure Firebase Function."
  );
  const [formError, setFormError] = useState("");
  const [roadmapProgress, setRoadmapProgress] = useState(loadRoadmapProgress);
  const [roadmapStorageError, setRoadmapStorageError] = useState("");

  const analysis = analyzeSkills(skills, jobRole);
  const roleRoadmapProgress = roadmapProgress[jobRole] || {};
  const completedRoadmapTasks = analysis
    ? analysis.roadmap.filter((_, index) => roleRoadmapProgress[index]).length
    : 0;
  const pendingRoadmapTasks = (analysis?.roadmap.length || 0) - completedRoadmapTasks;
  const roadmapProgressPercentage = analysis?.roadmap.length
    ? Math.round((completedRoadmapTasks / analysis.roadmap.length) * 100)
    : 0;
  let readinessStatus = "In progress";
  if (analysis.missingSkills.length === 0) {
    readinessStatus = "Checklist complete";
  } else if (analysis.matchedSkills.length === 0) {
    readinessStatus = "Getting started";
  }

  function saveRoadmapProgress(nextProgress) {
    try {
      localStorage.setItem(roadmapProgressStorageKey, JSON.stringify(nextProgress));
      setRoadmapStorageError("");
    } catch (error) {
      console.error("Unable to save learning progress:", error);
      setRoadmapStorageError("Learning progress could not be saved on this device.");
    }
  }

  function handleRoadmapTaskChange(index, isCompleted) {
    const nextProgress = {
      ...roadmapProgress,
      [jobRole]: {
        ...roleRoadmapProgress,
        [index]: isCompleted
      }
    };

    setRoadmapProgress(nextProgress);
    saveRoadmapProgress(nextProgress);
  }

  function resetRoadmapProgress() {
    const nextProgress = { ...roadmapProgress };
    delete nextProgress[jobRole];
    setRoadmapProgress(nextProgress);
    saveRoadmapProgress(nextProgress);
  }

  function handleRoleChange(event) {
    const selectedRole = event.target.value;
    setJobRole(selectedRole);
    setJobDescription(roleData[selectedRole].description);
    setRecommendation("");
    setFormError("");
    setMode("demo");
    setModeMessage(
      "Skill matching runs locally. Gemini has not generated a recommendation for this role yet."
    );
  }

  function resetAnalysis() {
    setSkills(initialSkills);
    setJobRole(initialRole);
    setJobDescription(roleData[initialRole].description);
    setRecommendation("");
    setFormError("");
    setMode("demo");
    setModeMessage(
      "Analysis reset. Skill matching is local until Gemini responds successfully."
    );
  }

  function markAnalysisChanged() {
    setRecommendation("");
    setMode("demo");
    setModeMessage(
      "Inputs changed. Gemini guidance is not current; the skill checklist is still calculated locally."
    );
  }

  async function getRecommendation(event) {
    event.preventDefault();
    setFormError("");
    setRecommendation("");

    if (!analysis || !skills.trim()) {
      setFormError("Enter at least one skill to get a useful career analysis.");
      return;
    }

    setLoading(true);
    setMode("checking");
    setModeMessage("Checking the secure Gemini recommendation service…");

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(getRecommendationEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          skills: skills.split(",").map((skill) => skill.trim()).filter(Boolean),
          jobRole,
          jobDescription
        }),
        signal: controller.signal
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("The recommendation service returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(data.error || `The recommendation service returned HTTP ${response.status}.`);
      }

      if (typeof data.recommendation !== "string" || !data.recommendation.trim()) {
        throw new Error("The recommendation service returned an empty response.");
      }

      setRecommendation(data.recommendation.trim());
      setMode("live");
      setModeMessage(
        "Gemini generated the career guidance through the Firebase Function. Skill percentages remain a local checklist estimate."
      );
    } catch (error) {
      console.warn("Live recommendation failed; using local rule-based guidance:", error);
      setRecommendation(buildFallback(skills, jobRole, analysis));
      setMode("demo");

      const detail = error instanceof TypeError
        ? "The Firebase Function could not be reached. Check the local emulator or deployed function URL."
        : error.name === "AbortError"
          ? "The request timed out. Check the Firebase Function and try again."
        : error.message;
      setModeMessage(
        `Gemini is unavailable (${detail}). Demo Mode Active: the local rule-based recommendation is shown instead.`
      );
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  return (
    <section className="analysis-section" id="analysis" aria-labelledby="analysis-title">
      <div className="print-report-header">
        <p>AI Powered Job Recommendation System</p>
        <h1>Career analysis report</h1>
        <span>Target role: {jobRole}</span>
      </div>
      <div className="section-heading analysis-heading">
        <div>
          <p className="eyebrow">Your career snapshot</p>
          <h2 id="analysis-title">Know where you stand</h2>
          <p className="section-description">
            Compare your skills with a role checklist and turn the gaps into next steps.
          </p>
        </div>
        <span className={`mode-badge mode-${mode}`} role="status" aria-live="polite">
          <span className="mode-dot" aria-hidden="true" />
          {mode === "live" ? "Live AI Mode" : mode === "checking" ? "Connecting…" : "Demo Mode Active"}
        </span>
      </div>

      <div className="analysis-layout">
        <form className="analysis-form-card" onSubmit={getRecommendation}>
          <div className="card-heading">
            <span className="card-step">01</span>
            <div>
              <h3>Tell us about your goal</h3>
              <p>Choose a role and enter the skills you already have.</p>
            </div>
          </div>

          <label className="form-field" htmlFor="job-role">
            <span>Target role</span>
            <select id="job-role" value={jobRole} onChange={handleRoleChange}>
              {Object.keys(roleData).map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </label>

          <label className="form-field" htmlFor="current-skills">
            <span>Your skills</span>
            <textarea
              id="current-skills"
              value={skills}
              onChange={(event) => {
                setSkills(event.target.value);
                markAnalysisChanged();
                setFormError("");
              }}
              rows={3}
              placeholder="For example: HTML, CSS, JavaScript, React"
              aria-describedby="skills-help"
            />
            <small id="skills-help">Separate skills with commas. Common aliases like “JS” are recognized.</small>
          </label>

          <label className="form-field" htmlFor="job-description">
            <span>Role description <span className="optional-label">Optional to edit</span></span>
            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(event) => {
                setJobDescription(event.target.value);
                markAnalysisChanged();
              }}
              rows={4}
            />
          </label>

          <div className="required-skills">
            <div className="subsection-title">
              <span>Role skill checklist</span>
              <span>{analysis.requiredSkills.length} skills</span>
            </div>
            <div className="skill-list">
              {analysis.requiredSkills.map((skill) => (
                <span className="skill-tag" key={skill}>{skill}</span>
              ))}
            </div>
          </div>

          {formError && <p className="form-error" role="alert">{formError}</p>}

          <div className="analysis-actions">
            <button className="button button-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner spinner-light" /> Generating…</> : "Get career guidance"}
            </button>
            <button
              className="button button-secondary"
              type="button"
              onClick={resetAnalysis}
              disabled={loading}
            >
              Reset analysis
            </button>
          </div>
        </form>

        <div className="analysis-results">
          <article className="match-card">
            <div className="match-card-heading">
              <div>
                <p className="eyebrow">Current role fit</p>
                <h3>Skill match</h3>
              </div>
              <div
                className="match-ring"
                style={{ "--match-value": `${analysis.matchPercentage}%` }}
                role="progressbar"
                aria-label="Skill checklist match"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={analysis.matchPercentage}
              >
                <span>{analysis.matchPercentage}<small>%</small></span>
              </div>
            </div>
            <p className="match-explainer">
              Based on {analysis.requiredSkills.length} checklist skills for {jobRole}.
              This is not a hiring score.
            </p>
            <div className="skill-summary">
              <div className="summary-item">
                <span className="summary-icon summary-total" aria-hidden="true">◎</span>
                <span><strong>{analysis.requiredSkills.length}</strong><small>Total skills</small></span>
              </div>
              <div className="summary-item">
                <span className="summary-icon summary-matched" aria-hidden="true">✓</span>
                <span><strong>{analysis.matchedSkills.length}</strong><small>Matched</small></span>
              </div>
              <div className="summary-item">
                <span className="summary-icon summary-missing" aria-hidden="true">＋</span>
                <span><strong>{analysis.missingSkills.length}</strong><small>To learn</small></span>
              </div>
            </div>
            <section className="readiness-summary" aria-labelledby="readiness-summary-title">
              <div className="readiness-summary-heading">
                <h4 id="readiness-summary-title">Career readiness</h4>
                <span
                  className={`readiness-status ${
                    readinessStatus === "Checklist complete" ? "readiness-status-complete" : ""
                  }`}
                >
                  {readinessStatus}
                </span>
              </div>
              <div className="readiness-summary-details">
                <p>
                  <span>Next skill to learn</span>
                  <strong>{analysis.missingSkills[0] || "All checklist skills matched"}</strong>
                </p>
                <p>
                  <span>Roadmap progress</span>
                  <strong>{completedRoadmapTasks} of {analysis.roadmap.length} tasks</strong>
                </p>
              </div>
              <p className="readiness-disclaimer">
                Checklist-based preparation snapshot, not a hiring probability.
              </p>
            </section>
          </article>

          <article className="skills-card">
            <div className="skills-card-section">
              <div className="subsection-title">
                <h3><span className="section-dot dot-green" /> Matching skills</h3>
                <span>{analysis.matchedSkills.length}</span>
              </div>
              <div className="skill-list">
                {analysis.matchedSkills.length > 0
                  ? analysis.matchedSkills.map((skill) => (
                      <span className="skill-tag skill-tag-match" key={skill}>{skill}</span>
                    ))
                  : <p className="muted-copy">No matches yet. Add skills you know above.</p>}
              </div>
            </div>
            <div className="skills-card-divider" />
            <div className="skills-card-section">
              <div className="subsection-title">
                <h3><span className="section-dot dot-orange" /> Skills to develop</h3>
                <span>{analysis.missingSkills.length}</span>
              </div>
              <div className="skill-list">
                {analysis.missingSkills.length > 0
                  ? analysis.missingSkills.map((skill) => (
                      <span className="skill-tag skill-tag-gap" key={skill}>{skill}</span>
                    ))
                  : <p className="muted-copy">All checklist skills are matched.</p>}
              </div>
            </div>
          </article>

          <article className="roadmap-card">
            <div className="card-heading compact-heading">
              <span className="roadmap-icon" aria-hidden="true">↗</span>
              <div>
                <h3>Your learning roadmap</h3>
                <p>Practical steps for the role you selected.</p>
              </div>
            </div>
            <div className="roadmap-progress">
              <div className="roadmap-progress-heading">
                <span>Learning progress</span>
                <strong>{roadmapProgressPercentage}%</strong>
              </div>
              <progress
                className="roadmap-progress-bar"
                value={completedRoadmapTasks}
                max={Math.max(analysis.roadmap.length, 1)}
                aria-label={`${jobRole} learning roadmap progress`}
                aria-valuetext={`${completedRoadmapTasks} of ${analysis.roadmap.length} tasks completed`}
              />
              <div className="roadmap-progress-counts" aria-live="polite">
                <span>{completedRoadmapTasks} completed</span>
                <span>{pendingRoadmapTasks} pending</span>
              </div>
              <button
                className="button button-secondary roadmap-reset-button"
                type="button"
                onClick={resetRoadmapProgress}
                disabled={completedRoadmapTasks === 0}
              >
                Reset learning progress
              </button>
              {roadmapStorageError && (
                <p className="roadmap-storage-error" role="status">{roadmapStorageError}</p>
              )}
            </div>
            <ol className="roadmap-list">
              {analysis.roadmap.map((step, index) => (
                <li key={`${jobRole}-${index}`}>
                  <span className="roadmap-number">{String(index + 1).padStart(2, "0")}</span>
                  <label className="roadmap-task">
                    <input
                      type="checkbox"
                      checked={Boolean(roleRoadmapProgress[index])}
                      onChange={(event) =>
                        handleRoadmapTaskChange(index, event.target.checked)
                      }
                    />
                    <span className={roleRoadmapProgress[index] ? "roadmap-task-complete" : ""}>
                      {step}
                    </span>
                  </label>
                </li>
              ))}
            </ol>
          </article>
        </div>
      </div>

      <article className={`recommendation-card ${mode === "live" ? "recommendation-live" : ""}`}>
        <div className="recommendation-header">
          <div>
            <p className="eyebrow">Career guidance</p>
            <h3>{mode === "live" ? "Gemini recommendation" : "Local recommendation"}</h3>
          </div>
          <button
            className="button button-outline print-button"
            type="button"
            onClick={() => window.print()}
          >
            Download report <span aria-hidden="true">↓</span>
          </button>
        </div>
        <p className={`mode-message ${mode === "live" ? "mode-message-live" : ""}`} role="status">
          {modeMessage}
        </p>
        {recommendation ? (
          <pre className="recommendation-text">{recommendation}</pre>
        ) : (
          <div className="recommendation-placeholder">
            <span className="placeholder-spark" aria-hidden="true">✦</span>
            <p>Generate career guidance to see practical recommendations here.</p>
          </div>
        )}
        <p className="print-disclaimer">
          Skill match is a checklist-based estimate, not a hiring decision or guarantee.
        </p>
      </article>
    </section>
  );
}

export default AIRecommendation;
