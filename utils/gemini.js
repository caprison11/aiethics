import { GoogleGenerativeAI } from '@google/generative-ai';

// .env.local 파일에 숨겨둔 API 키를 가져옵니다.
const apiKey = process.env.GEMINI_API_KEY;

// 혹시 키를 제대로 못 불러올 경우를 대비한 안전장치입니다.
if (!apiKey) {
  console.error("앗! GEMINI_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인해주세요.");
}

// Gemini AI와 소통할 수 있는 객체를 생성하여 내보냅니다.
const genAI = new GoogleGenerativeAI(apiKey);

export default genAI;