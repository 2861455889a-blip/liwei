const MINIMAX_API_URL = 'https://api.minimax.chat/v1/text/chatcompletion_pro'
const MINIMAX_API_KEY = import.meta.env.VITE_MINIMAX_API_KEY as string | undefined

export interface InterpretTarotParams {
  cards: string[]
  positions: ('正位' | '逆位')[]
  spread_type: string
  question?: string
}

function buildTarotPrompt(params: InterpretTarotParams): string {
  const { cards, positions, spread_type, question } = params
  const cardList = cards.map((card, i) => `【第${i + 1}张】${card}（${positions[i]}）`).join('\n')
  const questionPart = question ? `\n求问者问题：${question}` : ''

  return `你是专业的塔罗占卜师，请为以下牌阵提供深度解读。

牌阵类型：${spread_type}
抽取的牌：
${cardList}${questionPart}

请提供：
1. 每张牌的核心牌意（结合正/逆位）
2. 牌阵整体能量流向分析
3. 针对求问者的具体建议

请用富有洞察力且温暖的语气解读，如同与朋友谈心。字数300-500字。`
}

export async function interpretTarot(params: InterpretTarotParams): Promise<string> {
  if (!MINIMAX_API_KEY) {
    // Fallback to local interpretation if no API key
    return generateLocalInterpretation(params)
  }

  try {
    const response = await fetch(MINIMAX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_API_KEY}`
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01',
        messages: [
          {
            role: 'user',
            content: buildTarotPrompt(params)
          }
        ],
        temperature: 0.7
      })
    })

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }

    const data = await response.json()
    return data.choices?.[0]?.message?.content || '抱歉，AI 解读暂时不可用。'
  } catch (err) {
    console.error('Tarot AI interpretation error:', err)
    return generateLocalInterpretation(params)
  }
}

function generateLocalInterpretation(params: InterpretTarotParams): string {
  const { cards, positions, spread_type, question } = params
  const cardList = cards.map((c, i) => `${i + 1}. ${c}（${positions[i]}）`).join('、')

  return `🔮 塔罗解读

牌阵：${spread_type}
抽到的牌：${cardList}
${question ? `求问：${question}\n` : ''}

【整体能量】
这些牌形成了一个独特的能量场，每张牌都在诉说着你生命故事中的一个章节。

【建议】
静心感受每张牌给你的直觉反馈。塔罗的意义不在于机械地查牌意，而在于你与牌面产生的共鸣。

💡 提示：配置 VITE_MINIMAX_API_KEY 环境变量可开启 AI 深度解读功能。`
}
