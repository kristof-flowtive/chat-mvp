"use client";

import { useState, useRef, useEffect } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi there! I'm here to help. Can you tell me a bit about what's going on?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadData, setLeadData] = useState({ name: "", email: "", phone: "" });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const data = await res.json();

      if (data.error) {
        setMessages([...updatedMessages, { role: "assistant", content: "Sorry, something went wrong. Please try again." }]);
      } else {
        setMessages([...updatedMessages, { role: "assistant", content: data.reply }]);
        // Show lead form after 4+ exchanges
        if (updatedMessages.length >= 7 && !leadSubmitted) {
          setShowLeadForm(true);
        }
      }
    } catch {
      setMessages([...updatedMessages, { role: "assistant", content: "Sorry, I couldn't connect. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    // In a real app, POST this to an API/database
    console.log("Lead captured:", leadData);
    console.log("Conversation:", messages);
    setLeadSubmitted(true);
    setShowLeadForm(false);
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Chat Assistant</h1>
      </header>

      <div style={styles.chatArea}>
        {messages.map((msg, i) => (
          <div key={i} style={msg.role === "user" ? styles.userRow : styles.assistantRow}>
            <div style={msg.role === "user" ? styles.userBubble : styles.assistantBubble}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={styles.assistantRow}>
            <div style={styles.assistantBubble}>
              <span style={styles.typing}>Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {showLeadForm && !leadSubmitted && (
        <div style={styles.leadOverlay}>
          <form style={styles.leadForm} onSubmit={handleLeadSubmit}>
            <h3 style={{ margin: "0 0 8px 0" }}>Want someone to follow up?</h3>
            <p style={{ margin: "0 0 16px 0", color: "#666", fontSize: 14 }}>
              Leave your details and we'll be in touch.
            </p>
            <input
              style={styles.leadInput}
              placeholder="Name"
              value={leadData.name}
              onChange={(e) => setLeadData({ ...leadData, name: e.target.value })}
              required
            />
            <input
              style={styles.leadInput}
              placeholder="Email"
              type="email"
              value={leadData.email}
              onChange={(e) => setLeadData({ ...leadData, email: e.target.value })}
              required
            />
            <input
              style={styles.leadInput}
              placeholder="Phone (optional)"
              type="tel"
              value={leadData.phone}
              onChange={(e) => setLeadData({ ...leadData, phone: e.target.value })}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" style={styles.leadSubmitBtn}>Submit</button>
              <button type="button" style={styles.leadDismissBtn} onClick={() => setShowLeadForm(false)}>
                Not now
              </button>
            </div>
          </form>
        </div>
      )}

      {leadSubmitted && (
        <div style={styles.leadBanner}>
          Thanks! We'll be in touch soon.
        </div>
      )}

      <div style={styles.inputArea}>
        <input
          style={styles.input}
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={loading}
        />
        <button style={styles.sendBtn} onClick={sendMessage} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    maxWidth: 700,
    margin: "0 auto",
    background: "#fff",
  },
  header: {
    padding: "16px 20px",
    borderBottom: "1px solid #e5e5e5",
  },
  title: {
    margin: 0,
    fontSize: 20,
    fontWeight: 600,
  },
  chatArea: {
    flex: 1,
    overflowY: "auto",
    padding: "16px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  userRow: {
    display: "flex",
    justifyContent: "flex-end",
  },
  assistantRow: {
    display: "flex",
    justifyContent: "flex-start",
  },
  userBubble: {
    background: "#0066ff",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: 18,
    maxWidth: "80%",
    fontSize: 15,
    lineHeight: 1.5,
  },
  assistantBubble: {
    background: "#f0f0f0",
    color: "#333",
    padding: "10px 16px",
    borderRadius: 18,
    maxWidth: "80%",
    fontSize: 15,
    lineHeight: 1.5,
  },
  typing: {
    color: "#999",
    fontStyle: "italic",
  },
  inputArea: {
    display: "flex",
    gap: 8,
    padding: "12px 20px",
    borderTop: "1px solid #e5e5e5",
  },
  input: {
    flex: 1,
    padding: "12px 16px",
    fontSize: 15,
    border: "1px solid #ddd",
    borderRadius: 24,
    outline: "none",
  },
  sendBtn: {
    padding: "12px 24px",
    fontSize: 15,
    background: "#0066ff",
    color: "#fff",
    border: "none",
    borderRadius: 24,
    cursor: "pointer",
    fontWeight: 500,
  },
  leadOverlay: {
    padding: "12px 20px",
    borderTop: "1px solid #e5e5e5",
    background: "#fafafa",
  },
  leadForm: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  leadInput: {
    padding: "10px 14px",
    fontSize: 14,
    border: "1px solid #ddd",
    borderRadius: 8,
    outline: "none",
  },
  leadSubmitBtn: {
    padding: "10px 20px",
    fontSize: 14,
    background: "#0066ff",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 500,
  },
  leadDismissBtn: {
    padding: "10px 20px",
    fontSize: 14,
    background: "transparent",
    color: "#666",
    border: "1px solid #ddd",
    borderRadius: 8,
    cursor: "pointer",
  },
  leadBanner: {
    padding: "12px 20px",
    background: "#e8f5e9",
    color: "#2e7d32",
    textAlign: "center",
    fontSize: 14,
    fontWeight: 500,
  },
};
