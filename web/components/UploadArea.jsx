"use client";

export default function UploadArea({ text, setText }) {
  const handlePaste = (e) => {
    setText(e.target.value);
  };

  const handleFile = async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    await f.arrayBuffer(); // placeholder
    // For a quick prototype we don't parse PDF in browser; you can add pdf.js
    alert(
      "File selected. In this starter we only support paste. Add server-side parsing or pdf.js client parsing."
    );
  };

  return (
    <div className="upload-area">
      <div className="upload-header">
        <input type="file" onChange={handleFile} className="file-input" />
        <p className="upload-label">Or paste text below:</p>
      </div>
      <textarea
        value={text}
        onChange={handlePaste}
        rows={12}
        placeholder="Paste your lecture notes, PDF text, or study material here..."
        className="text-input"
      />
    </div>
  );
}
