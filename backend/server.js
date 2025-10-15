require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

const freeMode = process.env.FREE_MODE === "1";
const summarizeRoute = freeMode
  ? require("./routes/summarize-free")
  : require("./routes/summarize");
app.use("/api", summarizeRoute);

const exportPdf = require("./exportPdf");

app.post("/api/export", async (req, res) => {
  try {
    const { title, summary, keyPoints, quiz } = req.body;
    const buffer = await exportPdf({ title, summary, keyPoints, quiz });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=summary.pdf");
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Export failed" });
  }
});

app.listen(port, () => console.log(`Backend listening on ${port}`));
