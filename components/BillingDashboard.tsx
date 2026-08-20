
import React, { useMemo, useState, useEffect } from 'react';
import { Cargo } from '../types';
import { db } from '../services/supabase';

interface BillingDashboardProps {
  cargos: Cargo[];
}

interface ReceiptData {
  agenciamentoNo?: string | number;
  date?: string;
  companyName?: string;
  companyCnpj?: string;
  companyResponsible?: string;
  driverName?: string;
  driverCpf?: string;
  driverRntrc?: string;
  driverPlateV?: string;
  driverPlateT1?: string;
  driverPlateT2?: string;
  origin?: string;
  destination?: string;
  price?: number;
  agencyFee: number;
  netValue?: number;
  observations?: string;
  cargo?: any;
}

const getFixedAgencyFee = (distance: number): number => {
  const d = Number(distance) || 0;
  if (d <= 100) return 45;
  if (d <= 300) return 70;
  if (d <= 600) return 90;
  if (d <= 1000) return 130;
  if (d <= 1500) return 170;
  if (d <= 2000) return 185;
  if (d <= 3000) return 200;
  return 250;
};

const formatDate = (isoString: string) => {
  if (!isoString) return '--/--';
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '--/--';
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch (e) {
    return '--/--';
  }
};

const BillingDashboard: React.FC<BillingDashboardProps> = ({ cargos = [] }) => {
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);
  const [companyFilter, setCompanyFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [interestsMap, setInterestsMap] = useState<Record<string, any[]>>({});
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchAllInterests = async () => {
      if (!cargos || cargos.length === 0) return;
      const map: Record<string, any[]> = {};
      const safeCargos = cargos.filter(c => c && c.id);
      const promises = safeCargos.map(async (cargo) => {
        try {
          const interests = await db.getInterests(cargo.id);
          map[cargo.id] = interests || [];
        } catch (e) {
          map[cargo.id] = [];
        }
      });
      await Promise.all(promises);
      setInterestsMap(map);
    };
    fetchAllInterests();
  }, [cargos]);

  const transactions = useMemo(() => {
    return (cargos || []).filter(c => c && c.id).map((cargo: any) => {
      const fee = getFixedAgencyFee(cargo.distance || 0);
      const interests = interestsMap[cargo.id] || [];
      
      // Prioriza dados que foram consolidados na carga no momento da atribuição
      const driverName = cargo.selected_driver_name || (interests.length > 0 ? interests[0].name : '---');
      const plateV = cargo.selected_driver_plate_v || (interests.length > 0 ? interests[0].vehicle_plate : '---');
      
      return {
        ...cargo,
        agencyFee: fee,
        netDriverValue: (Number(cargo.price) || 0) - fee,
        status: cargo.is_paid ? 'Concluído' : 'Aguardando',
        driverName: driverName,
        driverPlateV: plateV,
        driverPlateT1: cargo.selected_driver_plate_t1,
        driverPlateT2: cargo.selected_driver_plate_t2,
        isPaid: !!cargo.is_paid
      };
    });
  }, [cargos, interestsMap]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesCompany = (t.companyName || '').toLowerCase().includes(companyFilter.toLowerCase());
      if (!matchesCompany) return false;

      if (!startDate && !endDate) return true;

      const transactionDate = new Date(t.createdAt).setHours(0, 0, 0, 0);
      if (isNaN(transactionDate)) return true;

      const start = startDate ? new Date(startDate).setHours(0, 0, 0, 0) : null;
      const end = endDate ? new Date(endDate).setHours(23, 59, 59, 999) : null;
      
      const matchesStart = start ? transactionDate >= start : true;
      const matchesEnd = end ? transactionDate <= end : true;
      return matchesStart && matchesEnd;
    });
  }, [transactions, companyFilter, startDate, endDate]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce((acc, curr) => ({
      gross: acc.gross + (Number(curr.price) || 0),
      earnings: curr.status === 'Concluído' ? acc.earnings + (Number(curr.agencyFee) || 0) : acc.earnings,
      paid: curr.isPaid ? acc.paid + (Number(curr.agencyFee) || 0) : acc.paid,
      count: acc.count + 1,
      pending: curr.status === 'Aguardando' ? acc.pending + 1 : acc.pending
    }), { gross: 0, earnings: 0, paid: 0, count: 0, pending: 0 });
  }, [filteredTransactions]);

  const togglePaymentStatus = async (cargo: any) => {
    if (isUpdating || !cargo?.id) return;
    setIsUpdating(true);
    try {
      const { error } = await db.toggleCargoPayment(cargo.id, !cargo.isPaid);
      if (error) throw error;
      window.location.reload();
    } catch (err: any) {
      alert("Erro ao atualizar pagamento: " + (err.message || "Tente novamente."));
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <style>
        {`
          @media print {
            body * { visibility: hidden; background: none !important; }
            #printable-receipt, #printable-receipt * { visibility: visible; color: black !important; }
            #printable-receipt {
              position: fixed; left: 50%; top: 0; transform: translateX(-50%);
              width: 100%; max-width: 800px; margin: 0; padding: 20px;
              border: none !important; box-shadow: none !important; background-color: white !important;
            }
            .print-underline { text-decoration: underline !important; text-decoration-color: #2563eb !important; text-decoration-thickness: 3px !important; underline-offset: 8px !important; }
            .no-print { display: none !important; visibility: hidden !important; }
          }
        `}
      </style>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 no-print">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Volume Bruto</span>
          <span className="text-2xl font-black text-gray-900">R$ {totals.gross.toLocaleString('pt-BR')}</span>
        </div>
        <div className="bg-gray-900 p-6 rounded-[2rem] shadow-xl">
          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-2">Comissões Possíveis</span>
          <span className="text-2xl font-black text-white">R$ {totals.earnings.toLocaleString('pt-BR')}</span>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Total Recebido</span>
          <span className="text-2xl font-black text-blue-600">R$ {totals.paid.toLocaleString('pt-BR')}</span>
        </div>
        <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100">
          <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest block mb-2">Cargas em Aberto</span>
          <span className="text-2xl font-black text-amber-900">{totals.pending}</span>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-gray-200 overflow-hidden shadow-sm no-print">
        <div className="p-8 border-b border-gray-100 space-y-6">
          <div className="flex justify-between items-center">
             <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Faturamento Agenciamento</h3>
             {isUpdating && <div className="text-[10px] text-blue-600 animate-pulse font-black uppercase">Atualizando...</div>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              type="text" placeholder="Empresa..." value={companyFilter} onChange={(e) => setCompanyFilter(e.target.value)}
              className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-100"
            />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold outline-none" />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold outline-none" />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Data</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Transportadora</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Carga</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Comissão</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.map((t) => (
                <tr key={t.id} className={`${t.isPaid ? 'bg-green-50/30' : ''} transition-colors`}>
                  <td className="px-6 py-4 text-xs font-bold">{formatDate(t.createdAt)}</td>
                  <td className="px-6 py-4 text-xs font-bold truncate max-w-[120px]">{t.companyName || '---'}</td>
                  <td className="px-6 py-4">
                    <div className="text-xs font-black text-gray-900">{t.product || 'Carga'}</div>
                    <div className="text-[9px] text-gray-400">{(t.origin || '').split('-')[0]} → {(t.destination || '').split('-')[0]}</div>
                  </td>
                  <td className="px-6 py-4 text-right text-xs font-black">R$ {(Number(t.agencyFee) || 0).toLocaleString('pt-BR')}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase ${t.isPaid ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      {t.isPaid ? 'Liquidado' : 'Aguardando'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => {
                          const matched = (interestsMap[t.id] || []).find((i: any) => i.status === 'ACEITO PELA EMPRESA');
                          const dCpf = t.selected_driver_cpf || matched?.cpf || '';
                          const dRntrc = t.selected_driver_rntrc || matched?.rntrc || matched?.rntrc_number || '';
                          const dDate = t.createdAt ? new Date(t.createdAt).toLocaleDateString('pt-BR') : new Date().toLocaleDateString('pt-BR');
                          setSelectedReceipt({
                            agenciamentoNo: t.id,
                            date: dDate,
                            companyName: t.companyName || t.company_name || 'Nova Rota Agência de Cargas',
                            companyCnpj: t.companyCnpj || t.company_cnpj || '',
                            companyResponsible: t.companyResponsible || t.company_responsible || '',
                            driverName: t.driverName || '---',
                            driverCpf: dCpf || '---',
                            driverRntrc: dRntrc || '---',
                            driverPlateV: t.driverPlateV || '---',
                            driverPlateT1: t.driverPlateT1 || '',
                            driverPlateT2: t.driverPlateT2 || '',
                            origin: t.origin || '',
                            destination: t.destination || '',
                            price: Number(t.price) || 0,
                            agencyFee: t.agencyFee,
                            netValue: t.netDriverValue,
                            observations: t.observations || '',
                            cargo: t
                          });
                        }} 
                        className="text-[9px] font-black uppercase px-2 py-1 border rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        Recibo
                      </button>
                      <button 
                        disabled={isUpdating}
                        onClick={() => togglePaymentStatus(t)} 
                        className={`p-1.5 rounded-lg border transition-all active:scale-90 ${t.isPaid ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-300 hover:text-green-600 hover:border-green-200'}`}
                        title={t.isPaid ? "Marcar como não pago" : "Marcar como pago"}
                      >
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReceipt && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[200]">
          <div id="printable-receipt" className="bg-white rounded-3xl w-full max-w-2xl p-6 md:p-8 relative shadow-2xl overflow-y-auto max-h-[92vh] text-black font-sans text-xs leading-relaxed animate-in zoom-in-95 duration-200">
            <button onClick={() => setSelectedReceipt(null)} className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 font-black text-2xl no-print">×</button>

            {/* Header Title */}
            <div className="text-center mb-5 border-b border-gray-300 pb-3">
              <h2 className="text-base md:text-lg font-black uppercase tracking-tight text-gray-900 leading-snug">
                TERMO DE CONTRATAÇÃO E RECIBO DE<br/>AGENCIAMENTO DE CARGA
              </h2>
            </div>

            {/* Agenciamento No & Date */}
            <div className="flex justify-between items-center mb-4 font-bold border-b border-gray-200 pb-2 text-xs">
              <div>
                <span>Nº do Agenciamento:</span> <span className="font-mono text-sm underline decoration-dotted ml-1">{String(selectedReceipt.agenciamentoNo || '---')}</span>
              </div>
              <div>
                <span>Data:</span> <span className="underline decoration-dotted ml-1">{selectedReceipt.date || '____/____/______'}</span>
              </div>
            </div>

            {/* EMPRESA CONTRATANTE */}
            <div className="mb-4">
              <h3 className="font-black text-xs uppercase bg-gray-100 p-1.5 rounded text-gray-800 mb-2 border-l-4 border-blue-600">EMPRESA CONTRATANTE</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-1">
                <div className="col-span-1 md:col-span-2">
                  <span className="font-bold">Razão Social:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">{selectedReceipt.companyName || '_______________________________'}</span>
                </div>
                <div>
                  <span className="font-bold">CNPJ:</span> <span className="border-b border-gray-400 pb-0.5 font-mono ml-1">{selectedReceipt.companyCnpj || '__________________'}</span>
                </div>
                <div>
                  <span className="font-bold">Responsável:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold ml-1">{selectedReceipt.companyResponsible || '__________________'}</span>
                </div>
              </div>
            </div>

            {/* MOTORISTA / TRANSPORTADOR */}
            <div className="mb-4">
              <h3 className="font-black text-xs uppercase bg-gray-100 p-1.5 rounded text-gray-800 mb-2 border-l-4 border-blue-600">MOTORISTA / TRANSPORTADOR</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-1">
                <div className="col-span-1 md:col-span-2">
                  <span className="font-bold">Nome:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">{selectedReceipt.driverName || '_______________________________'}</span>
                </div>
                <div>
                  <span className="font-bold">CPF:</span> <span className="border-b border-gray-400 pb-0.5 font-mono ml-1">{selectedReceipt.driverCpf || '__________________'}</span>
                </div>
                <div>
                  <span className="font-bold">RNTRC:</span> <span className="border-b border-gray-400 pb-0.5 font-mono ml-1">{selectedReceipt.driverRntrc || '__________________'}</span>
                </div>
                <div className="col-span-1 md:col-span-2 flex flex-wrap gap-x-4 gap-y-1">
                  <div><span className="font-bold">Placa Cavalo:</span> <span className="border-b border-gray-400 pb-0.5 font-mono font-bold ml-1">{selectedReceipt.driverPlateV || '__________'}</span></div>
                  <div><span className="font-bold">Carreta 1:</span> <span className="border-b border-gray-400 pb-0.5 font-mono ml-1">{selectedReceipt.driverPlateT1 || '__________'}</span></div>
                  <div><span className="font-bold">Carreta 2:</span> <span className="border-b border-gray-400 pb-0.5 font-mono ml-1">{selectedReceipt.driverPlateT2 || '__________'}</span></div>
                </div>
              </div>
            </div>

            {/* DADOS DA OPERAÇÃO */}
            <div className="mb-4">
              <h3 className="font-black text-xs uppercase bg-gray-100 p-1.5 rounded text-gray-800 mb-2 border-l-4 border-blue-600">DADOS DA OPERAÇÃO</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pl-1">
                <div className="col-span-1 md:col-span-2">
                  <span className="font-bold">Origem:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">{selectedReceipt.origin || '_______________________________'}</span>
                </div>
                <div className="col-span-1 md:col-span-2">
                  <span className="font-bold">Destino:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">{selectedReceipt.destination || '_______________________________'}</span>
                </div>
                <div>
                  <span className="font-bold">Valor do Frete:</span> <span className="font-black text-gray-900 border-b border-gray-400 pb-0.5 ml-1">R$ {(Number(selectedReceipt.price) || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
                <div>
                  <span className="font-bold">Taxa de Agenciamento:</span> <span className="font-black text-blue-700 border-b border-gray-400 pb-0.5 ml-1">R$ {(Number(selectedReceipt.agencyFee) || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}</span>
                </div>
              </div>
            </div>

            {/* DECLARAÇÃO */}
            <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg text-[11px] leading-relaxed text-gray-800">
              <h3 className="font-black uppercase mb-1 text-[10px] text-gray-500">DECLARAÇÃO</h3>
              O motorista reconhece que esta operação foi intermediada pela <strong>Nova Rota Agência de Cargas</strong> e compromete-se ao pagamento da taxa de agenciamento pactuada. A empresa confirma a contratação do motorista para a operação descrita.
            </div>

            {/* ASSINATURAS */}
            <div className="mb-4">
              <h3 className="font-black text-xs uppercase bg-gray-100 p-1.5 rounded text-gray-800 mb-3 border-l-4 border-blue-600">ASSINATURAS</h3>
              
              <div className="space-y-4 text-[11px]">
                {/* EMPRESA CONTRATANTE */}
                <div className="border-b border-gray-200 pb-3">
                  <div className="font-black text-gray-700 uppercase mb-1">EMPRESA CONTRATANTE</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
                    <div className="col-span-1 md:col-span-2">
                      <span>Nome:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">{selectedReceipt.companyResponsible || selectedReceipt.companyName || '_______________________________'}</span>
                    </div>
                    <div>
                      <span>Data:</span> <span className="border-b border-gray-400 pb-0.5 text-center ml-1">{selectedReceipt.date || '____/____/______'}</span>
                    </div>
                    <div className="col-span-1 md:col-span-3 mt-1">
                      <span>Assinatura:</span> <span className="border-b border-gray-400 pb-0.5 inline-block w-[75%] md:w-[80%] min-h-[16px] ml-1"></span>
                    </div>
                  </div>
                </div>

                {/* MOTORISTA / TRANSPORTADOR */}
                <div className="border-b border-gray-200 pb-3">
                  <div className="font-black text-gray-700 uppercase mb-1">MOTORISTA / TRANSPORTADOR</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 items-end">
                    <div className="col-span-1 md:col-span-2">
                      <span>Nome:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">{selectedReceipt.driverName || '_______________________________'}</span>
                    </div>
                    <div>
                      <span>CPF:</span> <span className="border-b border-gray-400 pb-0.5 font-mono ml-1">{selectedReceipt.driverCpf || '__________________'}</span>
                    </div>
                    <div className="col-span-1 md:col-span-2 mt-1">
                      <span>Assinatura:</span> <span className="border-b border-gray-400 pb-0.5 inline-block w-[75%] md:w-[80%] min-h-[16px] ml-1"></span>
                    </div>
                    <div className="mt-1">
                      <span>Data:</span> <span className="border-b border-gray-400 pb-0.5 text-center ml-1">{selectedReceipt.date || '____/____/______'}</span>
                    </div>
                  </div>
                </div>

                {/* NOVA ROTA AGÊNCIA DE CARGAS */}
                <div>
                  <div className="font-black text-gray-700 uppercase mb-1">NOVA ROTA AGÊNCIA DE CARGAS</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 items-end">
                    <div>
                      <span>Representante:</span> <span className="border-b border-gray-400 pb-0.5 font-semibold text-gray-900 ml-1">Nova Rota Agência</span>
                    </div>
                    <div>
                      <span>Assinatura:</span> <span className="border-b border-gray-400 pb-0.5 inline-block w-[70%] min-h-[16px] ml-1"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Observações */}
            <div className="mb-4">
              <h3 className="font-black text-xs uppercase mb-1 text-gray-700">Observações</h3>
              <div className="border-b border-gray-300 py-1 min-h-[20px] text-gray-800 font-sans">{selectedReceipt.observations || ''}</div>
              <div className="border-b border-gray-300 py-1 min-h-[20px]"></div>
            </div>

            {/* Footer Note */}
            <div className="text-[10px] text-gray-500 italic text-center border-t border-gray-200 pt-3 mt-4">
              Este documento formaliza a intermediação realizada pela Nova Rota Agência de Cargas e serve como recibo da taxa de agenciamento.
            </div>

            {/* Print Action Button (no-print) */}
            <div className="mt-6 no-print">
              <button onClick={() => window.print()} className="w-full bg-blue-600 text-white py-3.5 rounded-2xl font-black uppercase text-xs hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2">
                <span>🖨️ IMPRIMIR RECIBO</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingDashboard;
