

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Send,
  User,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import agentApi from "../../api/agentApi";
import "./AIAssistantPage.css";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const suggestions = [
  {
    title: "Entra ID users",
    description: "Retrieve my organization's users",
    prompt: "Retrieve my Microsoft Entra ID users and tell me how many users were found.",
    icon: User,
  },
  {
    title: "Privileged accounts",
    description: "Help investigate privileged identities",
    prompt: "Explain how I can identify overprivileged users in Microsoft Entra ID.",
    icon: ShieldCheck,
  },
  {
    title: "Identity security",
    description: "Understand common identity risks",
    prompt: "Explain the major identity security risks in Microsoft Entra ID.",
    icon: AlertCircle,
  },
  {
    title: "Security posture",
    description: "Review identity security practices",
    prompt: "Give me a checklist for reviewing Microsoft Entra ID security posture.",
    icon: Sparkles,
  },
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (messageText?: string) => {
    const message = (messageText ?? input).trim();

    if (!message || loading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await agentApi.post("/api/agent/chat", {
        message,
      });

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          response.data?.response ??
          "The assistant returned an empty response.",
        timestamp: new Date(),
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err: any) {
      console.error("AI Assistant request failed:", err);

      const errorMessage =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Unable to connect to the AI Assistant.";

      setError(errorMessage);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const clearConversation = () => {
    if (loading) return;

    setMessages([]);
    setInput("");
    setError("");
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  return (
    <section className="ai-assistant-page">
      <div className="ai-page-heading">
        <div>
          <p className="eyebrow">INTELLIGENT SECURITY OPERATIONS</p>
          <h1>AI Security Assistant</h1>
          <p className="subtitle">
            Investigate identities, understand security risks,
            and interact with your IdentityIQ security platform.
          </p>
        </div>

        <button
          className="ai-clear-button"
          onClick={clearConversation}
          disabled={loading || messages.length === 0}
        >
          <RotateCcw size={15} />
          New conversation
        </button>
      </div>

      <div className="ai-chat-container">
        <header className="ai-chat-header">
          <div className="ai-header-icon">
            <Bot size={23} />
          </div>

          <div className="ai-header-info">
            <strong>IdentityIQ Assistant</strong>
            <span>
              <span className="ai-status-dot" />
              Strands AI Agent
            </span>
          </div>

          <div className="ai-model-label">
            <Sparkles size={14} />
            AI Powered
          </div>
        </header>

        <div className="ai-chat-messages">
          {messages.length === 0 ? (
            <div className="ai-welcome">
              <div className="ai-welcome-icon">
                <ShieldCheck size={32} />
              </div>

              <h2>Welcome to IdentityIQ AI</h2>

              <p>
                Your AI-powered identity security assistant.
                Ask questions about Microsoft Entra ID and
                identity security.
              </p>

              <div className="ai-suggestions">
                <h3>TRY ASKING</h3>

                <div className="ai-suggestion-grid">
                  {suggestions.map((suggestion) => {
                    const Icon = suggestion.icon;

                    return (
                      <button
                        key={suggestion.title}
                        className="ai-suggestion-card"
                        onClick={() =>
                          void sendMessage(suggestion.prompt)
                        }
                        disabled={loading}
                      >
                        <div className="ai-suggestion-icon">
                          <Icon size={18} />
                        </div>

                        <strong>{suggestion.title}</strong>

                        <span>{suggestion.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="ai-message-list">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`ai-message-row ${message.role}`}
                >
                  <div className="ai-message-avatar">
                    {message.role === "assistant" ? (
                      <Bot size={18} />
                    ) : (
                      <User size={18} />
                    )}
                  </div>

                  <div className="ai-message-content">
                    <div className="ai-message-meta">
                      <strong>
                        {message.role === "assistant"
                          ? "IdentityIQ AI"
                          : "You"}
                      </strong>

                      <span>
                        {message.timestamp.toLocaleTimeString(
                          [],
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </span>
                    </div>

                    <div className="ai-message-bubble">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {loading && (
            <div className="ai-loading-row">
              <div className="ai-message-avatar assistant">
                <Bot size={18} />
              </div>

              <div className="ai-loading-content">
                <LoaderCircle
                  size={17}
                  className="ai-spinner"
                />
                IdentityIQ is analyzing your request...
              </div>
            </div>
          )}

          {error && (
            <div className="ai-error-message" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="ai-chat-composer">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask IdentityIQ about identities, users, or security risks..."
            rows={2}
            disabled={loading}
          />

          <div className="ai-composer-footer">
            <span>
              Enter to send · Shift + Enter for a new line
            </span>

            <button
              className="ai-send-button"
              onClick={() => void sendMessage()}
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              {loading ? (
                <LoaderCircle size={18} className="ai-spinner" />
              ) : (
                <Send size={18} />
              )}
              Send
            </button>
          </div>
        </div>
      </div>

      <div className="ai-security-note">
        <ShieldCheck size={15} />
        Requests are authenticated through Keycloak and
        authorized by the IdentityIQ backend.
      </div>
    </section>
  );
}
