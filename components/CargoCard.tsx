
import React, { useState } from 'react';
import { Cargo, UserRole } from '../types';
import { db } from '../services/supabase';

interface CargoCardProps {
  cargo: Cargo;
  userRole?: UserRole;
  myInterest?: any;
  onInterestSent?: () => void;
  driverCpf?: string;
}

const getFixedAgencyFee = (distance: number): number => {
  if (distance <= 100) return 45;
  if (distance <= 300) return 70;
  if (distance <= 600) return 90;
  if (distance <= 1000) return 130;
  if (distance <= 1500) return 170;
  if (distance <= 2000) return 185;
  if (distance <= 3000) return 200;
  return 250;
};

const maskCPF = (value: string) => {
  return value.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").slice(0, 14);
};

const maskPhone = (value: string) => {
  const clean = value.replace(/\D/g, '');
  if (clean.length <= 10) return clean.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  return clean.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3").slice(0, 15);
};

const CargoCard: React.FC<CargoCardProps> = ({ cargo, userRole = UserRole.DRIVER, myInterest, onInterestSent, driverCpf = '' }) => {
  const [showSummary, setShowSummary] = useState(false);
  const [showInterestForm, setShowInterestForm] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [interestData, setInterestData] = useState({
    name: '',
    phone: '',
    cpf: driverCpf ? maskCPF(driverCpf) : '',
    vehiclePlate: '',
    trailerPlate1: '',
    trailerPlate2: '',
    hasTracker: false,
    trackerCompany: '',
    agreedToTerms: false
  });

  const agencyFee = getFixedAgencyFee(cargo.distance);
  const netValue = cargo.price - agencyFee;
  const advanceAmount = cargo.advancePercentage; 
  const balanceToPay = netValue - advanceAmount;

  const handleSendInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interestData.agreedToTerms) return;

    setLoading(true);
    try {
      const { data, error } = await db.sendInterest({
        ...interestData,
        cargoId: cargo.id
      });

      if (error) {
        alert("Erro ao registrar interesse no banco de dados. " + (error.message || "Tente novamente."));
        return;
      }

      setIsSuccess(true);
      if (onInterestSent) {
        onInterestSent();
      }

      setTimeout(() => {
        setIsSuccess(false);
        setShowInterestForm(false);
        setInterestData({
          name: '', phone: '', cpf: driverCpf ? maskCPF(driverCpf) : '', vehiclePlate: '',
          trailerPlate1: '', trailerPlate2: '', hasTracker: false, trackerCompany: '', agreedToTerms: false
        });
      }, 3000);
    } catch (err) {
      alert("Erro ao registrar interesse. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between h-full group relative">
        {myInterest && (
          <div className="mb-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
              myInterest.status === 'ACEITO PELA EMPRESA'
                ? 'bg-green-100 text-green-800 border border-green-200'
                : myInterest.status === 'NÃO EFETUADO'
                ? 'bg-gray-100 text-gray-600 border border-gray-200'
                : 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
            }`}>
              {myInterest.status === 'ACEITO PELA EMPRESA' ? '✅ Aceito pela Empresa' :
               myInterest.status === 'NÃO EFETUADO' ? '❌ Não Selecionado' :
               '⏳ Demonstrado (Em Análise)'}
            </span>
          </div>
        )}
        <div>
          <div className="flex justify-between items-start mb-4 gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-xl font-black text-gray-900 tracking-tight group-hover:text-green-600 transition-colors break-words leading-tight">{cargo.product}</h3>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">
                {cargo.hideCompanyName ? "Nome Reservado (Segurança)" : cargo.companyName}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="text-[10px] font-black text-gray-400 block uppercase">Frete Bruto</span>
              <span className="text-lg font-black text-green-600">R$ {cargo.price.toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="flex flex-col items-center mt-1 shrink-0">
                <div className="w-3 h-3 rounded-full bg-green-500 ring-4 ring-green-50"></div>
                <div className="w-0.5 h-6 bg-gray-100 my-1"></div>
                <div className="w-3 h-3 rounded-full bg-red-500 ring-4 ring-red-50"></div>
              </div>
              <div className="flex flex-col gap-3 min-w-0 w-full overflow-hidden">
                <span className="text-sm font-black text-gray-700 truncate">{cargo.origin}</span>
                <span className="text-sm font-black text-gray-700 truncate">{cargo.destination}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-4 border-t border-gray-50">
            <div className="bg-gray-50/80 p-3 rounded-xl w-full">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Veículo e Carroceria</p>
              <p className="text-sm font-bold text-gray-900 leading-tight break-words">
                {cargo.vehicleType} <span className="mx-2 text-gray-300">|</span> {cargo.bodywork}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50/80 p-3 rounded-xl">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Peso</p>
                <p className="text-sm font-bold text-gray-900">{cargo.weight.toLocaleString('pt-BR')} Kg</p>
              </div>
              <div className="bg-gray-50/80 p-3 rounded-xl text-center">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Distância</p>
                <p className="text-sm font-bold text-gray-900">{cargo.distance} KM</p>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setShowSummary(true)} 
          className={`w-full mt-6 ${userRole === UserRole.DRIVER ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'} text-white py-4 rounded-xl font-black transition-all uppercase tracking-widest text-xs shadow-xl active:scale-95`}
        >
          Ver Detalhes do Frete
        </button>
      </div>

      {showSummary && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[110] animate-in fade-in duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-8 relative shadow-2xl max-h-[95vh] overflow-y-auto">
            <button onClick={() => setShowSummary(false)} className="absolute top-6 right-8 text-gray-400 hover:text-gray-900 font-black text-2xl">×</button>
            <header className="mb-8">
              <h4 className="text-2xl font-black text-gray-900 tracking-tight">Ficha Detalhada</h4>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Conferência de Valores e Regras</p>
            </header>
            
            <div className="space-y-6">
              {myInterest && (
                <div className={`p-4 rounded-2xl border ${
                  myInterest.status === 'ACEITO PELA EMPRESA' 
                    ? 'bg-green-50 border-green-200 text-green-900' 
                    : myInterest.status === 'NÃO EFETUADO'
                    ? 'bg-gray-50 border-gray-200 text-gray-800'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">
                      {myInterest.status === 'ACEITO PELA EMPRESA' ? '✅' : myInterest.status === 'NÃO EFETUADO' ? '❌' : '⏳'}
                    </span>
                    <span className="text-xs font-black uppercase tracking-wider">
                      Status da sua Demonstração: {myInterest.status || 'EM ANÁLISE DA EMPRESA'}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold opacity-90 leading-relaxed">
                    Você já manifestou interesse nesta carga em {new Date(myInterest.created_at || Date.now()).toLocaleDateString('pt-BR')}.
                  </p>
                </div>
              )}

              <div className="bg-gray-50 rounded-3xl p-6 border border-gray-100 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-gray-200/50">
                  <div className="text-center px-4">
                    <span className="text-[9px] font-black text-gray-400 uppercase block">Distância</span>
                    <span className="text-lg font-black text-gray-900">{cargo.distance} KM</span>
                  </div>
                  <div className="w-px h-8 bg-gray-200"></div>
                  <div className="text-center px-4">
                    <span className="text-[9px] font-black text-gray-400 uppercase block">Entregas</span>
                    <span className="text-lg font-black text-gray-900">{cargo.deliveriesCount}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-black text-gray-800 break-words"><span className="text-green-500 mr-2">●</span>{cargo.origin}</p>
                  <p className="text-sm font-black text-gray-800 break-words"><span className="text-red-500 mr-2">●</span>{cargo.destination}</p>
                </div>
              </div>

              <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest">Observações do Contratante</span>
                </div>
                <p className="text-xs font-bold text-amber-900 leading-relaxed italic">
                  {cargo.observations || "Nenhuma observação informada pela empresa."}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center px-4 py-2 bg-gray-50 rounded-xl">
                  <span className="text-[10px] font-black text-gray-500 uppercase">Valor Bruto</span>
                  <span className="text-sm font-bold text-gray-900">R$ {cargo.price.toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex justify-between items-center px-4 py-3 bg-red-50 rounded-xl text-red-600 border border-red-100/50">
                  <span className="text-[10px] font-black uppercase tracking-widest">Taxa de Agenciamento (Fixo)</span>
                  <span className="text-sm font-bold">- R$ {agencyFee.toLocaleString('pt-BR')}</span>
                </div>
                <div className="bg-gray-900 rounded-[2rem] p-6 shadow-xl">
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Líquido Motorista</span>
                    <span className="text-2xl font-black text-white">R$ {netValue.toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 pt-4 border-t border-white/10 text-white">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-green-400 uppercase">Adiantamento</span>
                      <span className="text-lg font-black text-green-400">R$ {advanceAmount.toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-blue-400 uppercase">Saldo no Destino</span>
                      <span className="text-lg font-black text-blue-400">R$ {balanceToPay.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={() => { setShowSummary(false); setShowInterestForm(true); }} 
              className={`w-full mt-8 ${userRole === UserRole.DRIVER ? 'bg-green-600' : 'bg-blue-600'} text-white font-black py-5 rounded-3xl shadow-xl uppercase tracking-widest text-sm active:scale-95 transition-transform`}
            >
              Confirmar Interesse
            </button>
          </div>
        </div>
      )}

      {showInterestForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[120]">
          <div className="bg-white rounded-[2.5rem] w-full max-w-xl p-10 relative shadow-2xl animate-in slide-in-from-bottom-8 duration-300 max-h-[95vh] overflow-y-auto">
            {isSuccess ? (
              <div className="py-20 text-center">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-2xl font-black text-gray-900">Interesse Registrado!</h3>
                <p className="text-gray-500 font-medium leading-relaxed">Nossa agência entrará em contato via WhatsApp para finalizar o carregamento.</p>
              </div>
            ) : (
              <>
                <button onClick={() => setShowInterestForm(false)} className="absolute top-6 right-8 text-gray-400 font-black text-2xl">×</button>
                <header className="mb-8">
                  <h4 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Confirmar Interesse</h4>
                  <div className="h-1 w-12 bg-green-600 mt-2 rounded-full"></div>
                </header>
                
                <form onSubmit={handleSendInterest} className="space-y-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">Nome Completo do Motorista</label>
                      <input required type="text" value={interestData.name} onChange={e => setInterestData({...interestData, name: e.target.value})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 font-bold focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="Nome do Condutor" />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">Celular / WhatsApp</label>
                      <input required type="text" value={interestData.phone} onChange={e => setInterestData({...interestData, phone: maskPhone(e.target.value)})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 font-bold focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="(00) 00000-0000" />
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">CPF do Motorista</label>
                      <input required type="text" value={interestData.cpf} onChange={e => setInterestData({...interestData, cpf: maskCPF(e.target.value)})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 font-bold focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="000.000.000-00" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">Placa do Veículo</label>
                        <input required type="text" value={interestData.vehiclePlate} onChange={e => setInterestData({...interestData, vehiclePlate: e.target.value})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 font-bold focus:ring-2 focus:ring-green-500 outline-none transition-all uppercase" placeholder="Placa Cavalo" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">Placa Carreta 1</label>
                        <input type="text" value={interestData.trailerPlate1} onChange={e => setInterestData({...interestData, trailerPlate1: e.target.value})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all uppercase" placeholder="Opcional" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">Placa Carreta 2</label>
                        <input type="text" value={interestData.trailerPlate2} onChange={e => setInterestData({...interestData, trailerPlate2: e.target.value})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-gray-50 font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all uppercase" placeholder="Opcional" />
                      </div>
                    </div>

                    <div className="p-5 border border-gray-100 bg-gray-50 rounded-3xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Monitoramento</p>
                          <p className="text-sm font-black text-gray-800">O veículo possui rastreador?</p>
                        </div>
                        <div className="flex p-1 bg-white border border-gray-200 rounded-xl">
                          <button type="button" onClick={() => setInterestData({...interestData, hasTracker: false})} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${!interestData.hasTracker ? 'bg-red-600 text-white shadow-lg shadow-red-100' : 'text-gray-400'}`}>Não</button>
                          <button type="button" onClick={() => setInterestData({...interestData, hasTracker: true})} className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${interestData.hasTracker ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'text-gray-400'}`}>Sim</button>
                        </div>
                      </div>
                      {interestData.hasTracker && (
                        <div className="animate-in slide-in-from-top-2 duration-200">
                          <label className="text-[10px] font-black uppercase text-gray-400 block mb-1 px-1">Empresa Gerenciadora / Operadora</label>
                          <input required type="text" value={interestData.trackerCompany} onChange={e => setInterestData({...interestData, trackerCompany: e.target.value})} className="w-full px-5 py-3.5 rounded-2xl border border-gray-100 bg-white font-bold focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="Ex: Sascar, OnixSat, Autotrac..." />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-red-50 p-6 rounded-3xl border border-red-100 flex items-start gap-4 cursor-pointer" onClick={() => setInterestData({...interestData, agreedToTerms: !interestData.agreedToTerms})}>
                    <div className="pt-1">
                      <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${interestData.agreedToTerms ? 'bg-red-600 border-red-600' : 'bg-white border-red-200'}`}>
                        {interestData.agreedToTerms && (
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>
                        )}
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-red-900 leading-relaxed">
                        Estou ciente de que o valor fixo do agenciamento de <span className="font-black">R$ {agencyFee.toLocaleString('pt-BR')}</span> será integralmente deduzido do meu pagamento no ato da liberação do adiantamento.
                      </p>
                    </div>
                  </div>
                  
                  <button 
                    type="submit" 
                    disabled={!interestData.agreedToTerms || loading}
                    className={`w-full font-black py-5 rounded-3xl shadow-xl uppercase tracking-widest text-sm transition-all active:scale-95 ${interestData.agreedToTerms ? 'bg-green-600 text-white shadow-green-100 hover:bg-green-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'} flex items-center justify-center`}
                  >
                    {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Manifestar Interesse Agora'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CargoCard;
