
import React, { useState, useEffect, useMemo } from 'react';
import { UserRole } from '../types';
import { db } from '../services/supabase';

const formatDocument = (doc: string) => {
  const clean = doc.replace(/\D/g, '');
  if (clean.length === 11) return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (clean.length === 14) return clean.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return doc;
};

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState<'ALL' | UserRole>('ALL');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    const data = await db.getAllUsers();
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleBlockUser = async (document: string, currentBlockStatus: boolean) => {
    await db.toggleUserBlock(document, !currentBlockStatus);
    fetchUsers();
  };

  const stats = useMemo(() => ({
    total: users.length,
    drivers: users.filter(u => u.role === UserRole.DRIVER).length,
    companies: users.filter(u => u.role === UserRole.COMPANY).length
  }), [users]);

  const filteredUsers = useMemo(() => {
    if (activeFilter === 'ALL') return users;
    return users.filter(u => u.role === activeFilter);
  }, [users, activeFilter]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-xl font-black text-gray-900">Gestão Cloud de Usuários</h2>
        <div className="flex p-1 bg-gray-100 rounded-2xl">
          <button onClick={() => setActiveFilter('ALL')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${activeFilter === 'ALL' ? 'bg-white shadow-sm' : 'text-gray-400'}`}>Todos ({stats.total})</button>
          <button onClick={() => setActiveFilter(UserRole.DRIVER)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${activeFilter === UserRole.DRIVER ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400'}`}>Motoristas ({stats.drivers})</button>
          <button onClick={() => setActiveFilter(UserRole.COMPANY)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${activeFilter === UserRole.COMPANY ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>Empresas ({stats.companies})</button>
        </div>
      </div>
      <div className="overflow-x-auto">
        {loading ? (
          <div className="py-20 text-center"><div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div></div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Nome / Razão</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Documento / Cel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredUsers.map((user, idx) => (
                <tr key={idx} className={user.is_blocked ? 'bg-red-50' : ''}>
                  <td className="px-6 py-4">
                    <button onClick={() => toggleBlockUser(user.document, user.is_blocked)} className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${user.is_blocked ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {user.is_blocked ? '🚫 Bloqueado' : '✅ Ativo'}
                    </button>
                  </td>
                  <td className="px-6 py-4 font-bold text-sm text-gray-900">{user.full_name}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-mono">{formatDocument(user.document)}</div>
                    <div className="text-[10px] font-bold text-blue-600 uppercase">{user.phone}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
