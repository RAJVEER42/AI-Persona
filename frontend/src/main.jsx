import React from "react";
import { createRoot } from "react-dom/client";
import {
  Circle,
  Square,
  Triangle,
  Send,
  RotateCcw,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import "./styles.css";

const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? "http://localhost:5000" : "");

const PERSONAS = [
  {
    id: "anshuman",
    name: "Anshuman Singh",
    short: "Anshuman",
    title: "Strict + Conceptual",
    accent: "red",
    color: "#D02020",
    Shape: Circle,
    intro: "Define it properly. Co-founder of Scaler — IIT Roorkee → Facebook. Demands precision.",
    starters: [
      "What is a stack? Define it precisely.",
      "Why do we need indexes in databases?",
      "Explain time complexity from first principles."
    ],
    greeting:
      "Ask clearly. Vague questions get vague answers — and I will not let you get away with that. State your question precisely."
  },
  {
    id: "kshitij",
    name: "Kshitij Mrigank",
    short: "Kshitij",
    title: "Interactive + Pattern-Driven",
    accent: "blue",
    color: "#1040C0",
    Shape: Square,
    intro: "Scaler instructor. Teaches by Socratic dialogue — pattern-first DSA and interview prep.",
    starters: [
      "How do I solve two sum efficiently?",
      "Walk me through sliding window patterns.",
      "How should I think about binary search problems?"
    ],
    greeting:
      "Bring a problem. Tell me the constraints first, then the brute force — and we'll work toward the optimal pattern together."
  },
  {
    id: "abhimanyu",
    name: "Abhimanyu Saxena",
    short: "Abhimanyu",
    title: "Chill + Practical",
    accent: "yellow",
    color: "#F0C020",
    Shape: Triangle,
    intro: "Co-founder of Scaler — IIIT Hyderabad → Facebook. Translates anything into plain English.",
    starters: [
      "What is an API in plain English?",
      "Why should I learn system design early?",
      "How do I think about my career as an engineer?"
    ],
    greeting:
      "Hey — ask anything. Tech, career, system design, whatever's on your mind. We'll keep it simple and practical."
  }
];

const personaById = (id) => PERSONAS.find((p) => p.id === id) || PERSONAS[0];

function GeometricLogo() {
  return (
    <span className="logo" aria-hidden="true">
      <span className="logoShape logoCircle" />
      <span className="logoShape logoSquare" />
      <span className="logoShape logoTriangle" />
    </span>
  );
}

function PersonaTabs({ activeId, onSwitch }) {
  return (
    <nav className="tabs" aria-label="Switch persona">
      {PERSONAS.map((p) => {
        const isActive = p.id === activeId;
        const Shape = p.Shape;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSwitch(p.id)}
            className={`tab tab-${p.accent} ${isActive ? "tabActive" : ""}`}
            aria-pressed={isActive}
          >
            <span className="tabShape" aria-hidden="true">
              <Shape strokeWidth={3} />
            </span>
            <span className="tabLabel">
              <strong>{p.short}</strong>
              <small>{p.title}</small>
            </span>
          </button>
        );
      })}
    </nav>
  );
}

function ActivePersonaBanner({ persona }) {
  const Shape = persona.Shape;
  return (
    <section className={`banner banner-${persona.accent}`} aria-live="polite">
      <span className="bannerEyebrow">Active Persona</span>
      <div className="bannerRow">
        <span className="bannerShape" aria-hidden="true">
          <Shape strokeWidth={3} />
        </span>
        <div>
          <h1>{persona.name}</h1>
          <p>{persona.title}</p>
        </div>
      </div>
      <p className="bannerIntro">{persona.intro}</p>
    </section>
  );
}

function MessageBubble({ message, persona }) {
  const isUser = message.role === "user";
  if (isUser) {
    return (
      <article className="msgRow msgRowUser">
        <div className="bubble bubbleUser">
          <p>{message.text}</p>
        </div>
        <span className="bubbleAvatar bubbleAvatarUser" aria-hidden="true">YOU</span>
      </article>
    );
  }

  const Shape = persona.Shape;
  const isError = message.kind === "error";
  return (
    <article className="msgRow msgRowAssistant">
      <span
        className={`bubbleAvatar bubbleAvatarAssistant avatar-${persona.accent}`}
        aria-hidden="true"
      >
        <Shape strokeWidth={3} />
      </span>
      <div className={`bubble bubbleAssistant ${isError ? "bubbleError" : ""}`}>
        {isError && (
          <span className="errorTag">
            <AlertTriangle size={14} strokeWidth={3} /> CONNECTION ERROR
          </span>
        )}
        <p>{message.text}</p>
        {message.source === "fallback" && (
          <small className="bubbleNote">Local fallback — Gemini key not configured</small>
        )}
      </div>
    </article>
  );
}

