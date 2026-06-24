import { NextResponse } from 'next/server';
import genAI from '@/utils/gemini';

export async function POST(request: Request) {
  try {
    // 1. Gemini에서 사용할 AI 모델을 가져옵니다.
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // 2. AI에게 보낼 명령조(프롬프트)를 작성합니다. 
    // 초등학생 학급 매점 컨셉에 맞추어 친절하게 답변하도록 설정합니다.
    const prompt = `
      당신은 초등학교 3학년 교실에서 운영되는 스마트 매점의 AI 점원입니다.
      어린이 학생들이 먹기 좋고 기분이 좋아지는 간식 메뉴(예: 떡볶이, 팝콘, 주스, 아이스크림 등) 중 3가지를 추천해 주세요.
      답변은 정중하면서도 초등학생 눈높이에 맞게 친절한 친근한 말투로 작성해 주세요.
      각 메뉴에 대한 짧은 추천 이유도 함께 적어주세요.
    `;

    // 3. Google AI Studio에 요청을 보내 결과를 받아옵니다.
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // 4. 성공적인 결과를 브라우저로 다시 전달합니다.
    return NextResponse.json({ success: true, recommendation: text });
  } catch (error) {
    console.error('Gemini API 호출 에러:', error);
    return NextResponse.json(
      { success: false, error: 'AI 추천을 가져오는 데 실패했습니다.' },
      { status: 500 }
    );
  }
}