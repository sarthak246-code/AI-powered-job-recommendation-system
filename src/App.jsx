import { useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import JobCard from "./components/JobCard";
import CareerAssistant from "./components/CareerAssistant";
import InterviewPreparation from "./components/InterviewPreparation/InterviewPreparation";
import jobData from "./JobDummyData";
import AIRecommendation from "./AIRecommendation";
import "./App.css";

const emptyFilters = {
  query: "",
  type: "",
  location: "",
  experience: ""
};

const sampleJobKeys = new Set(
  jobData.map((job) => `${job.title}::${job.company}`.toLowerCase())
);

function parseDate(value) {
  if (value && typeof value.toDate === "function") {
    return value.toDate();
  }

  if (value instanceof Date) {
    return value;
  }

  if (value) {
    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  return null;
}

function normalizeJob(id, data, isSample = false) {
  const postedOn = parseDate(data.postedOn);
  const sampleKey = `${data.title || ""}::${data.company || ""}`.toLowerCase();
  const ageInDays = postedOn
    ? Math.max(0, Math.floor((Date.now() - postedOn.getTime()) / 86400000))
    : null;

  return {
    ...data,
    id,
    postedOn,
    ageInDays,
    isSample: isSample || Boolean(data.isSample) || sampleJobKeys.has(sampleKey),
    skills: Array.isArray(data.skills) ? data.skills : []
  };
}

function getSampleJobs() {
  return jobData.map((job) => normalizeJob(job.id, job, true));
}

function App() {
  const [jobs, setJobs] = useState([]);
  const [jobSource, setJobSource] = useState("loading");
  const [jobMessage, setJobMessage] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("career-dashboard-theme") === "dark"
        ? "dark"
        : "light";
    } catch (error) {
      console.warn("Unable to read the saved dashboard theme:", error);
      return "light";
    }
  });

  useEffect(() => {
    let cancelled = false;
    let timeoutId;

    async function loadJobs() {
      try {
        const [{ collection, getDocsFromServer }, { db }] = await Promise.all([
          import("firebase/firestore"),
          import("./firebase.client")
        ]);
        const firestoreRequest = getDocsFromServer(collection(db, "jobs"));
        const requestTimeout = new Promise((resolve) => {
          timeoutId = window.setTimeout(
            () => resolve(null),
            12000
          );
        });
        const snapshot = await Promise.race([firestoreRequest, requestTimeout]);
        if (!snapshot) {
          throw new Error("Firestore job request timed out.");
        }
        const firestoreJobs = snapshot.docs
          .map((job) => normalizeJob(job.id, job.data()))
          .sort((first, second) => {
            const firstTime = first.postedOn?.getTime() || 0;
            const secondTime = second.postedOn?.getTime() || 0;
            return secondTime - firstTime;
          });

        if (cancelled) return;

        if (firestoreJobs.length === 0) {
          setJobs(getSampleJobs());
          setJobSource("sample");
          setJobMessage(
            "Firestore has no job listings yet, so clearly labeled sample listings are shown."
          );
          return;
        }

        setJobs(firestoreJobs);
        setJobSource("firestore");
        setJobMessage("");
      } catch (error) {
        console.error("Firestore job fetch failed:", error);

        if (!cancelled) {
          setJobs(getSampleJobs());
          setJobSource("sample");
          setJobMessage(
            "Firestore could not load job listings. Sample listings are shown instead."
          );
        }

      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    loadJobs();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("career-dashboard-theme", theme);
    } catch (error) {
      console.warn("Unable to save the dashboard theme preference:", error);
    }
  }, [theme]);

  const filteredJobs = useMemo(() => {
    const searchTerm = filters.query.trim().toLowerCase();

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        job.location,
        ...(job.skills || [])
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!searchTerm || searchableText.includes(searchTerm)) &&
        (!filters.type || job.type === filters.type) &&
        (!filters.location || job.location === filters.location) &&
        (!filters.experience || job.experience === filters.experience)
      );
    });
  }, [filters, jobs]);

  return (
    <div className={`app-shell theme-${theme}`}>
      <Navbar
        theme={theme}
        onToggleTheme={() =>
          setTheme((currentTheme) => currentTheme === "light" ? "dark" : "light")
        }
      />
      <Header />

      <main className="page-content">
        <AIRecommendation />
        <InterviewPreparation />

        <section className="jobs-section" id="jobs" aria-labelledby="jobs-title">
          <div className="section-heading jobs-heading">
            <div>
              <p className="eyebrow">Explore opportunities</p>
              <h2 id="jobs-title">Recommended job listings</h2>
              <p className="section-description">
                Search roles and compare the skills listed by each employer.
              </p>
            </div>
            <span className="listing-count">
              {filteredJobs.length} {filteredJobs.length === 1 ? "role" : "roles"}
            </span>
          </div>

          <SearchBar
            filters={filters}
            onFiltersChange={setFilters}
            onReset={() => setFilters(emptyFilters)}
          />

          {jobSource === "loading" && (
            <div className="loading-panel" role="status">
              <span className="spinner" aria-hidden="true" />
              Loading job listings from Firestore…
            </div>
          )}

          {jobMessage && (
            <div className="notice notice-warning" role="status">
              <strong>{jobSource === "sample" ? "Sample listings" : "Job listings"}</strong>
              <span>{jobMessage}</span>
            </div>
          )}

          {jobSource !== "loading" && filteredJobs.length > 0 && (
            <div className="job-grid">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} {...job} />
              ))}
            </div>
          )}

          {jobSource !== "loading" && filteredJobs.length === 0 && (
            <div className="empty-state">
              <span className="empty-state-icon" aria-hidden="true">⌕</span>
              <h3>No matching roles</h3>
              <p>Try changing a filter or clearing your search.</p>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setFilters(emptyFilters)}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">
          AI Powered Job Recommendation System
        </a>
        <p>Career insights to help you plan your next step.</p>
        <a
          href="https://github.com/sarthak246-code/AI-powered-job-recommendation-system"
          target="_blank"
          rel="noreferrer"
        >
          View source on GitHub
        </a>
      </footer>
      <CareerAssistant />
    </div>
  );
}

export default App;
