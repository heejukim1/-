import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/timetable/analyze', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          '시간표 이미지 AI 분석 키(GEMINI_API_KEY)가 설정되지 않았습니다. 아래 "직접 수업 입력"으로 시간표를 입력하면 공강시간을 정확히 계산해 드려요.',
      });
    }

    const { imageBase64, mimeType } = req.body as {
      imageBase64?: string;
      mimeType?: string;
    };

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({
        error: '분석할 시간표 이미지 데이터가 전달되지 않았습니다.',
      });
    }

    const safeMimeType =
      typeof mimeType === 'string' && mimeType.startsWith('image/')
        ? mimeType
        : 'image/png';

    const cleanBase64 = imageBase64.includes(',')
      ? imageBase64.split(',')[1]
      : imageBase64;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMimeType,
                data: cleanBase64,
              },
            },
            {
              text: [
                '이 이미지는 대학교(에브리타임/학교 포털 등) 주간 시간표입니다.',
                '월~금요일에 배치된 모든 수업 블록을 정확히 읽어서 JSON 배열로 추출해 주세요.',
                '규칙:',
                '1. day는 반드시 "월", "화", "수", "목", "금" 중 하나여야 합니다.',
                '2. startTime과 endTime은 반드시 24시간제 "HH:MM" 형식(예: "09:00", "13:30", "15:00")으로 반환하세요. (오후 1시는 "13:00")',
                '3. title은 과목명, room은 강의실 정보(없으면 빈 문자열 "")를 넣으세요.',
                '4. 수업이 없는 빈 칸은 포함하지 마세요.',
              ].join('\n'),
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              classes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: { type: Type.STRING },
                    startTime: { type: Type.STRING },
                    endTime: { type: Type.STRING },
                    title: { type: Type.STRING },
                    room: { type: Type.STRING },
                  },
                  required: ['day', 'startTime', 'endTime', 'title'],
                },
              },
            },
            required: ['classes'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        classes?: Array<{
          day?: string;
          startTime?: string;
          endTime?: string;
          title?: string;
          room?: string;
        }>;
      };

      const validDays = new Set(['월', '화', '수', '목', '금']);
      const normalized = (parsed.classes ?? [])
        .filter((item) => item.day && validDays.has(item.day.trim()))
        .map((item, idx) => ({
          id: `ocr-${Date.now()}-${idx}`,
          day: item.day!.trim() as '월' | '화' | '수' | '목' | '금',
          startTime: item.startTime?.trim() || '09:00',
          endTime: item.endTime?.trim() || '10:00',
          title: item.title?.trim() || '전공 수업',
          room: item.room?.trim() || '',
        }));

      if (normalized.length === 0) {
        return res.status(422).json({
          error:
            '이미지에서 수업 시간표를 찾지 못했어요. 시간표가 선명하게 보이는 캡처 이미지를 올려주세요.',
        });
      }

      return res.json({ classes: normalized });
    } catch (err) {
      console.error('Timetable analysis failed:', err);
      return res.status(502).json({
        error:
          '시간표 이미지 분석 중 일시적인 오류가 발생했어요. 잠시 후 다시 시도하거나 수업을 직접 입력해 주세요.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
