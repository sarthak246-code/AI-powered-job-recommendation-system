const InterviewProgress = ({ questions, progress }) => {
  const totalQuestions = questions.length;
  const answeredQuestions = questions.filter((question) => progress[question.id]).length;

  return (
    <div className="interview-progress">
      <div className="interview-progress-heading">
        <h3>Preparation progress</h3>
        <span>{answeredQuestions} of {totalQuestions} understood</span>
      </div>
      <progress
        className="interview-progress-bar"
        value={answeredQuestions}
        max={Math.max(totalQuestions, 1)}
        aria-label="Interview questions understood"
      />
    </div>
  );
};

export default InterviewProgress;