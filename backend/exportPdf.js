const PDFDocument = require("pdfkit");
const getStream = require("get-stream");

module.exports = async function exportPdf({
  title = "Summary",
  summary = {},
  keyPoints = [],
  quiz = [],
}) {
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  const stream = doc.pipe(require("stream").PassThrough());

  // Title
  doc.fontSize(20).text(title, { align: "center" });
  doc.moveDown();

  // Overview
  if (summary.overview) {
    doc.fontSize(14).text("Overview", { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(11).text(summary.overview);
    doc.moveDown();
  }

  // Sections
  if (Array.isArray(summary.sections)) {
    doc.fontSize(14).text("Sections", { underline: true });
    doc.moveDown(0.5);

    for (const s of summary.sections) {
      doc.fontSize(12).text(s.title, { bold: true });
      doc.moveDown(0.25);
      for (const b of s.bullets || []) {
        doc.fontSize(10).text("• " + b, { indent: 10 });
      }
      doc.moveDown();
    }
  }

  // Key Points
  if (Array.isArray(keyPoints) && keyPoints.length) {
    doc.addPage();
    doc.fontSize(14).text("Key Points & Glossary", { underline: true });
    doc.moveDown(0.5);

    keyPoints.forEach((kp) => {
      doc.fontSize(11).text(`${kp.term || "-"}: ${kp.definition || ""}`);
      doc.moveDown(0.2);
    });
  }

  // Quiz Section
  if (Array.isArray(quiz) && quiz.length) {
    doc.addPage();
    doc.fontSize(14).text("Quiz", { underline: true });
    doc.moveDown(0.5);

    quiz.forEach((q, idx) => {
      doc.fontSize(12).text(`${idx + 1}. ${q.question}`);
      doc.moveDown(0.25);
      (q.choices || []).forEach((c) => doc.fontSize(10).text(`   ${c}`));
      doc.moveDown(0.25);

      if (q.answer) {
        doc.fontSize(10).text(`Correct Answer: ${q.answer}`);
      }
      if (q.explanation) {
        doc.fontSize(9).text(`Explanation: ${q.explanation}`);
      }
      doc.moveDown(0.8);
    });
  }

  doc.end();
  const buffer = await getStream.buffer(stream);
  return buffer;
};
