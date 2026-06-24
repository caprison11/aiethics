'use strict';
'use client';

import { useState } from 'react';
import { supabase } from '@/utils/supabase';

// 판매할 메뉴 리스트
const MENU_ITEMS = [
  { id: 1, name: '달콤 떡볶이', price: 500, emoji: '🥘' },
  { id: 2, name: '바삭 소시지', price: 300, emoji: '🌭' },
  { id: 3, name: '시원한 주스', price: 200, emoji: '🧃' },
];

export default function Home() {
  const [recommendation, setRecommendation] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [orderStatus, setOrderStatus] = useState<string>(''); 
  
  // 팝업창 상태 관리
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [studentNum, setStudentNum] = useState<string>('');
  
  // 실제 주문 접수 함수
  const submitOrder = async (menuName: string, price: number) => {
    if (!studentNum) {
      alert("학생 번호를 먼저 입력해 주세요!");
      return;
    }

    try {
      const { error } = await supabase
        .from('orders')
        .insert([{ 
          student_number: parseInt(studentNum), 
          menu_name: menuName, 
          price: price 
        }]);

      if (error) throw error;

      // 주문 성공 시 처리
      setIsModalOpen(false); // 팝업 닫기
      setStudentNum(''); // 번호 초기화
      setOrderStatus('🎉 주문 접수 완료! 친구와 사이좋게 나눠 먹어요.');
      setTimeout(() => setOrderStatus(''), 3000);
      
    } catch (error) {
      console.error('주문 에러:', error);
      alert('주문 접수에 실패했어요. 선생님께 말씀해 주세요.');
    }
  };

  // AI 추천 함수
  const handleAiRecommend = async () => {
    setLoading(true);
    setRecommendation('');
    try {
      const response = await fetch('/api/recommend', { method: 'POST' });
      const data = await response.json();
      if (data.success) setRecommendation(data.recommendation);
    } catch (error) {
      setRecommendation('서버와 연결할 수 없습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-4">
      
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold text-blue-600 mb-4">
          🏪 3학년 2반 스마트 매점
        </h1>
        <p className="text-xl text-gray-600">원하는 메뉴를 터치해 주세요!</p>
      </div>

      {orderStatus && (
        <div className="mb-6 bg-green-100 text-green-700 px-6 py-3 rounded-full font-bold shadow-sm border border-green-300">
          {orderStatus}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl mb-12">
        
        {/* 주문하기 버튼: 누르면 팝업 열림 */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-white p-10 rounded-3xl shadow-lg border-4 border-transparent hover:border-blue-400 hover:shadow-xl transition-all flex flex-col items-center justify-center group"
        >
          <span className="text-7xl mb-4 group-hover:scale-110 transition-transform">🍔</span>
          <span className="text-3xl font-bold text-gray-800">간식 주문하기</span>
        </button>

        {/* AI 추천 버튼 */}
        <button 
          onClick={handleAiRecommend}
          disabled={loading}
          className="bg-yellow-400 p-10 rounded-3xl shadow-lg border-4 border-transparent hover:border-yellow-500 hover:shadow-xl transition-all flex flex-col items-center justify-center group disabled:opacity-50"
        >
          <span className="text-7xl mb-4 group-hover:scale-110 transition-transform">✨</span>
          <span className="text-3xl font-bold text-gray-900">
            {loading ? 'AI 점원 생각 중...' : 'AI 메뉴 추천'}
          </span>
        </button>
      </div>

      {/* 주문 팝업창 (Modal) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full relative">
            
            {/* 닫기 버튼 */}
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-6 text-gray-400 hover:text-red-500 text-2xl font-bold"
            >
              ✕
            </button>

            <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">메뉴를 골라주세요!</h2>
            
            {/* 학생 번호 입력 칸 */}
            <div className="mb-6 flex flex-col items-center">
              <label className="text-lg font-bold text-gray-700 mb-2">내 출석 번호</label>
              <input 
                type="number" 
                value={studentNum}
                onChange={(e) => setStudentNum(e.target.value)}
                placeholder="예: 5"
                className="w-32 text-center text-2xl p-3 border-2 border-blue-300 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* 메뉴 선택 버튼들 */}
            <div className="grid grid-cols-1 gap-4">
              {MENU_ITEMS.map((menu) => (
                <button 
                  key={menu.id}
                  onClick={() => submitOrder(menu.name, menu.price)}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-blue-50 border-2 border-transparent hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-4xl">{menu.emoji}</span>
                    <span className="text-xl font-bold text-gray-800">{menu.name}</span>
                  </div>
                  <span className="text-xl font-bold text-blue-600">{menu.price}원</span>
                </button>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* AI 추천 결과 출력 구역 */}
      {recommendation && (
        <div className="w-full max-w-3xl bg-white p-8 rounded-3xl shadow-md border-2 border-yellow-300">
          <p className="text-lg text-gray-700 whitespace-pre-wrap leading-relaxed">{recommendation}</p>
        </div>
      )}
      
    </div>
  );
}