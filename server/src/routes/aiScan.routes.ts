import fs from 'node:fs';
import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/db.js';
import { optionalAuth, type AuthRequest } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();
const GUEST_DAILY_LIMIT = 3;

interface FlowerAnalysis {
  flowerName: string;
  scientificName: string;
  meaning: string;
  occasions: string[];
  colorTone: string;
  searchKeywords: string[];
  cardMessageSuggestion: string;
  mode: 'gemini' | 'demo_fallback';
}

const FALLBACK_PROFILES: Array<{ match: RegExp; data: Omit<FlowerAnalysis, 'mode'> }> = [
  {
    match: /sun|huong|duong|yellow|vang/i,
    data: {
      flowerName: 'Hoa Hướng Dương (Sunflower)',
      scientificName: 'Helianthus annuus',
      meaning: 'Biểu tượng của niềm tin kiên định, khát vọng vươn lên và nguồn năng lượng rực rỡ hướng về phía trước.',
      occasions: ['Sinh nhật', 'Khai trương', 'Cảm ơn'],
      colorTone: 'Vàng rực rỡ',
      searchKeywords: ['hướng dương', 'cúc tana', 'vàng'],
      cardMessageSuggestion: 'Chúc bạn luôn rực rỡ, vững tin và tỏa sáng theo cách riêng của mình như những đóa hướng dương!',
    },
  },
  {
    match: /tulip/i,
    data: {
      flowerName: 'Hoa Tulip Hà Lan',
      scientificName: 'Tulipa gesneriana',
      meaning: 'Đại diện cho vẻ đẹp thanh lịch, sự thuần khiết và lời tỏ bày chân thành không phô trương.',
      occasions: ['Tỏ tình–Kỷ niệm', 'Xin lỗi', 'Sinh nhật'],
      colorTone: 'Trắng tinh khôi',
      searchKeywords: ['tulip', 'baby', 'trắng'],
      cardMessageSuggestion: 'Gửi đến bạn một khởi đầu thật nhẹ nhàng, tinh khôi và trọn vẹn yêu thương.',
    },
  },
  {
    match: /hydra|tu.?cau|cam.?tu|blue/i,
    data: {
      flowerName: 'Hoa Cẩm Tú Cầu',
      scientificName: 'Hydrangea macrophylla',
      meaning: 'Tượng trưng cho lòng biết ơn sâu sắc, sự thấu hiểu chân thành và mong muốn gắn kết bền lâu.',
      occasions: ['Xin lỗi', 'Cảm ơn', 'Sinh nhật'],
      colorTone: 'Trắng tinh khôi',
      searchKeywords: ['cẩm tú cầu', 'hồng trắng'],
      cardMessageSuggestion: 'Cảm ơn vì đã luôn lắng nghe và thấu hiểu. Mong những điều dịu dàng nhất luôn ở bên bạn.',
    },
  },
  {
    match: /orchid|lan/i,
    data: {
      flowerName: 'Lan Hồ Điệp',
      scientificName: 'Phalaenopsis',
      meaning: 'Biểu trưng cho sự quý phái, tài lộc dồi dào và sự trân trọng đặc biệt dành cho người nhận.',
      occasions: ['Khai trương', 'Cảm ơn', 'Sinh nhật'],
      colorTone: 'Vàng rực rỡ',
      searchKeywords: ['lan', 'hồ điệp', 'khai trương'],
      cardMessageSuggestion: 'Kính chúc Quý anh/chị sức khỏe dồi dào, vạn sự hanh thông và thành công viên mãn!',
    },
  },
  {
    match: /baby|cloud|trang/i,
    data: {
      flowerName: 'Hoa Baby Trắng (Gypsophila)',
      scientificName: 'Gypsophila paniculata',
      meaning: 'Sự trong trẻo, tình cảm tinh khôi và những rung động dịu dàng bền bỉ theo năm tháng.',
      occasions: ['Xin lỗi', 'Sinh nhật', 'Tỏ tình–Kỷ niệm'],
      colorTone: 'Trắng tinh khôi',
      searchKeywords: ['baby', 'tulip'],
      cardMessageSuggestion: 'Gửi một chút dịu dàng tinh khôi để ngày hôm nay của bạn thêm nhẹ nhàng và mỉm cười thật tươi.',
    },
  },
  {
    match: /daisy|tana|cuc/i,
    data: {
      flowerName: 'Hoa Cúc Tana',
      scientificName: 'Tanacetum parthenium',
      meaning: 'Niềm vui giản dị, sự gắn kết chân thành và lời động viên ấm áp mỗi ngày.',
      occasions: ['Sinh nhật', 'Cảm ơn'],
      colorTone: 'Vàng rực rỡ',
      searchKeywords: ['cúc tana', 'cắm nhà'],
      cardMessageSuggestion: 'Mong mỗi ngày của bạn đều bình yên, tươi tắn và tràn ngập niềm vui bé nhỏ!',
    },
  },
];

