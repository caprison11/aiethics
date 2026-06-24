'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase';
import Link from 'next/link';

interface Order {
  id: number;
  created_at: string;
  student_number: number;
  menu_name: string;
  price: number;
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setOrders(data);
    } catch (error) {
      console.error('데이터를 불러오는 중 에러 발생:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeOrder = async (id: number) => {
    const isConfirmed = window.confirm('이 주문을 완료(삭제) 처리하시겠습니까?');
    if (!isConfirmed) return;

    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setOrders(orders.filter(order => order.id !== id));
      alert('주문 처리가 완료되었습니다!');
    } catch (error) {
      console.error('주문 삭제 중 에러 발생:', error);
      alert('주문 처리에 실패했습니다.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            📊 스마트 매점 관리자 시스템
          </h1>
          <Link href="/" className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 font-bold transition-colors">
            학생용 키오스크로 돌아가기
          </Link>
        </div>
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">데이터를 불러오는 중입니다...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-200 text-gray-700 text-lg">
                  <th className="p-4 border-b text-center">출석 번호</th>
                  <th className="p-4 border-b">주문 메뉴</th>
                  <th className="p-4 border-b text-center">금액</th>
                  <th className="p-4 border-b">주문 시간</th>
                  <th className="p-4 border-b text-center">관리</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500 text-lg">
                      아직 접수된 주문이 없습니다.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 border-b last:border-0 text-lg">
                      <td className="p-4 text-center font-bold text-blue-600">{order.student_number}번</td>
                      <td className="p-4 font-semibold text-gray-800">{order.menu_name}</td>
                      <td className="p-4 text-center text-gray-600">{order.price}원</td>
                      <td className="p-4 text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleString('ko-KR')}
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => completeOrder(order.id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded font-bold text-sm transition-colors"
                        >
                          완료 처리
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}