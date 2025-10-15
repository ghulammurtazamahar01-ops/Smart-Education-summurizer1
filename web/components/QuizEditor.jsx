"use client";

import { useState, useEffect } from "react";
import axios from "axios";

export default function QuizEditor({ summaryResult }) {
  const [quiz, setQuiz] = useState([]);

  useEffect(() => {
    if (!summaryResult) return;

    // handle different property names safely
    const mcqs =
      summaryResult.parsed?.mcqs ||
      summaryResult.quiz ||
      summaryResult.parsed?.quiz ||
      [];

    setQuiz(mcqs);
  }, [summaryResult]);

  const exportPdf = async () => {
    try {
      const payload = {
        title: "Generated Summary",
        summary: summaryResult.parsed || { overview: summaryResult.combined },
        keyPoints: summaryResult.parsed?.keyTerms || [],
        quiz,
      };

      const res = await axios.post(
        "http://localhost:4000/api/export",
        payload,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "summary.pdf";
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Export failed");
    }
  };

  return (
    <div className="quiz-editor">
      <h3 className="section-title">Quiz Editor</h3>
      <p className="editor-description">
        Review or edit the generated MCQs below. Difficulty levels can be
        adjusted in future updates.
      </p>

      {quiz.length === 0 ? (
        <div className="no-quiz-message">
          No MCQs found in parsed output. You can create them manually later.
        </div>
      ) : (
        <div className="quiz-list">
          {quiz.map((q, i) => (
            <div key={i} className="quiz-item">
              <h4 className="question-title">
                Question {i + 1}: {q.question}
              </h4>
              {q.choices && (
                <ul className="options-list">
                  {q.choices.map((opt, j) => (
                    <li key={j} className="option-item">
                      {opt}
                    </li>
                  ))}
                </ul>
              )}
              {q.answer && (
                <p className="answer-text">
                  <strong>Correct Answer:</strong> {q.answer}
                </p>
              )}
              {q.explanation && (
                <p className="explanation-text">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <button onClick={exportPdf} className="btn btn-export">
        Export Summary + Quiz to PDF
      </button>
    </div>
  );
}