const DEFAULT_FALLBACK: Omit<FlowerAnalysis, 'mode'> = {
  flowerName: 'Hoa Hồng Đà Lạt',
  scientificName: 'Rosa hybrida',
  meaning: 'Biểu tượng bất hủ của tình yêu nồng nàn, sự trân trọng và những cảm xúc chân thành nhất.',
  occasions: ['Tỏ tình–Kỷ niệm', 'Sinh nhật', 'Cảm ơn'],
  colorTone: 'Đỏ nồng nàn',
  searchKeywords: ['hồng', 'cát tường', 'mẫu đơn'],
  cardMessageSuggestion: 'Mỗi cánh hoa thay lời muốn nói: cảm ơn vì đã luôn hiện diện và làm cuộc sống thêm rực rỡ.',
};

function getGuestId(req: AuthRequest): string {
  const headerId = req.headers['x-guest-id'];
  if (typeof headerId === 'string' && headerId.trim()) return headerId.trim().slice(0, 100);
  return req.ip || 'anonymous-guest';
}

async function getGuestUsedToday(guestId: string): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM ai_scan_logs
     WHERE user_id IS NULL AND guest_identifier = ? AND DATE(created_at) = CURDATE()`,
    [guestId],
  );
  return Number(rows[0]?.cnt || 0);
}

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (Array.isArray(val)) return val as T;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

// GET /api/ai-scan/quota
router.get('/quota', optionalAuth, async (req: AuthRequest, res) => {
  try {
    if (req.user) {
      res.json({ unlimited: true, remaining: null, limit: null });
      return;
    }
    const used = await getGuestUsedToday(getGuestId(req));
    res.json({
      unlimited: false,
      used,
      limit: GUEST_DAILY_LIMIT,
      remaining: Math.max(0, GUEST_DAILY_LIMIT - used),
    });
  } catch (err) {
    console.error('[AI quota]', err);
    res.json({ unlimited: false, used: 0, limit: GUEST_DAILY_LIMIT, remaining: GUEST_DAILY_LIMIT });
  }
});

// POST /api/ai-scan
router.post('/', optionalAuth, uploadImage.single('image'), async (req: AuthRequest, res) => {
  try {
    const guestId = getGuestId(req);

    if (!req.user) {
      const used = await getGuestUsedToday(guestId);
      if (used >= GUEST_DAILY_LIMIT) {
        res.status(429).json({
          code: 'GUEST_LIMIT_REACHED',
          message: 'Bạn đã dùng hết 3 lượt tra cứu miễn phí hôm nay. Đăng nhập miễn phí để tiếp tục sử dụng không giới hạn!',
          remaining: 0,
        });
        return;
      }
    }

    if (!req.file) {
      res.status(400).json({ message: 'Vui lòng chọn hoặc chụp một bức ảnh hoa để phân tích.' });
      return;
    }

    let analysis: FlowerAnalysis | null = null;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        const imgBuffer = fs.readFileSync(req.file.path);
        const prompt = `Bạn là chuyên gia hoa tươi tại cửa hàng SaigonBloom (TP.HCM).
