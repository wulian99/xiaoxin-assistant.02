import DashScope from 'dashscope';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages, systemPrompt } = req.body;

  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing API key' });
  }

  try {
    const client = new DashScope({ apiKey });
    const response = await client.chat.completions.create({
      model: 'qwen-turbo',        // 使用 qwen-turbo 降低成本
      messages: [
        {
          role: 'system',
          content: systemPrompt || '你是孝芯康养助手，一位温柔专业的中医健康顾问，擅长用亲切的方言与老人沟通，只提供养生建议，不替代医生诊断。'
        },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 600,
    });

    const reply = response.choices[0].message.content;
    return res.status(200).json({ reply });
  } catch (error) {
    console.error('DashScope API error:', error);
    return res.status(500).json({ error: '服务繁忙，请稍后再试' });
  }
}