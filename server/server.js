const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());

// Proxy Orthanc requests to avoid CORS / expose backend URL
app.use('/api/orthanc', createProxyMiddleware({
  target: 'http://localhost:8042',
  changeOrigin: true,
  pathRewrite: {
    '^/api/orthanc': '', // remove /api/orthanc from the path
  },
}));

app.use(express.json());

app.post('/api/summarize', async (req, res) => {
  try {
    const { metadata } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API Key is not configured' });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
You are an expert radiologist. I am going to provide you with DICOM metadata from a medical imaging study. 
Please generate a plain-English, radiology-style summary of the study context (Patient info, Modality, Body Part, Study Description, etc.).
Do NOT invent findings or diagnoses, just summarize the context of the study from the metadata in a professional format.

Metadata:
${JSON.stringify(metadata, null, 2)}
    `;

    const response = await model.generateContent(prompt);
    const result = await response.response;

    res.json({ summary: result.text() });
  } catch (error) {
    console.error('Error calling Gemini:', error);
    res.status(500).json({ error: 'Failed to generate summary' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
