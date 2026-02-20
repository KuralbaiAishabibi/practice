const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
const upload = multer({ storage: multer.memoryStorage() }); // Храним файлы в памяти

app.use(cors());
app.use(express.json());

// Инициализация Gemini (замени на свой ключ)
const genAI = new GoogleGenerativeAI("ТВОЙ_API_KEY_GEMINI");

app.post('/process-docs', upload.array('documents'), async (req, res) => {
    try {
        const { prompt } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Превращаем файлы в формат, который понимает ИИ
        const imageParts = req.files.map(file => ({
            inlineData: {
                data: file.buffer.toString("base64"),
                mimeType: file.mimetype
            },
        }));

        // Отправляем запрос
        const result = await model.generateContent([prompt, ...imageParts]);
        const response = await result.response;
        
        res.json({ text: response.text() });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Ошибка ИИ" });
    }
});

app.listen(3000, () => console.log('Сервер запущен на http://localhost:3000'));