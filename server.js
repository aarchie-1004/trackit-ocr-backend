const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { createWorker } = require("tesseract.js");

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(
  cors({
    origin: [
      "https://trackit-auri.web.app",
      "http://localhost:3000",
      "http://localhost:5000",
      "http://localhost:8080"
    ],
  })
);

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Trackit OCR API running" });
});

app.post("/ocr-number-plate", upload.single("image"), async (req, res) => {
  let worker;

  try {
    if (!req.file) {
      return res.status(400).json({ error: "No image uploaded" });
    }

    worker = await createWorker("eng");

    await worker.setParameters({
      tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
      preserve_interword_spaces: "1",
    });

    const result = await worker.recognize(req.file.buffer);
    const rawText = result.data.text || "";

    res.json({
      rawText,
      text: rawText,
    });
  } catch (error) {
    console.error("OCR failed:", error);
    res.status(500).json({
      error: "OCR failed",
      details: error.message,
    });
  } finally {
    if (worker) {
      await worker.terminate();
    }
  }
});

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log(`OCR API running on port ${PORT}`);
});