import { useEffect, useRef, useState } from "react";
import {
  careerAssistantSuggestions,
  getCareerGuidance
} from "../../careerAssistantData";

const welcomeMessage = {
  id: 0,
  sender: "assistant",
  text: "Hi! I am your rule-based Career Assistant. Ask me about learning paths, skills, resumes, DSA, or interview preparation."
};

function CareerAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([welcomeMessage]);
  const [draft, setDraft] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const nextMessageId = useRef(1);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const restoreLauncherFocus = useRef(false);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      messagesEndRef.current?.scrollIntoView({ block: "end" });
    } else if (restoreLauncherFocus.current) {
      launcherRef.current?.focus();
      restoreLauncherFocus.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ block: "end" });
    }
  }, [isOpen, isTyping, messages]);

  useEffect(() => () => {
    window.clearTimeout(typingTimeoutRef.current);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape") {
        restoreLauncherFocus.current = true;
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  function closeChat() {
    restoreLauncherFocus.current = true;
    setIsOpen(false);
  }

  function sendQuestion(question) {
    const text = question.trim();
    if (!text || isTyping) return;

    const userMessage = {
      id: nextMessageId.current++,
      sender: "user",
      text
    };
    setMessages((currentMessages) => [...currentMessages, userMessage]);
    setDraft("");
    setIsTyping(true);
    typingTimeoutRef.current = window.setTimeout(() => {
      const assistantMessage = {
        id: nextMessageId.current++,
        sender: "assistant",
        text: getCareerGuidance(text)
      };
      setMessages((currentMessages) => [...currentMessages, assistantMessage]);
      setIsTyping(false);
      typingTimeoutRef.current = null;
    }, 350);
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendQuestion(draft);
  }

  function clearConversation() {
    window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = null;
    setMessages([welcomeMessage]);
    setDraft("");
    setIsTyping(false);
    inputRef.current?.focus();
  }

  return (
    <div className="career-assistant">
      <section
        id="career-chat-panel"
        className="career-chat-panel"
        aria-label="Rule-based Career Assistant"
        aria-labelledby="career-chat-title"
        role="region"
        hidden={!isOpen}
      >
          <div className="career-chat-header">
            <div className="career-chat-brand">
              <span className="career-chat-avatar" aria-hidden="true">CA</span>
              <div>
                <h2 id="career-chat-title">Career Assistant</h2>
                <p>Rule-based Career Assistant</p>
              </div>
            </div>
            <div className="career-chat-header-actions">
              <button
                className="career-chat-icon-button"
                type="button"
                onClick={clearConversation}
                aria-label="Clear conversation"
                title="Clear conversation"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                </svg>
              </button>
              <button
                className="career-chat-icon-button"
                type="button"
                onClick={closeChat}
                aria-label="Close Career Assistant"
                title="Close chat"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>

          <p className="career-chat-disclaimer">
            Practical suggestions from built-in rules. No live AI or API is used.
          </p>

          {messages.length === 1 && (
            <div
              className="career-chat-suggestions"
              aria-label="Suggested questions"
              role="group"
            >
              {careerAssistantSuggestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendQuestion(question)}
                  disabled={isTyping}
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          <div
            className="career-chat-messages"
            role="log"
            aria-label="Conversation"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((message) => (
              <div
                className={`career-chat-message career-chat-message-${message.sender}`}
                key={message.id}
              >
                <p>{message.text}</p>
              </div>
            ))}
            {isTyping && (
              <div className="career-chat-typing" role="status">
                Career Assistant is preparing a reply...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="career-chat-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="career-chat-input">
              Ask a career question
            </label>
            <input
              id="career-chat-input"
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask a career question..."
              maxLength={300}
              autoComplete="off"
              disabled={isTyping}
            />
            <button
              className="career-chat-send"
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim() || isTyping}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m21 3-7.2 18-3.7-7.1L3 10.2 21 3Zm0 0-10.9 10.9" />
              </svg>
            </button>
          </form>
      </section>

      <button
        ref={launcherRef}
        className="career-chat-launcher"
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-controls="career-chat-panel"
        aria-label="Open rule-based Career Assistant"
        hidden={isOpen}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2 1-4a7.5 7.5 0 1 1 16-5.5Z" />
          <path d="M8 11h.01M12 11h.01M16 11h.01" />
        </svg>
        <span>Career Assistant</span>
      </button>
    </div>
  );
}

export default CareerAssistant;
