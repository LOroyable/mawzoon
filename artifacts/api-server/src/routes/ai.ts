import { Router } from 'express';
import { openai } from '@workspace/integrations-openai-ai-server';

const router = Router();

// ── POST /api/ai/budget ────────────────────────────────────────────────────
// Generate a personalized monthly budget as JSON
router.post('/ai/budget', async (req, res) => {
  try {
    const { income, spendingStyle, goals = [], platforms = [] } = req.body;

    const styleLabel =
      spendingStyle === 'conservative' ? 'متحفظ (يُفضّل الادخار على الإنفاق)' :
      spendingStyle === 'free'         ? 'منفق بحرية (يستمتع بالحياة)' :
                                         'متوازن (يوازن بين المتعة والادخار)';

    const prompt = `أنت مستشار مالي خبير في السوق السعودية.
أنشئ ميزانية شهرية مخصصة بناءً على:
- الدخل: ${income} ريال/شهر
- أسلوب الإنفاق: ${styleLabel}
- الأهداف: ${goals.join('، ') || 'لم تُحدد'}
- الالتزامات الحالية: ${platforms.join('، ') || 'لا يوجد'}

أعد JSON فقط بالشكل الآتي (6 فئات مناسبة، مجموعها ${income} ريال تقريباً):
{
  "categories": [
    { "id": "string", "name": "اسم عربي", "allocated": number, "spent": 0, "icon": "ionicons-name" }
  ]
}
اختر أيقونات Ionicons مناسبة مثل: home-outline, restaurant-outline, car-outline, heart-outline, trending-up-outline, gift-outline, phone-portrait-outline, school-outline`;

    const resp = await openai.chat.completions.create({
      model: 'gpt-5.6-luna',
      max_completion_tokens: 800,
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const raw = resp.choices[0]?.message?.content ?? '{"categories":[]}';
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('[AI /budget]', err);
    res.status(500).json({ error: 'فشل توليد الميزانية' });
  }
});

// ── POST /api/ai/analysis ──────────────────────────────────────────────────
// Stream a short Arabic financial narrative
router.post('/ai/analysis', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const { profile, commitments = [] } = req.body;
    const income = profile?.monthlyIncome || 8000;
    const total  = (commitments as { amount: number }[]).reduce((s, c) => s + (c.amount || 0), 0);
    const ratio  = Math.round((total / income) * 100);
    const style  = profile?.spendingStyle || 'balanced';
    const goals  = (profile?.financialGoals as string[] || []).join('، ');
    const name   = profile?.name || 'المستخدم';
    const streak = profile?.streak || 0;

    const prompt = `أنت مستشار مالي عربي خبير. اكتب تحليلاً مالياً شخصياً وموجزاً باللغة العربية.

بيانات ${name}:
- الدخل الشهري: ${income.toLocaleString('en-US')} ريال
- إجمالي الالتزامات الشهرية: ${total.toLocaleString('en-US')} ريال (${ratio}% من الدخل)
- أسلوب الإنفاق: ${style === 'conservative' ? 'متحفظ' : style === 'free' ? 'منفق بحرية' : 'متوازن'}
- الأهداف المالية: ${goals || 'لم تُحدد'}
- أيام التتبع المتتالية: ${streak}

اكتب 3-4 جمل تشخيصية مباشرة وعملية. ابدأ بنقطة قوة، ثم التحدي الرئيسي، ثم توصية واحدة قابلة للتطبيق هذا الشهر. لا تستخدم إيموجي أو رموز.`;

    const stream = await openai.chat.completions.create({
      model: 'gpt-5.6-luna',
      max_completion_tokens: 250,
      messages: [{ role: 'user', content: prompt }],
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error('[AI /analysis]', err);
    res.write(`data: ${JSON.stringify({ done: true, error: true })}\n\n`);
    res.end();
  }
});

// ── POST /api/ai/chat ──────────────────────────────────────────────────────
// Stream Arabic financial advisor chat
router.post('/ai/chat', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const { messages = [], profile, commitments = [] } = req.body;
    const income = profile?.monthlyIncome || 8000;
    const total  = (commitments as { amount: number }[]).reduce((s, c) => s + (c.amount || 0), 0);
    const style  = profile?.spendingStyle || 'balanced';
    const goals  = (profile?.financialGoals as string[] || []).join('، ');

    const system = `أنت "موزون"، مستشار مالي ذكي متخصص في الأسواق الخليجية والسعودية.
شخصيتك: ودود، صريح، عملي — تخاطب المستخدم مباشرة وتقترح أرقاماً وخطوات عملية.

ملف المستخدم:
- الدخل الشهري: ${income.toLocaleString('en-US')} ريال
- إجمالي الالتزامات: ${total.toLocaleString('en-US')} ريال
- أسلوب الإنفاق: ${style === 'conservative' ? 'متحفظ' : style === 'free' ? 'منفق بحرية' : 'متوازن'}
- الأهداف: ${goals || 'لم تُحدد'}

قواعد: ردودك مختصرة (3-5 جمل)، عملية، مباشرة. لا إيموجي. لا تذكر أنك ذكاء اصطناعي.`;

    const stream = await openai.chat.completions.create({
      model: 'gpt-5.6-luna',
      max_completion_tokens: 400,
      messages: [
        { role: 'system', content: system },
        ...(messages as { role: 'user' | 'assistant'; content: string }[]),
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content;
      if (text) res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error('[AI /chat]', err);
    res.write(`data: ${JSON.stringify({ done: true, error: true })}\n\n`);
    res.end();
  }
});

export default router;
