"use client";

import { useState } from "react";
import UploadArea from "../components/UploadArea";
import SummaryDisplay from "../components/SummaryDisplay";
import QuizEditor from "../components/QuizEditor";
import axios from "axios";

export default function Home() {
  const [text, setText] = useState("");
  const [summaryResult, setSummaryResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (depth = "medium") => {
    if (!text) return alert("Paste text or upload a document first");
    setLoading(true);
    try {
      const { data } = await axios.post("http://localhost:4000/api/summarize", {
        text,
        depth,
      });
      setSummaryResult(data);
    } catch (err) {
      console.error(err);
      alert("Summarization failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1 className="main-title">Smart Education Summarizer — Prototype</h1>
      <UploadArea text={text} setText={setText} />

      <div className="button-group">
        <button
          onClick={() => handleGenerate("brief")}
          className="btn btn-brief"
        >
          Generate Brief
        </button>
        <button
          onClick={() => handleGenerate("medium")}
          className="btn btn-medium"
        >
          Generate Medium
        </button>
        <button
          onClick={() => handleGenerate("detailed")}
          className="btn btn-detailed"
        >
          Generate Detailed
        </button>
      </div>

      {loading && <div className="loading-message">Generating summary...</div>}

      {summaryResult && (
        <div className="results-container">
          <SummaryDisplay result={summaryResult} />
          <QuizEditor summaryResult={summaryResult} />
        </div>
      )}
    </div>
  );
}
