import { useEffect, useState } from "react";
import InterviewQuestion from "../InterviewQuestion/InterviewQuestion";
import InterviewProgress from "../InterviewProgress/InterviewProgress";
import "./InterviewPreparation.css";

const questionBank = [
  {
    id: "frontend-easy-html",
    role: "frontend",
    difficulty: "easy",
    question: "What is semantic HTML, and why is it useful?",
    answer: "Semantic HTML uses elements such as <main>, <nav>, and <article> to describe the purpose of content. It improves accessibility, document structure, and maintainability."
  },
  {
    id: "frontend-easy-css",
    role: "frontend",
    difficulty: "easy",
    question: "What is the difference between Flexbox and CSS Grid?",
    answer: "Flexbox is mainly for arranging items along one dimension, either a row or a column. Grid is designed for two-dimensional row and column layouts."
  },
  {
    id: "frontend-medium-state",
    role: "frontend",
    difficulty: "medium",
    question: "How do props and state differ in React?",
    answer: "Props are values passed from a parent component. State is component-owned data that can change over time and cause the UI to render again."
  },
  {
    id: "frontend-medium-effects",
    role: "frontend",
    difficulty: "medium",
    question: "When should an effect clean up after itself?",
    answer: "Clean up subscriptions, timers, event listeners, and cancellable requests when dependencies change or the component unmounts. This prevents stale work and resource leaks."
  },
  {
    id: "frontend-hard-rendering",
    role: "frontend",
    difficulty: "hard",
    question: "How would you investigate and reduce unnecessary React renders?",
    answer: "Profile first, then inspect state ownership and prop identity. Keep state near its consumers, avoid needless updates, and memoize expensive work or stable props only when profiling justifies it."
  },
  {
    id: "frontend-hard-accessibility",
    role: "frontend",
    difficulty: "hard",
    question: "How would you make a custom interactive component accessible?",
    answer: "Start with semantic HTML and native controls. Ensure keyboard operation, visible focus, meaningful labels and state, correct focus management, and test with assistive technology."
  },
  {
    id: "backend-easy-api",
    role: "backend",
    difficulty: "easy",
    question: "What is a REST API?",
    answer: "A REST API exposes resources through HTTP and uses standard methods such as GET, POST, PUT, and DELETE. Responses commonly use JSON and meaningful HTTP status codes."
  },
  {
    id: "backend-easy-status",
    role: "backend",
    difficulty: "easy",
    question: "What do common HTTP status code groups mean?",
    answer: "2xx indicates success, 3xx redirects, 4xx usually indicates a client/request issue, and 5xx indicates a server-side failure."
  },
  {
    id: "backend-medium-auth",
    role: "backend",
    difficulty: "medium",
    question: "How should an API validate incoming data?",
    answer: "Validate types, required fields, lengths, and allowed values at the boundary. Reject invalid input with a clear 4xx response, and never trust client-side validation alone."
  },
  {
    id: "backend-medium-secrets",
    role: "backend",
    difficulty: "medium",
    question: "Where should an application store credentials?",
    answer: "Store private credentials in server-side environment configuration or a secret manager with restricted access. Never expose them in browser code or committed source files."
  },
  {
    id: "backend-hard-transactions",
    role: "backend",
    difficulty: "hard",
    question: "When would you use a database transaction?",
    answer: "Use a transaction when multiple database changes must succeed or fail together to preserve invariants. Keep transactions focused and handle conflicts or retries according to the database's behavior."
  },
  {
    id: "backend-hard-idempotency",
    role: "backend",
    difficulty: "hard",
    question: "Why is idempotency important for an API operation?",
    answer: "Idempotency lets a repeated request have the same intended effect as one request. It helps clients safely retry after network failures without accidentally duplicating operations."
  },
  {
    id: "fullstack-easy-http",
    role: "fullstack",
    difficulty: "easy",
    question: "What happens when a browser requests a web page?",
    answer: "The browser resolves the host, sends an HTTP request, receives a response, and parses the returned resources. It then builds the page structure and styles, runs JavaScript, and paints the UI."
  },
  {
    id: "fullstack-easy-json",
    role: "fullstack",
    difficulty: "easy",
    question: "What is JSON commonly used for in web applications?",
    answer: "JSON is a text format commonly used to represent structured data exchanged between a browser and an API. JavaScript can parse and serialize it with JSON.parse and JSON.stringify."
  },
  {
    id: "fullstack-medium-errors",
    role: "fullstack",
    difficulty: "medium",
    question: "How do you handle an API failure in a full-stack application?",
    answer: "Return an appropriate status and safe error message from the server. On the client, show a clear error or retry option, preserve useful existing state, and avoid exposing internal details."
  },
  {
    id: "fullstack-medium-cors",
    role: "fullstack",
    difficulty: "medium",
    question: "What problem does CORS address?",
    answer: "CORS is a browser-enforced mechanism that lets a server specify which cross-origin web pages may read its responses. The server must configure the appropriate origins and methods."
  },
  {
    id: "fullstack-hard-security",
    role: "fullstack",
    difficulty: "hard",
    question: "How do you protect secrets in a web application?",
    answer: "Keep private credentials on trusted server infrastructure or a secret manager, restrict access, rotate credentials when needed, and avoid embedding them in frontend bundles or source control."
  },
  {
    id: "fullstack-hard-caching",
    role: "fullstack",
    difficulty: "hard",
    question: "What should you consider when caching API responses?",
    answer: "Consider freshness, invalidation, authorization, cache keys, and whether data is safe to share. Use appropriate cache headers and avoid caching sensitive or user-specific responses publicly."
  }
];