Hãy phân tích loài hoa trong ảnh và CHỈ trả về JSON hợp lệ (không markdown) theo định dạng:
{
  "flowerName": "Tên tiếng Việt của loài hoa",
  "scientificName": "Tên khoa học",
  "meaning": "Ý nghĩa sâu sắc trong văn hóa tặng hoa (2 câu ngắn gọn, tinh tế)",
  "occasions": ["Chọn 1-3 dịp trong: Sinh nhật, Tỏ tình–Kỷ niệm, Xin lỗi, Khai trương, Cảm ơn"],
  "colorTone": "Chọn 1 tông trong: Đỏ nồng nàn, Hồng pastel, Vàng rực rỡ, Trắng tinh khôi",
  "searchKeywords": ["2-3 từ khóa tên hoa tiếng Việt để tìm trong kho sản phẩm"],
  "cardMessageSuggestion": "1 câu chúc ngắn tinh tế in thiệp"
}`;

        const result = await model.generateContent([
          prompt,
          {
            inlineData: {
              data: imgBuffer.toString('base64'),
              mimeType: req.file.mimetype,
            },
          },
        ]);
        const rawText = result.response.text().replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(rawText) as Omit<FlowerAnalysis, 'mode'>;
        if (parsed.flowerName && parsed.meaning) {
          analysis = { ...parsed, mode: 'gemini' };
        }
      } catch (aiErr) {
        console.warn('[AI Scan] Gemini fallback activated:', (aiErr as Error).message);
      }
    }

    if (!analysis) {
      const hint = `${req.file.originalname} ${(req.body?.hint as string) || ''}`;
      const matched = FALLBACK_PROFILES.find((p) => p.match.test(hint));
      analysis = { ...(matched ? matched.data : DEFAULT_FALLBACK), mode: 'demo_fallback' };
    }

    // Log scan
    await pool.query(
      'INSERT INTO ai_scan_logs (user_id, guest_identifier, detected_flower, meaning) VALUES (?, ?, ?, ?)',
      [req.user?.id || null, req.user ? null : guestId, analysis.flowerName, analysis.meaning],
    );

    // Recommend matching bouquets & addons from DB
    const [allRows] = await pool.query<RowDataPacket[]>('SELECT * FROM products ORDER BY id ASC');
    const allProducts = allRows.map((row) => ({
      ...row,
      name: String(row.name || ''),
      description: String(row.description || ''),
      meaning: String(row.meaning || ''),
      color_tone: String(row.color_tone || ''),
      flower_types: parseJsonField<string[]>(row.flower_types, []),
      occasions: parseJsonField<string[]>(row.occasions, []),
      recipient_tags: parseJsonField<string[]>(row.recipient_tags, []),
      is_addon: Boolean(row.is_addon),
      is_flash_sale: Boolean(row.is_flash_sale),
    }));

    const bouquets = allProducts.filter((p) => !p.is_addon);
    const scored = bouquets
      .map((p) => {
        let score = 0;
        const haystack = `${p.name} ${p.description} ${p.flower_types.join(' ')} ${p.meaning}`.toLowerCase();
        for (const kw of analysis!.searchKeywords || []) {
          if (haystack.includes(kw.toLowerCase())) score += 5;
        }
        if (p.color_tone === analysis!.colorTone) score += 3;
        for (const occ of analysis!.occasions || []) {
          if (p.occasions.includes(occ)) score += 2;
        }
        return { product: p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.product);

    const addons = allProducts.filter((p) => p.is_addon).slice(0, 2);

    const remaining = req.user ? null : Math.max(0, GUEST_DAILY_LIMIT - (await getGuestUsedToday(guestId)));

    res.json({
      uploadedImageUrl: `/uploads/${req.file.filename}`,
      analysis,
      recommendedProducts: scored,
      recommendedAddons: addons,
      quota: {
        unlimited: Boolean(req.user),
        remaining,
        limit: req.user ? null : GUEST_DAILY_LIMIT,
      },
    });
  } catch (err) {
    console.error('[AI Scan]', err);
    res.status(500).json({ message: 'Không thể phân tích ảnh lúc này.' });
  }
});

export default router;
