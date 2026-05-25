import { useState } from "react";
import "./App.css";

function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const sentimentColors = {
    positive: "#4CAF50",
    negative: "#f44336",
    neutral: "#FF9800",
  };

  const sentimentEmoji = {
    positive: "😊",
    negative: "😞",
    neutral: "😐",
  };

  const analyze = async () => {
    if (!text.trim()) {
      setError("Please enter some feedback");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        throw new Error("Server error");
      }

      const data = await res.json();
      setResult(data);
      setHistory([data, ...history.slice(0, 9)]);
    } catch (err) {
      setError("Failed to analyze feedback. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && e.ctrlKey) {
      analyze();
    }
  };

  const clearHistory = () => {
    setHistory([]);
    setResult(null);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>📊 Student Feedback Sentiment Analysis</h1>
        <p>Powered by Natural Language Processing & Machine Learning</p>
      </header>

      <div className="main-content">
        <div className="input-section">
          <h2>Enter Student Feedback</h2>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Paste student feedback here... (or press Ctrl+Enter to analyze)"
            rows="6"
            className="feedback-input"
          />
          <div className="button-group">
            <button
              onClick={analyze}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? "Analyzing..." : "Analyze Feedback"}
            </button>
            <button onClick={() => setText("")} className="btn btn-secondary">
              Clear
            </button>
          </div>
          {error && <div className="error-message">{error}</div>}
        </div>

        {result && (
          <div className="result-section">
            <h2>Analysis Result</h2>
            <div className="result-card">
              <div
                className="sentiment-badge"
                style={{
                  backgroundColor: sentimentColors[result.sentiment],
                }}
              >
                <span className="sentiment-emoji">
                  {sentimentEmoji[result.sentiment]}
                </span>
                <span className="sentiment-text">
                  {result.sentiment.toUpperCase()}
                </span>
                <span className="confidence">
                  {result.confidence}% confident
                </span>
              </div>
              <div className="result-details">
                <p>
                  <strong>Feedback:</strong> {result.text}
                </p>
              </div>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="history-section">
            <div className="history-header">
              <h2>Analysis History</h2>
              <button onClick={clearHistory} className="btn btn-small">
                Clear History
              </button>
            </div>
            <div className="history-list">
              {history.map((item, idx) => (
                <div key={idx} className="history-item">
                  <span
                    className="history-sentiment"
                    style={{
                      backgroundColor: sentimentColors[item.sentiment],
                    }}
                  >
                    {sentimentEmoji[item.sentiment]}
                  </span>
                  <span className="history-text">
                    {item.text.substring(0, 60)}...
                  </span>
                  <span className="history-confidence">{item.confidence}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="footer">
        <p>
          Women's Institute of Technology and Innovation • DSC Diploma Project
        </p>
      </footer>
    </div>
  );

}

export default App;