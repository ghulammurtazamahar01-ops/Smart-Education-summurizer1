export default function SummaryDisplay({ result }) {
  const { parsed, combined, chunkSummaries } = result;

  return (
    <div className="summary-display">
      <h2 className="section-title">Summary</h2>
      <div className="summary-content">{combined}</div>

      {parsed && (
        <>
          <h3 className="subsection-title">Parsed JSON</h3>
          <div className="json-container">
            <pre className="json-content">
              {JSON.stringify(parsed, null, 2)}
            </pre>
          </div>
        </>
      )}

      {chunkSummaries && chunkSummaries.length > 0 && (
        <>
          <h3 className="subsection-title">Chunk Summaries</h3>
          <ul className="chunk-list">
            {chunkSummaries.map((c, i) => (
              <li key={i} className="chunk-item">
                <div className="chunk-content">{c}</div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
