import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import momTurnRouter from './routes/momTurn.js';

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors());
app.use(express.json({ limit: '256kb' }));

app.use('/api/mom-turn', momTurnRouter);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.listen(PORT, () => {
  console.log(`Mom AI backend listening on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn(
      '\n⚠️  GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.\n' +
        '   (Rotate any key you may have pasted into a chat before using it here.)\n'
    );
  }
});