const progressStorageKey = "career-dashboard-interview-progress";

async function fetchInterviewQuestions(role, difficulty) {
  return questionBank.filter(
    (question) =>
      question.role === role && question.difficulty === difficulty
  );
}

function loadProgress() {
  try {
    const savedProgress = localStorage.getItem(progressStorageKey);
    const parsedProgress = savedProgress ? JSON.parse(savedProgress) : {};
    if (!parsedProgress || typeof parsedProgress !== "object" || Array.isArray(parsedProgress)) {
      throw new Error("Saved interview progress has an invalid format.");
    }

    return { progress: parsedProgress, error: "" };
  } catch (error) {
    console.warn("Unable to load saved interview progress:", error);
    return {
      progress: {},
      error: "Saved progress could not be loaded. You can still use interview practice."
    };
  }
}

function InterviewPreparation() {
  const [role, setRole] = useState("frontend");
  const [difficulty, setDifficulty] = useState("easy");
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerVisible, setAnswerVisible] = useState(false);
  const [progressState, setProgressState] = useState(loadProgress);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions() {
      try {
        const filteredQuestions = await fetchInterviewQuestions(role, difficulty);
        if (!cancelled) {
          setQuestions(filteredQuestions);
          setLoadError("");
          setCurrentQuestionIndex(0);
          setAnswerVisible(false);
        }
      } catch (error) {
        console.error("Unable to load interview questions:", error);
        if (!cancelled) {
          setQuestions([]);
          setLoadError("Interview questions could not be loaded. Please try another filter.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, [role, difficulty]);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = progressState.progress;

  function updateFilter(setFilter, value, currentValue) {
    if (value === currentValue) return;
    setIsLoading(true);
    setCurrentQuestionIndex(0);
    setAnswerVisible(false);
    setFilter(value);
  }

  function handleAnswer(questionId, isUnderstood) {
    const nextProgress = { ...progress, [questionId]: isUnderstood };
    let error = "";

    try {
      localStorage.setItem(progressStorageKey, JSON.stringify(nextProgress));
    } catch (storageError) {
      console.error("Unable to save interview progress:", storageError);
      error = "Progress is not being saved on this device.";
    }

    setProgressState({ progress: nextProgress, error });
  }

  function showNextQuestion() {
    setCurrentQuestionIndex((index) => Math.min(index + 1, questions.length - 1));
    setAnswerVisible(false);
  }

  function showPreviousQuestion() {
    setCurrentQuestionIndex((index) => Math.max(index - 1, 0));
    setAnswerVisible(false);
  }

  return (
    <section
      className="interview-section"
      id="interview-preparation"
      aria-labelledby="interview-preparation-title"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Practice with a plan</p>
          <h2 id="interview-preparation-title">Interview preparation</h2>
          <p className="section-description">
            Choose a role and difficulty, reveal an answer, and track questions you understand.
          </p>
        </div>
      </div>

      <div className="interview-card">
        <div className="interview-filter-group" role="group" aria-label="Interview role">
          <span className="interview-filter-label">Role</span>
          {[
            ["frontend", "Frontend"],
            ["backend", "Backend"],
            ["fullstack", "Full stack"]
          ].map(([value, label]) => (
            <button
              className="interview-filter-button"
              type="button"
              key={value}
              aria-pressed={role === value}
              onClick={() => updateFilter(setRole, value, role)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="interview-filter-group" role="group" aria-label="Question difficulty">
          <span className="interview-filter-label">Difficulty</span>
          {[
            ["easy", "Beginner"],
            ["medium", "Intermediate"],
            ["hard", "Advanced"]
          ].map(([value, label]) => (
            <button
              className="interview-filter-button"
              type="button"
              key={value}
              aria-pressed={difficulty === value}
              onClick={() => updateFilter(setDifficulty, value, difficulty)}
            >
              {label}
            </button>
          ))}
        </div>

        {progressState.error && (
          <p className="interview-notice" role="status">{progressState.error}</p>
        )}
        {loadError && <p className="interview-error" role="alert">{loadError}</p>}

        {isLoading ? (
          <div className="interview-empty-state" role="status">Loading interview questions...</div>
        ) : currentQuestion ? (
          <>
            <InterviewQuestion
              question={currentQuestion}
              isUnderstood={progress[currentQuestion.id] === true}
              showAnswer={answerVisible}
              onAnswer={handleAnswer}
              onToggleAnswer={() => setAnswerVisible((visible) => !visible)}
            />
            <div className="interview-question-navigation">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <div>
                <button
                  className="interview-nav-button"
                  type="button"
                  onClick={showPreviousQuestion}
                  disabled={currentQuestionIndex === 0}
                >
                  Previous
                </button>
                <button
                  className="interview-nav-button interview-nav-primary"
                  type="button"
                  onClick={showNextQuestion}
                  disabled={currentQuestionIndex >= questions.length - 1}
                >
                  Next question
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="interview-empty-state" role="status">
            No questions are available for this role and difficulty.
          </div>
        )}

        <InterviewProgress questions={questions} progress={progress} />
      </div>
    </section>
  );
}

export default InterviewPreparation;
