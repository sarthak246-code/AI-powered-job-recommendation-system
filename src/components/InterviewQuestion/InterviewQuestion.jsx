const InterviewQuestion = ({
  question,
  onAnswer,
  onToggleAnswer,
  showAnswer,
  isUnderstood
}) => {
  return (
    <article className="interview-question-card" aria-labelledby="interview-question-title">
      <span className="interview-question-difficulty">{question.difficulty}</span>
      <h3 id="interview-question-title">{question.question}</h3>
      {showAnswer && <p className="interview-answer">{question.answer}</p>}
      <div className="interview-question-actions">
        <button
          className="interview-nav-button"
          type="button"
          onClick={onToggleAnswer}
          aria-expanded={showAnswer}
        >
          {showAnswer ? "Hide answer" : "Show answer"}
        </button>
        <button
          className="interview-nav-button interview-nav-primary"
          type="button"
          onClick={() => onAnswer(question.id, !isUnderstood)}
          aria-pressed={isUnderstood}
        >
          {isUnderstood ? "Understood" : "Mark as understood"}
        </button>
      </div>
    </article>
  );
};

export default InterviewQuestion;