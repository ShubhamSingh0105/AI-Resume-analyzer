import { useState } from "react";
import ReactMarkdown from 'react-markdown';
import "./App.css";

const VITE_BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    
    if (!file) return alert("Please select a PDF file first!");

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setResult(""); 

    try {
      const res = await fetch(`${VITE_BACKEND_URL}/analyze`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        setResult(data.result);
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const resetApp = () => {
    setResult("");
    setFile(null);
  };

  return (
    <div className="app-container">
      <div className="container">
        <h1>AI Resume Analyzer</h1>
        
        {!result ? (
          <div className="upload-section">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <button onClick={handleUpload} disabled={loading}>
              {loading ? "Analyzing Skills..." : "Analyze Resume"}
            </button>
          </div>
        ) : (
          <button onClick={resetApp} className="reset-btn">
            Analyze Another Resume
          </button>
        )}

        {result && (
          <div className="result">
            <h3>Analysis Report:</h3>
            <div className="markdown-content">
              <ReactMarkdown>{result}</ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
