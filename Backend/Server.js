require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const Groq = require("groq-sdk");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });
// Groq Initialization
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post("/analyze", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: "No file uploaded" });
        }

        console.log("Reading PDF...");
        const data = await pdfParse(req.file.buffer);
        const resumeText = data.text;

        console.log("Analyzing with Groq (Llama-3)...");

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a professional HR assistant. Analyze resumes and provide clear, structured feedback.",
                },
                {
                    role: "user",
                    content: `Analyze this resume text and provide:
          - ATS Score (out of 100)
          - Key Highlights
          - Missing Skills
          - Suggestions for Improvement
          
          Resume Text: ${resumeText}`,
                },
            ],
            // Yahan naya model name use karein
            model: "llama-3.1-8b-instant",
        });

        const aiResponse = chatCompletion.choices[0]?.message?.content;

        res.json({
            success: true,
            result: aiResponse,
        });

    } catch (error) {
        console.error("Groq Error:", error);
        res.status(500).json({
            success: false,
            error: "AI analysis failed. Please try again.",
        });
    }
});

app.listen(5000, () => {
    console.log("Server running on http://localhost:5000 (Using Groq)");
});
