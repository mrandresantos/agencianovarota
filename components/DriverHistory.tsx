
import React, { useEffect, useState } from 'react';
import { Cargo } from '../types';
import { db } from '../services/supabase';

interface DriverHistoryProps {
  driverCpf: string;
  userInterests?: any[];
  onRefresh?: () => void;
}

interface HistoryEntry {
  interestId: string;
  createdAt: string;
  status: string;
  vehiclePlate: string;
  cargo: Cargo | null;
}

const DriverHistory: React.FC<DriverHistoryProps> = ({ driverCpf, userInterests, onRefresh }) => {
  const [myHistory, setMyHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const cleanCpf = driverCpf.replace(/\D/g, '');
      const [interests, allCargosData] = await Promise.all([
        userInterests ? Promise.resolve(userInterests) : db.getDriverInterests(cleanCpf),
        db.getCargos()
      ]);

      const cargosMap = new Map<string, Cargo>();
      (allCargosData || []).forEach((c: any) => {
        if (!c) return;
        cargosMap.set(String(c.id), {
          id: String(c.id),
          origin: String(c.origin || ''),
          destination: String(c.destination || ''),
          product: String(c.product || ''),
          price: Number(c.price) || 0,
          weight: Number(c.weight) || 0,
          vehicleType: String(c.vehicle_type || ''),
          bodywork: String(c.bodywork || ''),
          advancePercentage: Number(c.advance_percentage) || 0,
          companyName: String(c.company_name || ''),
          createdAt: c.created_at || new Date().toISOString(),
          deliveriesCount: Number(c.deliveries_count) || 1,
          distance: Number(c.distance) || 0,
          isPaid: Boolean(c.is_paid)
        });
      });

      const historyData: HistoryEntry[] = (interests || []).map((interest: any) => {
        const cargo = cargosMap.get(String(interest.cargo_id)) || null;
        let displayStatus = interest.status || 'EM ANÁLISE DA EMPRESA';
        if (cargo?.isPaid && displayStatus === 'ACEITO PELA EMPRESA') {
          displayStatus = 'CONCLUÍDO';
        }

        return {
          interestId: String(interest.id),
          createdAt: interest.created_at || new Date().toISOString(),
          status: displayStatus,
          vehiclePlate: interest.vehicle_plate || '-',
          cargo
        };
      });

      setMyHistory(historyData);
    } catch (err) {
      console.error("Erro ao carregar histórico de interesses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [driverCpf, userInterests]);

  const pendingCount = myHistory.filter(item => item.status === 'EM ANÁLISE DA EMPRESA').length;
  const acceptedCount = myHistory.filter(item => item.status === 'ACEITO PELA EMPRESA' || item.status === 'CONCLUÍDO').length;

  if (loading) return <div className="py-12 text-center animate-pulse text-gray-400 font-black uppercase text-xs">Carregando Meus Interesses...</div>;

  return (
    <div className="space-y-6">
      {/* Resumo de Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total de Demonstrações</p>
          <p className="text-2xl font-black text-gray-900">{myHistory.length}</p>
        </div>
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100 shadow-sm">
          <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest mb-1">Em Análise da Empresa</p>
          <p className="text-2xl font-black text-amber-900">{pendingCount}</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-5 border border-green-100 shadow-sm">
          <p className="text-[10px] font-black text-green-700 uppercase tracking-widest mb-1">Interesses Aceitos</p>
          <p className="text-2xl font-black text-green-900">{acceptedCount}</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center flex-wrap gap-4">
          <div>
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-tighter">Meus Interesses em Fretes</h3>
            <p className="text-gray-400 text-xs font-medium mt-0.5">Acompanhe aqui o status de todas as suas demonstrações de interesse</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => { loadData(); onRefresh?.(); }} 
              className="text-[10px] font-black text-green-600 hover:text-green-700 uppercase tracking-widest bg-green-50 px-3 py-1.5 rounded-xl border border-green-100 transition-colors"
            >
              🔄 Atualizar Status
            </button>
            <span className="text-[10px] font-black bg-gray-100 px-3 py-1.5 rounded-xl text-gray-500 uppercase">CPF: {driverCpf}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Data Envio</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Frete / Rota</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Placa</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Valor Bruto</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-center">Status da Demonstração</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {myHistory.map((item) => (
                <tr key={item.interestId} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-xs font-bold text-gray-500 whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleDateString('pt-BR')} <br />
                    <span className="text-[10px] text-gray-400 font-normal">{new Date(item.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </td>
                  <td className="px-6 py-4">
                    {item.cargo ? (
                      <>
                        <div className="text-xs font-black text-gray-900">{item.cargo.origin.split('-')[0]} → {item.cargo.destination.split('-')[0]}</div>
                        <div className="text-[10px] text-green-700 font-extrabold uppercase mt-0.5">{item.cargo.product}</div>
                        <div className="text-[9px] text-gray-400 uppercase font-bold">{item.cargo.companyName}</div>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Carga indisponível ou removida</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs font-extrabold text-gray-700 uppercase whitespace-nowrap">
                    {item.vehiclePlate}
                  </td>
                  <td className="px-6 py-4 text-right text-xs font-black text-green-600 whitespace-nowrap">
                    {item.cargo ? `R$ ${item.cargo.price.toLocaleString('pt-BR')}` : '-'}
                  </td>
                  <td className="px-6 py-4 text-center whitespace-nowrap">
                    <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                      item.status === 'ACEITO PELA EMPRESA'
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : item.status === 'CONCLUÍDO'
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : item.status === 'NÃO EFETUADO'
                        ? 'bg-gray-100 text-gray-600 border border-gray-200'
                        : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                    }`}>
                      {item.status === 'ACEITO PELA EMPRESA' && '✅ ACEITO PELA EMPRESA'}
                      {item.status === 'CONCLUÍDO' && '🏁 CONCLUÍDO'}
                      {item.status === 'NÃO EFETUADO' && '❌ NÃO SELECIONADO'}
                      {item.status === 'EM ANÁLISE DA EMPRESA' && '⏳ EM ANÁLISE DA EMPRESA'}
                      {!['ACEITO PELA EMPRESA', 'CONCLUÍDO', 'NÃO EFETUADO', 'EM ANÁLISE DA EMPRESA'].includes(item.status) && item.status}
                    </span>
                  </td>
                </tr>
              ))}
              {myHistory.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-bold text-xs uppercase italic">
                    Nenhuma demonstração de interesse registrada neste CPF.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DriverHistory;
