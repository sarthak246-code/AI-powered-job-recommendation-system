const careerGuidanceRules = [
  {
    patterns: [/\b(resume|cv|curriculum vitae|ats|cover letter)\b/i],
    response:
      "For a stronger resume, tailor the summary and skills to the role, describe projects with action + technology + result, and keep the layout easy to scan. Use keywords that accurately match your experience; never add skills you cannot discuss."
  },
  {
    patterns: [/\b(interview|interviews|interviewing|behavioral)\b/i],
    response:
      "For interview preparation, review the role requirements, practise explaining one project clearly, and prepare examples using Situation, Task, Action, Result (STAR). For technical rounds, explain your approach before coding and test edge cases."
  },
  {
    patterns: [/\b(dsa|data structures|algorithms|leetcode|coding problems)\b/i],
    response:
      "Start DSA with arrays, strings, hash maps, stacks, and queues. For each problem, explain a simple approach first, then improve it and state time and space complexity. Practise a few problems consistently and review mistakes."
  },
  {
    patterns: [/\b(full[\s-]?stack|frontend and backend|front end and back end)\b/i],
    response:
      "A practical full-stack path is: learn HTML, CSS, and JavaScript; build interfaces with React; create APIs with a backend framework; then connect a database, validate input, and handle errors. Build and deploy a small end-to-end project as you learn."
  },
  {
    patterns: [/\b(front[\s-]?end|react|html|css|javascript|ui development)\b/i],
    response:
      "For frontend development, strengthen HTML semantics, CSS layouts and responsive design, then practise JavaScript and React components, props, state, and hooks. Build an accessible project that fetches or filters data, and deploy it so others can try it."
  },
  {
    patterns: [/\b(back[\s-]?end|node\.?js|express|api|database|server)\b/i],
    response:
      "For backend development, learn one server-side language, HTTP and REST API basics, input validation, authentication concepts, and database fundamentals. Practise by building a small API with clear error responses and tests; keep credentials in server-side secret storage."
  },
  {
    patterns: [/\b(programming language|which language|python|java|c\+\+|typescript)\b/i],
    response:
      "Choose a language based on the work you want to do, then learn its syntax, data types, functions, collections, and debugging tools. JavaScript or TypeScript is useful for web development; Python is common in scripting and data work. Focus on building projects rather than collecting languages."
  },
  {
    patterns: [/\b(roadmap|career path|where do i start|what should i learn|next step)\b/i],
    response:
      "A steady career roadmap is: choose a target role, compare its common requirements with your current skills, learn one gap at a time, build a project that demonstrates the skill, and ask for feedback. Revisit your plan as you gain experience."
  }
];

export const careerAssistantSuggestions = [
  "How do I start frontend development?",
  "What should I learn for backend development?",
  "How can I practise DSA?",
  "How can I improve my resume?",
  "How should I prepare for interviews?",
  "Can you suggest a career roadmap?"
];

export function getCareerGuidance(question) {
  const normalizedQuestion = String(question || "").trim();
  const matchingRule = careerGuidanceRules.find((rule) =>
    rule.patterns.some((pattern) => pattern.test(normalizedQuestion))
  );

  return matchingRule?.response ||
    "I can help with frontend, backend, full-stack development, programming languages, DSA, resumes, interviews, and career roadmaps. Ask about one of these topics and I will share a practical starting point.";
}