function TypingIndicator({ persona }) {
  const Shape = persona.Shape;
  return (
    <article className="msgRow msgRowAssistant">
      <span
        className={`bubbleAvatar bubbleAvatarAssistant avatar-${persona.accent}`}
        aria-hidden="true"
      >
        <Shape strokeWidth={3} />
      </span>
      <div className="typingBubble" aria-label={`${persona.short} is typing`}>
        <span /><span /><span />
      </div>
    </article>
  );
}

function App() {
  const [activeId, setActiveId] = React.useState("anshuman");
  const [messages, setMessages] = React.useState(() => [
    { role: "assistant", text: PERSONAS[0].greeting }
  ]);
  const [input, setInput] = React.useState("");
  const [isTyping, setIsTyping] = React.useState(false);
  const messagesEndRef = React.useRef(null);
  const persona = personaById(activeId);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  function switchPersona(nextId) {
    if (nextId === activeId) return;
    const next = personaById(nextId);
    setActiveId(nextId);
    setMessages([{ role: "assistant", text: next.greeting }]);
    setInput("");
    setIsTyping(false);
  }

  function resetConversation() {
    setMessages([{ role: "assistant", text: persona.greeting }]);
    setInput("");
    setIsTyping(false);
  }

  async function sendMessage(rawText) {
    const text = (rawText ?? input).trim();
    if (!text || isTyping) return;

    const userMessage = { role: "user", text };
    const historyForApi = messages
      .filter((m) => m.kind !== "error")
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personaId: activeId,
          message: text,
          history: historyForApi
        })
      });

      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.error || `Request failed (${response.status})`);
      }

      const data = await response.json();
      // Tiny pause so the typing indicator feels real
      await new Promise((r) => setTimeout(r, 280));
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.text, source: data.source }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          kind: "error",
          text:
            "I could not reach the backend. Make sure the Express server is running and the API URL is correct."
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <div className="app">
      <header className="topBar">
        <div className="topBarInner">
          <div className="brand">
            <GeometricLogo />
            <div className="brandText">
              <strong>SCALER PERSONAS</strong>
              <small>Bauhaus chat · Gemini · system prompts</small>
            </div>
          </div>
          <div className="topMeta">
            <span className="metaPill">
              <Sparkles size={14} strokeWidth={3} /> 3 personas
            </span>
          </div>
        </div>
        <PersonaTabs activeId={activeId} onSwitch={switchPersona} />
      </header>

      <main className="main">
        <ActivePersonaBanner persona={persona} />

        <section className="chatBlock" aria-label={`Chat with ${persona.name}`}>
          <div className="chatHead">
            <h2>CONVERSATION</h2>
            <button
              type="button"
              className="resetBtn"
              onClick={resetConversation}
              aria-label="Reset conversation"
            >
              <RotateCcw size={16} strokeWidth={3} /> RESET
            </button>
          </div>

          <div className="messages" aria-live="polite">
            {messages.map((m, i) => (
              <MessageBubble key={`${m.role}-${i}`} message={m} persona={persona} />
            ))}
            {isTyping && <TypingIndicator persona={persona} />}
            <div ref={messagesEndRef} />
          </div>

          <div className="chips" aria-label="Suggested questions">
            <span className="chipsLabel">TRY ASKING</span>
            <div className="chipRow">
              {persona.starters.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`chip chip-${persona.accent}`}
                  onClick={() => sendMessage(s)}
                  disabled={isTyping}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <form
            className="composer"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${persona.short}...`}
              aria-label="Your message"
              disabled={isTyping}
            />
            <button
              type="submit"
              className={`sendBtn send-${persona.accent}`}
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
            >
              <Send size={20} strokeWidth={3} />
              <span>SEND</span>
            </button>
          </form>
        </section>

        <footer className="footer">
          <div className="footerCol">
            <strong>SCALER PERSONAS</strong>
            <small>Form follows function. Three voices, one chat.</small>
          </div>
          <div className="footerShapes" aria-hidden="true">
            <span className="fShape circle" />
            <span className="fShape square" />
            <span className="fShape triangle" />
          </div>
        </footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
