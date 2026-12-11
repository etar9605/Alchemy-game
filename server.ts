import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ChatHistoryTurn {
  role: 'player' | 'npc';
  text: string;
}

interface NpcChatRequestBody {
  mode?: 'greeting' | 'chat' | 'story';
  npcName?: string;
  npcRole?: string;
  npcGreeting?: string;
  npcLore?: string;
  npcHearts?: number;
  alreadyVisited?: boolean;
  playerMessage?: string;
  scene?: string;
  timePhase?: string;
  day?: number;
  playerGender?: 'female' | 'male';
  orderRequestText?: string | null;
  neededPotions?: string[];
  hasMatchingPotion?: boolean;
  playerPotionCount?: number;
  shopGoodsSummary?: string | null;
  history?: ChatHistoryTurn[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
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
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/npc-chat', async (req, res) => {
    const body = (req.body || {}) as NpcChatRequestBody;
    const mode: 'greeting' | 'chat' | 'story' =
      body.mode === 'greeting' || body.mode === 'story' ? body.mode : 'chat';
    const npcName = typeof body.npcName === 'string' ? body.npcName.trim().slice(0, 80) : '';
    const npcRole = typeof body.npcRole === 'string' ? body.npcRole.trim().slice(0, 120) : '';
    const npcLore = typeof body.npcLore === 'string' ? body.npcLore.trim().slice(0, 500) : '';
    const playerMessage =
      typeof body.playerMessage === 'string' ? body.playerMessage.trim().slice(0, 400) : '';

    if (!npcName || (mode === 'chat' && !playerMessage)) {
      return res.status(400).json({ error: 'Thiếu thông tin nhân vật hoặc lời thoại.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        error:
          'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Hãy kiểm tra mục Settings > Secrets để bật trò chuyện AI.',
      });
    }

    const timeLabels: Record<string, string> = {
      MORNING: 'buổi sáng sớm sương tan',
      AFTERNOON: 'buổi chiều nắng dịu',
      DUSK: 'lúc hoàng hôn ấm áp',
      NIGHT: 'ban đêm tĩnh lặng có sương mù',
    };
    const sceneLabels: Record<string, string> = {
      shop: 'bên trong Tiệm Thuốc Rừng Sương',
      plaza: 'ngoài Quảng Trường Làng Sương',
    };

    const genderAddress =
      body.playerGender === 'male'
        ? 'nam phù thủy (chủ tiệm thuốc; xưng hô tự nhiên theo vai vế như cậu chủ tiệm / anh / cháu)'
        : 'nữ phù thủy (chủ tiệm thuốc; xưng hô tự nhiên theo vai vế như cô chủ tiệm / chị / cháu)';

    const hearts = Number(body.npcHearts) || 0;
    const affinityContext =
      hearts >= 5
        ? `Độ thân thiết với chủ tiệm rất cao (${hearts} tim): nói chuyện thân mật, tin tưởng, coi như bạn tri kỷ.`
        : hearts >= 2
          ? `Độ thân thiết khá tốt (${hearts} tim): nói chuyện gần gũi, cởi mở như khách quen.`
          : `Mới quen biết (${hearts} tim): nói chuyện lịch sự, ấm áp, giữ nét duyên riêng.`;

    const orderContext = body.alreadyVisited
      ? 'Hôm nay bạn đã ghé tiệm và mua xong/trò chuyện xong rồi, chỉ gặp lại chào hỏi thân tình.'
      : body.orderRequestText
        ? `Hôm nay bạn đang có nhu cầu mua thuốc: "${body.orderRequestText}" (các lọ phù hợp: ${(body.neededPotions || []).join(', ')}). Hiện tại chủ tiệm ${
            body.hasMatchingPotion
              ? 'CÓ sẵn lọ thuốc phù hợp'
              : (body.playerPotionCount || 0) > 0
                ? 'chưa có đúng loại bạn cần nhưng có thuốc khác'
                : 'đang HẾT thuốc trong kho'
          }.`
        : 'Hôm nay bạn KHÔNG cần mua thuốc, chỉ ghé thăm trò chuyện hoặc trông coi sạp hàng của mình.';

    const goodsContext = body.shopGoodsSummary
      ? `Sạp hàng riêng của bạn tại Quảng Trường bán: ${body.shopGoodsSummary}.`
      : '';

    const loreContext = npcLore ? `Tính cách & nền câu chuyện tham khảo: ${npcLore}` : '';

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map(
            (h) =>
              `${h.role === 'player' ? 'Chủ tiệm' : npcName}: "${String(h.text || '').slice(0, 220)}"`,
          )
          .join('\n')
      : '';

    const systemInstruction = [
      `Bạn đang nhập vai trọn vẹn nhân vật ${npcName} (${npcRole}) trong game giả tưởng ấm áp "Tiệm Thuốc Rừng Sương" (ngôi làng cổ tích gần rừng sương, suối ngọc, đầm lầy, đỉnh băng tuyết, cảng biển).`,
      `Người đối thoại là ${genderAddress}.`,
      `Bối cảnh hiện tại: Ngày ${Number(body.day) || 1}, ${timeLabels[body.timePhase || 'MORNING'] || 'ban ngày'}, đang đứng ${sceneLabels[body.scene || 'shop'] || 'trong làng'}.`,
      affinityContext,
      `Giọng điệu & câu chào đặc trưng: "${String(body.npcGreeting || '').slice(0, 220)}".`,
      loreContext,
      orderContext,
      goodsContext,
      'Quy tắc nhập vai:',
      '- Luôn trả lời bằng tiếng Việt tự nhiên, giàu cảm xúc, mộc mạc, đúng cá tính và nghề nghiệp nhân vật. Không lặp y nguyên câu mẫu, hãy biến tấu sống động theo thời điểm trong ngày.',
      '- Không bao giờ phá vỡ vai diễn, không nhắc đến AI, hệ thống hay game, không dùng markdown hay ký tự *hành động*.',
      '- Chế độ greeting (chào hỏi mở đầu): viết 1–2 câu ngắn gọn, tự nhiên. Nếu hôm nay có nhu cầu mua thuốc, hãy khéo léo nêu rõ mình cần loại thuốc gì / triệu chứng gì. Đặt shouldLeave = false, heartDelta = 0.',
      '- Chế độ story (kể chuyện làng / tâm sự): kể 2–3 câu sinh động về công việc, chuyện lạ trong rừng, thảo mộc hiếm hoặc kỷ niệm ở Làng Sương. Đặt shouldLeave = false, heartDelta = 1.',
      '- Chế độ chat (đối thoại): trả lời 1–3 câu tự nhiên. Nếu đang ở trong Tiệm Thuốc và chủ tiệm báo hết thuốc, thiếu nguyên liệu, từ chối khéo hoặc chào tạm biệt, hãy đáp lại lịch sự, thông cảm và đặt shouldLeave = true để tự rời tiệm. Nếu chủ tiệm bảo chờ pha thuốc hoặc đang hỏi thăm / trò chuyện tiếp thì đặt shouldLeave = false.',
    ]
      .filter(Boolean)
      .join('\n');

    let promptText: string;
    if (mode === 'greeting') {
      promptText = `Hãy cất lời chào mở đầu nhập vai hoàn toàn tự nhiên khi bạn vừa gặp chủ tiệm ở ${
        sceneLabels[body.scene || 'shop'] || 'trong làng'
      } vào ${timeLabels[body.timePhase || 'MORNING'] || 'hôm nay'}. Trả về JSON.`;
    } else if (mode === 'story') {
      promptText = safeHistory
        ? `Hội thoại gần đây:\n${safeHistory}\n\nChủ tiệm muốn nghe bạn kể tiếp một câu chuyện thú vị hoặc tâm sự đời thường ở Làng Sương${
            playerMessage ? ` (gợi ý: "${playerMessage}")` : ''
          }. Hãy kể nhập vai dưới dạng JSON.`
        : `Chủ tiệm vừa mời trà và hỏi bạn dạo này ở Làng Sương hay trong công việc có chuyện gì thú vị kể nghe. Hãy kể nhập vai dưới dạng JSON.`;
    } else {
      promptText = safeHistory
        ? `Hội thoại gần đây:\n${safeHistory}\n\nChủ tiệm vừa nói: "${playerMessage}"\nHãy trả lời nhập vai dưới dạng JSON.`
        : `Chủ tiệm vừa nói: "${playerMessage}"\nHãy trả lời nhập vai dưới dạng JSON.`;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Lời thoại tiếng Việt nhập vai tự nhiên của NPC (1-3 câu).',
              },
              shouldLeave: {
                type: Type.BOOLEAN,
                description:
                  'true nếu NPC nên chào tạm biệt và tự rời khỏi tiệm sau câu này, false nếu tiếp tục ở lại.',
              },
              heartDelta: {
                type: Type.INTEGER,
                description: '0 hoặc 1 điểm thân thiết thưởng thêm nếu cuộc trò chuyện vui vẻ.',
              },
            },
            required: ['reply', 'shouldLeave', 'heartDelta'],
          },
        },
      });

      const rawText = (response.text || '').trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        shouldLeave?: boolean;
        heartDelta?: number;
      };

      return res.json({
        reply:
          typeof parsed.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Cảm ơn chủ tiệm đã trò chuyện cùng tôi hôm nay nhé!',
        shouldLeave: mode === 'chat' ? Boolean(parsed.shouldLeave) : false,
        heartDelta: mode === 'greeting' ? 0 : parsed.heartDelta && parsed.heartDelta > 0 ? 1 : 0,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối Gemini API';
      console.error('[api/npc-chat] Gemini error:', msg);
      const status =
        msg.includes('403') || msg.includes('PERMISSION_DENIED')
          ? 403
          : msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
            ? 429
            : 502;
      return res.status(status).json({
        error:
          status === 429
            ? 'Hệ thống hội thoại AI đang bận (vượt hạn mức). Vui lòng thử lại sau hoặc dùng lựa chọn trả lời nhanh.'
            : status === 403
              ? 'API key không hợp lệ hoặc bị từ chối quyền. Hãy kiểm tra Settings > Secrets.'
              : 'Không thể kết nối hội thoại AI lúc này. Bạn vẫn có thể dùng các lựa chọn trả lời nhanh.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mistwood Apothecary server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
