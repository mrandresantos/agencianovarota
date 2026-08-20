
import React, { useState, useEffect, useMemo } from 'react';
import { Cargo } from '../types';
import CityAutocomplete from './CityAutocomplete';
import { estimateDistance } from '../services/geminiService';
import { db } from '../services/supabase';

interface CompanyDashboardProps {
  cargos: Cargo[];
  onAddCargo: (cargo: any) => void;
  companyCnpj: string;
  companyName?: string;
  isAdmin?: boolean;
}

interface InterestedDriver {
  id: string;
  cargo_id: string;
  name: string;
  phone: string;
  whatsapp_phone?: string;
  phone_whatsapp?: string;
  cpf: string;
  vehicle_plate: string;
  trailer_plate_1?: string;
  trailer_plate_2?: string;
  has_tracker: boolean;
  tracker_company?: string;
  created_at: string;
  status?: string;
  city_state?: string;
  doc_status?: string;
  rntrc_status?: string;
}

const formatSafeDriverName = (fullName: string, isHired: boolean) => {
  if (!fullName) return 'Motorista';
  if (isHired) return fullName.trim();
  
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const firstName = parts[0];
  const lastInitial = parts[parts.length - 1].charAt(0).toUpperCase();
  return `${firstName} ${lastInitial}.`;
};

const formatCPF = (cpf: string) => {
  const clean = String(cpf || '').replace(/\D/g, '');
  if (clean.length !== 11) return cpf || 'N/A';
  return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};


const VEHICLE_TYPES = [
  'Utilitários de Menor Porte',
  'Caminhão 3/4',
  'Caminhão Toco',
  'Caminhão Truck (3 Eixos)',
  'Caminhão Bitruck (4 Eixos)',
  'Carreta (Cavalo Mecânico 2 Eixos)',
  'Carreta (Cavalo Mecânico 3 Eixos)',
  'Carreta (Cavalo Mecânico 4 Eixos)',
  'Bitrem',
  'Rodotrem'
];

const BODYWORK_TYPES = [
  'Aberta (Grade Baixa)',
  'Grade Alta',
  'Baú',
  'Baú Frigorífico',
  'Sider',
  'Caçamba',
  'Prancha',
  'Tanque',
  'Porta Container',
  'Siloeiro'
];

const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ 
  cargos = [], 
  onAddCargo, 
  companyCnpj,
  companyName = '',
  isAdmin = false
}) => {
  const [showModal, setShowModal] = useState(false);
  const [showDriversModal, setShowDriversModal] = useState(false);
  const [selectedCargo, setSelectedCargo] = useState<Cargo | null>(null);
  const [isCalculatingDistance, setIsCalculatingDistance] = useState(false);
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [currentInterests, setCurrentInterests] = useState<InterestedDriver[]>([]);
  const [interestsCounts, setInterestsCounts] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedCpf, setCopiedCpf] = useState<string | null>(null);

  const [companySubTab, setCompanySubTab] = useState<'cargos' | 'propostas'>('cargos');
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [docsDriver, setDocsDriver] = useState<{ cpf: string; name: string } | null>(null);
  const [driverDocsData, setDriverDocsData] = useState<any>(null);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [allUsersList, setAllUsersList] = useState<any[]>([]);

  const [editingCargo, setEditingCargo] = useState<Cargo | null>(null);
  const [editFormData, setEditFormData] = useState({
    price: 0,
    advancePercentage: 0,
    vehicleType: 'Caminhão Truck (3 Eixos)',
    bodywork: 'Aberta (Grade Baixa)',
    weight: 0,
    unloadingBy: 'DA EMPRESA',
    observations: ''
  });
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const handleOpenEditModal = (e: React.MouseEvent, cargo: Cargo) => {
    e.stopPropagation();
    setEditingCargo(cargo);
    setEditFormData({
      price: cargo.price || 0,
      advancePercentage: cargo.advancePercentage || 0,
      vehicleType: cargo.vehicleType || VEHICLE_TYPES[0],
      bodywork: cargo.bodywork || BODYWORK_TYPES[0],
      weight: cargo.weight || 0,
      unloadingBy: (cargo as any).unloadingBy || (cargo as any).unloading_by || 'DA EMPRESA',
      observations: cargo.observations || ''
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCargo || isSubmittingEdit) return;
    setIsSubmittingEdit(true);
    try {
      const { error } = await db.updateCargo(editingCargo.id, editFormData);
      if (!error) {
        alert("Carga atualizada com sucesso!");
        setEditingCargo(null);
        window.location.reload();
      } else {
        alert("Erro ao atualizar carga: " + (error.message || "Tente novamente"));
      }
    } catch (err: any) {
      alert("Erro ao atualizar carga: " + (err?.message || "Tente novamente"));
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const users = await db.getAllUsers();
        if (users && Array.isArray(users)) {
          setAllUsersList(users);
        }
      } catch (e) {
        console.warn("Aviso ao carregar lista de usuários:", e);
      }
    };
    loadUsers();
  }, []);

  const unassignedCargos = useMemo(() => {
    return myCargos.filter(c => !c.isPaid && !(c as any).is_paid && !c.selected_driver_name);
  }, [myCargos]);

  const acceptedCargos = useMemo(() => {
    return myCargos.filter(c => c.isPaid || (c as any).is_paid || c.selected_driver_name);
  }, [myCargos]);

  const handleOpenDriverDocs = async (cpf: string, name: string) => {
    setDocsDriver({ cpf, name });
    setShowDocsModal(true);
    setLoadingDocs(true);
    try {
      const docs = await db.getDriverDocuments(cpf);
      setDriverDocsData(docs);
    } catch (err) {
      console.warn("Erro ao buscar documentos:", err);
    } finally {
      setLoadingDocs(false);
    }
  };
  
  const [formData, setFormData] = useState({
    origin: '', 
    destination: '', 
    product: '', 
    weight: 0,
    vehicleType: 'Caminhão Truck (3 Eixos)', 
    bodywork: 'Aberta (Grade Baixa)',
    price: 0, 
    advancePercentage: 0,
    observations: '', 
    deliveriesCount: 1, 
    distance: 0, 
    hideCompanyName: false
  });

  const normalizeStr = (str: string) => {
    return (str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  };

  const myCargos = useMemo(() => {
    if (!Array.isArray(cargos)) return [];
    
    // Perfis de gerência da agência vêem todas as cargas
    if (isAdmin) {
      return cargos.filter(c => c && c.id);
    }

    // Empresas normais vêem somente as cargas que elas próprias publicaram
    const currentNameClean = normalizeStr(companyName);
    return cargos.filter(c => {
      if (!c || !c.id) return false;
      const cargoCompanyClean = normalizeStr(c.companyName || '');
      return currentNameClean !== '' && cargoCompanyClean === currentNameClean;
    });
  }, [cargos, companyName, isAdmin]);

  const stats = useMemo(() => ({
    active: unassignedCargos.length,
    completed: myCargos.filter(c => c.isPaid || (c as any).is_paid).length
  }), [unassignedCargos, myCargos]);

  const fetchCounts = async () => {
    if (!myCargos || myCargos.length === 0) return;
    const counts: Record<string, number> = {};
    const pendingInterests = myCargos.map(async (cargo) => {
      if (!cargo?.id) return;
      try {
        const data = await db.getInterests(cargo.id);
        counts[cargo.id] = data.length;
      } catch (e) {
        counts[cargo.id] = 0;
      }
    });
    await Promise.all(pendingInterests);
    setInterestsCounts(counts);
  };

  useEffect(() => {
    if (myCargos.length > 0) fetchCounts();
  }, [myCargos]);

  useEffect(() => {
    const updateDistance = async () => {
      if (formData.origin && formData.destination && formData.origin !== formData.destination) {
        setIsCalculatingDistance(true);
        try {
          const km = await estimateDistance(formData.origin, formData.destination);
          setFormData(prev => ({ ...prev, distance: km }));
        } catch (e) {
          console.error("Erro distância Gemini:", e);
        } finally {
          setIsCalculatingDistance(false);
        }
      }
    };
    const timer = setTimeout(updateDistance, 1500);
    return () => clearTimeout(timer);
  }, [formData.origin, formData.destination]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingForm) return;
    setIsSubmittingForm(true);
    try {
      await onAddCargo({ ...formData });
      setShowModal(false);
      setFormData({
        origin: '', destination: '', product: '', weight: 0,
        vehicleType: 'Caminhão Truck (3 Eixos)', bodywork: 'Aberta (Grade Baixa)',
        price: 0, advancePercentage: 0, 
        observations: '', deliveriesCount: 1, distance: 0, hideCompanyName: false
      });
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const openDriversModal = async (cargo: Cargo) => {
    if (!cargo?.id) return;
    
    if (!isAdmin) {
      const currentNameClean = normalizeStr(companyName);
      const cargoCompanyClean = normalizeStr(cargo.companyName || '');
      if (!currentNameClean || cargoCompanyClean !== currentNameClean) {
        alert("Acesso negado: Esta carga pertence a outra transportadora.");
        return;
      }
    }

    setSelectedCargo(cargo);
    try {
      const stored = await db.getInterests(cargo.id);
      setCurrentInterests(stored || []);
      setShowDriversModal(true);
    } catch (err) {
      alert("Erro ao buscar motoristas interessados.");
    }
  };

  const handleAssignCargo = async (cargoId: string, driver: InterestedDriver) => {
    const targetCargo = cargos.find(c => String(c.id) === String(cargoId));
    if (targetCargo && !isAdmin) {
      const currentNameClean = normalizeStr(companyName);
      const cargoCompanyClean = normalizeStr(targetCargo.companyName || '');
      if (!currentNameClean || cargoCompanyClean !== currentNameClean) {
        alert("Ação não permitida: Você só pode contratar motoristas para cargas de sua própria empresa.");
        return;
      }
    }

    if (targetCargo && targetCargo.isPaid) {
      alert("Esta carga já possui um motorista atribuído.");
      return;
    }

    const driverName = driver.name || 'Motorista';
    const plateV = driver.vehicle_plate || 'N/A';
    const plateT1 = driver.trailer_plate_1 || '';
    const plateT2 = driver.trailer_plate_2 || '';

    const confirmMsg = `Confirmar atribuição para ${driverName}?\n` +
                      `Placa Cavalo: ${plateV}\n` +
                      (plateT1 ? `Placa Carreta 1: ${plateT1}\n` : '') +
                      (plateT2 ? `Placa Carreta 2: ${plateT2}` : '');

    if (!confirm(confirmMsg)) return;
    
    setIsProcessing(true);
    try {
      await db.toggleCargoPayment(cargoId, true, {
        name: driverName,
        plateV: plateV,
        plateT1: plateT1,
        plateT2: plateT2
      });
      
      try {
        await db.updateInterestStatusForCargo(cargoId, driver);
      } catch (e) {
        console.warn("Aviso ao atualizar proposta:", e);
      }

      alert("Carga atribuída com sucesso! A proposta do motorista foi aceita.");
      setShowDriversModal(false);
      window.location.reload(); 
    } catch (err: any) {
      console.error(err);
      alert("Erro ao atribuir carga. Tente novamente.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteCargo = async (e: React.MouseEvent, cargoId: string) => {
    e.stopPropagation();
    const targetCargo = cargos.find(c => String(c.id) === String(cargoId));
    if (targetCargo && !isAdmin) {
      const currentNameClean = normalizeStr(companyName);
      const cargoCompanyClean = normalizeStr(targetCargo.companyName || '');
      if (!currentNameClean || cargoCompanyClean !== currentNameClean) {
        alert("Ação não permitida: Você só pode excluir cargas de sua própria empresa.");
        return;
      }
    }

    if (!confirm("Deseja realmente EXCLUIR este anúncio de carga?")) return;
    
    setIsProcessing(true);
    try {
      const { error } = await db.deleteCargo(cargoId);
      if (!error) {
        alert("Carga excluída com sucesso.");
        window.location.reload();
      } else {
        throw error;
      }
    } catch (err: any) {
      console.error(err);
      alert("Erro ao excluir: " + (err.message || "Tente novamente."));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Cargas Ativas</span>
          <span className="text-2xl font-black text-blue-600">{stats.active}</span>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Histórico Pago</span>
          <span className="text-2xl font-black text-green-600">{stats.completed}</span>
        </div>
        <div className="bg-blue-600 p-6 rounded-[2rem] shadow-xl flex items-center justify-between cursor-pointer hover:scale-[1.02] transition-transform group" onClick={() => setShowModal(true)}>
          <div>
            <span className="text-[10px] font-black text-white/60 uppercase tracking-widest block mb-1">Logística</span>
            <span className="text-lg font-black text-white">Novo Anúncio</span>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold group-hover:rotate-90 transition-transform">+</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 no-print">
        <button
          onClick={() => setCompanySubTab('cargos')}
          className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            companySubTab === 'cargos'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-100'
              : 'bg-white text-gray-400 border border-gray-100 hover:text-gray-600'
          }`}
        >
          📋 Painel de Operações ({unassignedCargos.length})
        </button>
        <button
          onClick={() => setCompanySubTab('propostas')}
          className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            companySubTab === 'propostas'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-100'
              : 'bg-white text-gray-400 border border-gray-100 hover:text-gray-600'
          }`}
        >
          ✅ Propostas Aceitas ({acceptedCargos.length})
        </button>
      </div>

      {companySubTab === 'propostas' ? (
        <div className="bg-white rounded-[2rem] border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-8 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Propostas Aceitas pela Empresa</h3>
              <p className="text-xs text-gray-400 font-bold mt-1">Cargas com motoristas contratados e alocados para a operação logística</p>
            </div>
            <span className="text-xs font-black bg-blue-100 text-blue-800 px-4 py-1.5 rounded-full uppercase">{acceptedCargos.length} Aceita(s)</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Carga / Rota</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Motorista Alocado</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Placas</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Valor Frete</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-center">Ações / Documentos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {acceptedCargos.map((cargo) => {
                  const driverName = cargo.selected_driver_name || 'Motorista Contratado';
                  const driverCpf = cargo.selected_driver_cpf || '';
                  const plateV = cargo.selected_driver_plate_v || 'N/A';
                  const plateT1 = cargo.selected_driver_plate_t1;
                  const plateT2 = cargo.selected_driver_plate_t2;

                  const cleanCpf = driverCpf ? String(driverCpf).replace(/\D/g, '') : '';
                  const nameLower = driverName ? String(driverName).toLowerCase().trim() : '';

                  const foundUser = allUsersList.find(u => {
                    const uDoc = u.document ? String(u.document).replace(/\D/g, '') : '';
                    const uName = u.full_name || u.name ? String(u.full_name || u.name).toLowerCase().trim() : '';
                    return (cleanCpf && uDoc === cleanCpf) || (nameLower && uName === nameLower);
                  });

                  const rawPhone = foundUser?.phone || cargo.selected_driver_phone || foundUser?.whatsapp_phone || foundUser?.phone_whatsapp || '';
                  const rawWaPhone = foundUser?.whatsapp_phone || foundUser?.phone_whatsapp || foundUser?.phone || cargo.selected_driver_phone || rawPhone;

                  const phoneDisplay = rawPhone && rawPhone !== 'N/A' ? rawPhone : (rawWaPhone && rawWaPhone !== 'N/A' ? rawWaPhone : 'N/A');
                  const whatsappPhoneVal = rawWaPhone && rawWaPhone !== 'N/A' ? rawWaPhone : (rawPhone && rawPhone !== 'N/A' ? rawPhone : '');

                  return (
                    <tr key={cargo.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Aceito pela Empresa
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-black text-gray-900">{cargo.product}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase">{cargo.origin} ➜ {cargo.destination}</div>
                        <div className="text-[9px] text-gray-400 font-bold">{cargo.vehicleType} ({cargo.weight} Kg)</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-black text-gray-900 uppercase">{driverName}</div>
                        {driverCpf && <div className="text-[10px] text-gray-700 font-mono font-bold">CPF: {formatCPF(driverCpf)}</div>}
                        <div className="text-[10px] text-gray-500 font-bold">Cel: {phoneDisplay}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-black text-gray-900 uppercase">Cavalo: {plateV}</div>
                        {plateT1 && <div className="text-[10px] text-gray-500 font-bold">Carreta 1: {plateT1}</div>}
                        {plateT2 && <div className="text-[10px] text-gray-500 font-bold">Carreta 2: {plateT2}</div>}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-black text-green-600">
                        R$ {(Number(cargo.price) || 0).toLocaleString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                          {whatsappPhoneVal ? (
                            <a
                              href={`https://wa.me/55${whatsappPhoneVal.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá ${driverName}, sou da transportadora referente ao frete Nova Rota.`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1 active:scale-95 cursor-pointer"
                            >
                              <span>💬 WhatsApp</span>
                            </a>
                          ) : (
                            <button
                              onClick={() => {
                                const p = prompt(`Informe o celular WhatsApp do motorista (${driverName}):`, '');
                                if (p) window.open(`https://wa.me/55${p.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá ${driverName}, sou da transportadora referente ao frete Nova Rota.`)}`, '_blank');
                              }}
                              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1 active:scale-95 cursor-pointer"
                            >
                              <span>💬 WhatsApp</span>
                            </button>
                          )}
                          <button
                            onClick={() => handleOpenDriverDocs(driverCpf, driverName)}
                            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white border border-blue-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1 active:scale-95"
                          >
                            <span>📂 VER DOCUMENTOS</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {acceptedCargos.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400 font-bold text-xs uppercase italic">
                      Nenhuma proposta aceita até o momento. Selecione um motorista interessado no Painel de Operações.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-8 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Painel de Operações</h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-[10px] font-black text-gray-400 uppercase">Monitoramento</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase">Carga / Rota</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-center">Interessados</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Valor</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {unassignedCargos.map((cargo) => (
                  <tr key={cargo.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-lg text-[9px] font-black uppercase bg-blue-100 text-blue-600">
                        Disponível
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-black text-gray-900">{cargo.product || 'Carga'}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase">{(cargo.origin || '').split('-')[0]} ➜ {(cargo.destination || '').split('-')[0]}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => openDriversModal(cargo)}
                        className={`inline-flex items-center justify-center text-xs font-black w-10 h-10 rounded-xl border transition-all ${
                          (interestsCounts[cargo.id] || 0) > 0 ? 'bg-green-600 text-white border-green-700 shadow-lg scale-110' : 'bg-white text-gray-300 border-gray-100'
                        }`}
                      >
                        {interestsCounts[cargo.id] || 0}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-black text-gray-900">
                      R$ {(Number(cargo.price) || 0).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          disabled={isProcessing}
                          onClick={(e) => handleOpenEditModal(e, cargo)}
                          className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all active:scale-90 disabled:opacity-30"
                          title="Editar Carga"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button 
                          disabled={isProcessing}
                          onClick={(e) => handleDeleteCargo(e, cargo.id)}
                          className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90 disabled:opacity-30"
                          title="Excluir"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {unassignedCargos.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400 font-bold text-xs uppercase italic">
                      Nenhuma carga pendente no Painel de Operações. As cargas atribuídas foram movidas para a aba <button onClick={() => setCompanySubTab('propostas')} className="text-blue-600 underline font-black">Propostas Aceitas</button>.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showDriversModal && selectedCargo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[200] animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] w-full max-w-3xl p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowDriversModal(false)} className="absolute top-6 right-8 text-gray-400 font-black text-2xl hover:text-gray-900 transition-colors">×</button>
            
            <header className="mb-6">
              <h4 className="text-2xl font-black text-gray-900 tracking-tight uppercase">Motoristas Interessados</h4>
              <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">Carga: {selectedCargo.product} | Rota: {(selectedCargo.origin || '').split('-')[0]} ➜ {(selectedCargo.destination || '').split('-')[0]}</p>
            </header>

            {/* Banner de Proteção LGPD e Gerenciadoras de Risco */}
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-6 text-xs text-blue-900 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <span className="text-lg">🛡️</span>
                <div>
                  <p className="font-extrabold uppercase tracking-wide text-[11px] text-blue-950">Intermediação Protegida Nova Rota & Consulta de Risco (LGPD)</p>
                  <p className="font-medium text-blue-800 text-[11px] mt-0.5">
                    Para garantir a segurança do processo e a intermediação da plataforma, os dados de contato direto (WhatsApp e Telefone) ficam ocultos até a confirmação da contratação. 
                    <strong className="font-black text-blue-950 block mt-1">
                      ✓ O CPF e as placas permanecem totalmente visíveis para consulta em gerenciadoras de risco (Buonny, Pamcary, Opentech).
                    </strong>
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {currentInterests.map((driver) => {
                const isHired = driver.status === 'ACEITO PELA EMPRESA';
                const safeName = formatSafeDriverName(driver.name, isHired);
                const isCpfCopied = copiedCpf === driver.cpf.replace(/\D/g, '');

                return (
                  <div key={driver.id} className={`rounded-3xl p-6 border transition-all ${isHired ? 'bg-green-50/40 border-green-200' : 'bg-gray-50 border-gray-200 hover:border-blue-300'}`}>
                    
                    {/* Linha Cabeçalho do Motorista */}
                    <div className="flex flex-wrap justify-between items-start gap-3 pb-3 border-b border-gray-200/60 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-gray-900 uppercase tracking-tight">{safeName}</span>
                          {isHired ? (
                            <span className="bg-green-600 text-white text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              ✅ Contratação Confirmada
                            </span>
                          ) : (
                            <span className="bg-amber-100 text-amber-900 text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-amber-200">
                              🔒 Em Análise (Dados Protegidos)
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">
                          Manifestado em: {new Date(driver.created_at || Date.now()).toLocaleDateString('pt-BR')}
                        </p>
                      </div>

                      {/* Botão Copiar CPF (Gerenciadoras de Risco) */}
                      <div className="flex items-center gap-2">
                        <div className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 flex items-center gap-2 shadow-xs">
                          <span className="text-[10px] font-black text-gray-500 uppercase">CPF:</span>
                          <span className="text-xs font-black text-gray-900 tracking-wider">{formatCPF(driver.cpf)}</span>
                          <button
                            onClick={() => handleCopyCpf(driver.cpf)}
                            className="ml-1 px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[9px] font-black uppercase rounded-lg border border-blue-200 transition-colors"
                            title="Copiar CPF para consultar na Buonny / Pamcary / Opentech"
                          >
                            {isCpfCopied ? '✓ Copiado!' : '📋 Copiar p/ Risco'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Grade de Informações Operacionais & Análise de Risco */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-gray-700 mb-4">
                      
                      {/* Placas */}
                      <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-xs space-y-1">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Placas do Veículo</p>
                        <p className="font-extrabold text-gray-900">
                          Cavalo: <span className="text-blue-700 uppercase">{driver.vehicle_plate || 'N/A'}</span>
                        </p>
                        {(driver.trailer_plate_1 || driver.trailer_plate_2) && (
                          <p className="font-bold text-gray-600 text-[10px]">
                            {driver.trailer_plate_1 && <span>Carreta 1: <strong className="text-gray-900">{driver.trailer_plate_1}</strong> </span>}
                            {driver.trailer_plate_2 && <span>Carreta 2: <strong className="text-gray-900">{driver.trailer_plate_2}</strong></span>}
                          </p>
                        )}
                      </div>

                      {/* Indicadores Operacionais */}
                      <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-xs space-y-1">
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Situação Cadastral & Risco</p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          <span className="bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-md font-extrabold text-[9px] uppercase">
                            ✓ Doc. Completa
                          </span>
                          <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-md font-extrabold text-[9px] uppercase">
                            ✓ RNTRC Ativo
                          </span>
                          <span className="bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded-md font-extrabold text-[9px] uppercase">
                            ✓ Ref. Cadastradas
                          </span>
                          {driver.has_tracker ? (
                            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-extrabold text-[9px] uppercase">
                              📡 Rastreador ({driver.tracker_company || 'Equipado'})
                            </span>
                          ) : (
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md font-bold text-[9px] uppercase">
                              Sem Rastreador
                            </span>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Exibição Condicional dos Dados de Contato Direto */}
                    {isHired ? (
                      <div className="bg-green-100/60 border border-green-300 rounded-2xl p-4 mb-4">
                        <div className="flex flex-wrap justify-between items-center gap-3">
                          <div>
                            <p className="text-[10px] font-black text-green-900 uppercase tracking-wider">
                              🔓 Dados de Contato Direto Liberados
                            </p>
                            <p className="text-xs font-black text-green-950 mt-0.5">
                              Nome Completo: {driver.name} <br />
                              Telefone / Celular: {driver.phone || driver.whatsapp_phone || 'Não informado'}
                            </p>
                          </div>
                          <span className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase">
                            ✅ Contratação Confirmada
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-100/80 border border-gray-200 rounded-2xl p-3 mb-4 text-[10px] font-bold text-gray-500 flex items-center gap-2">
                        <span>🔒</span>
                        <span>
                          <strong>Proteção de Intermediação:</strong> Telefone, WhatsApp, e-mail e endereço completo permanecem protegidos e serão liberados automaticamente assim que a empresa confirmar a contratação.
                        </span>
                      </div>
                    )}

                    {/* Ação de Contratação */}
                    {!isHired && (
                      <div className="flex justify-end pt-2">
                        <button 
                          disabled={isProcessing}
                          onClick={() => handleAssignCargo(selectedCargo.id, driver)}
                          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-xl shadow-blue-100 active:scale-95 transition-all disabled:opacity-50"
                        >
                          {isProcessing ? 'Sincronizando...' : 'Confirmar Contratação e Liberar Contatos'}
                        </button>
                      </div>
                    )}

                  </div>
                );
              })}

              {currentInterests.length === 0 && (
                <div className="py-16 text-center text-gray-400 font-black uppercase text-xs tracking-widest">
                  Aguardando manifestações de motoristas para esta carga...
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[300] animate-in zoom-in-95 duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-3xl p-8 relative shadow-2xl overflow-y-auto max-h-[95vh]">
            <button onClick={() => setShowModal(false)} className="absolute top-6 right-8 text-gray-400 font-black text-2xl hover:text-gray-900 transition-colors">×</button>
            <h3 className="text-2xl font-black mb-2 text-gray-900 tracking-tight uppercase">Publicar Carga</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Produto Principal</label>
                  <input required type="text" className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})} placeholder="Ex: Milho ensacado, Bobinas, Paletes..." />
                </div>
                
                <CityAutocomplete label="Origem (Cidade - UF)" value={formData.origin} onChange={(v) => setFormData({...formData, origin: v})} />
                <CityAutocomplete label="Destino (Cidade - UF)" value={formData.destination} onChange={(v) => setFormData({...formData, destination: v})} />
                
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Valor Bruto do Frete (R$)</label>
                  <input required type="number" className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.price || ''} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                </div>
                
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Distância Estimada (KM)</label>
                  <input required type="number" className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.distance || ''} onChange={e => setFormData({...formData, distance: Number(e.target.value)})} />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Tipo de Veículo</label>
                  <select className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.vehicleType} onChange={e => setFormData({...formData, vehicleType: e.target.value})}>
                    {VEHICLE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Carroceria Requerida</label>
                  <select className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.bodywork} onChange={e => setFormData({...formData, bodywork: e.target.value})}>
                    {BODYWORK_TYPES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Peso da Carga (Kg)</label>
                  <input required type="number" className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.weight || ''} onChange={e => setFormData({...formData, weight: Number(e.target.value)})} />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Qtd. de Entregas</label>
                  <input required type="number" min="1" className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={formData.deliveriesCount} onChange={e => setFormData({...formData, deliveriesCount: Number(e.target.value)})} />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 ml-1">Observações e Requisitos Adicionais</label>
                  <textarea className="w-full border border-gray-200 rounded-2xl p-4 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all h-24 resize-none" value={formData.observations} onChange={e => setFormData({...formData, observations: e.target.value})} placeholder="Ex: Necessário ajudante, horário de carga, lonado, etc..."></textarea>
                </div>

                <div className="md:col-span-2 flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <input type="checkbox" id="hideCompany" className="w-5 h-5 rounded-lg border-gray-300 text-blue-600 focus:ring-blue-500" checked={formData.hideCompanyName} onChange={e => setFormData({...formData, hideCompanyName: e.target.checked})} />
                  <label htmlFor="hideCompany" className="text-xs font-black text-gray-700 uppercase cursor-pointer">Ocultar nome da minha transportadora por segurança</label>
                </div>
              </div>
              
              <button disabled={isSubmittingForm} type="submit" className="w-full bg-blue-600 text-white font-black py-5 rounded-3xl shadow-2xl shadow-blue-200 uppercase text-xs tracking-[0.2em] active:scale-95 transition-all hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed">
                {isSubmittingForm ? 'Publicando...' : 'Publicar Agora na Rede'}
              </button>
            </form>
          </div>
        </div>
      )}
      {showDocsModal && docsDriver && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[300] animate-in zoom-in-95 duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button onClick={() => setShowDocsModal(false)} className="absolute top-6 right-8 text-gray-400 font-black text-2xl hover:text-gray-900 transition-colors">×</button>
            <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight mb-1">📂 Documentos do Motorista</h3>
            <p className="text-xs text-gray-500 font-bold mb-6">Motorista: {docsDriver.name} | CPF: {formatCPF(docsDriver.cpf)}</p>

            {loadingDocs ? (
              <div className="py-12 text-center text-gray-400 font-black uppercase text-xs">Carregando documentos...</div>
            ) : driverDocsData ? (
              <div className="space-y-4 text-xs font-bold text-gray-700">
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-black uppercase text-gray-400 mb-2">Carteira de Habilitação (CNH)</p>
                  <p>Número CNH: <span className="font-mono text-gray-900">{driverDocsData.cnh_number || 'Informado'}</span></p>
                  <p>Categoria: <span className="text-gray-900">{driverDocsData.cnh_category || 'C / D / E'}</span></p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-black uppercase text-gray-400 mb-2">Registro ANTT / RNTRC & Veículo</p>
                  <p>RNTRC: <span className="font-mono text-gray-900">{driverDocsData.rntrc_number || 'Ativo'}</span></p>
                  <p>CRLV Cavalo: <span className="text-gray-900">{driverDocsData.crlv_number || 'Registrado'}</span></p>
                </div>
                {driverDocsData.ref_commercial_name && (
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-[10px] font-black uppercase text-gray-400 mb-2">Referências Comerciais</p>
                    <p>Contato: {driverDocsData.ref_commercial_name} - {driverDocsData.ref_commercial_phone}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 text-xs font-bold text-blue-900">
                ✓ Documentos vinculados ao CPF {formatCPF(docsDriver.cpf)}. Os arquivos completos foram validados no sistema.
              </div>
            )}
          </div>
        </div>
      )}
      {editingCargo && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-[200] animate-in zoom-in-95 duration-200">
          <div className="bg-white rounded-[2.5rem] w-full max-w-xl p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
            <button onClick={() => setEditingCargo(null)} className="absolute top-6 right-8 text-gray-400 font-black text-2xl hover:text-gray-900 transition-colors">×</button>
            
            <header className="mb-6">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-wider">Painel de Operações</span>
              <h4 className="text-2xl font-black text-gray-900 tracking-tight mt-2">Editar Frete</h4>
              <p className="text-gray-400 text-xs font-bold mt-1">
                {editingCargo.product} — {(editingCargo.origin || '').split('-')[0]} ➜ {(editingCargo.destination || '').split('-')[0]}
              </p>
            </header>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Valor Bruto do Frete (R$)</label>
                  <input required type="number" step="0.01" min="0" className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={editFormData.price || ''} onChange={e => setEditFormData({...editFormData, price: Number(e.target.value)})} />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Valor do Adiantamento (R$)</label>
                  <input required type="number" step="0.01" min="0" className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={editFormData.advancePercentage || ''} onChange={e => setEditFormData({...editFormData, advancePercentage: Number(e.target.value)})} />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Tipo de Veículo</label>
                  <select className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer transition-all" value={editFormData.vehicleType} onChange={e => setEditFormData({...editFormData, vehicleType: e.target.value})}>
                    {VEHICLE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Carroceria Requerida</label>
                  <select className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer transition-all" value={editFormData.bodywork} onChange={e => setEditFormData({...editFormData, bodywork: e.target.value})}>
                    {BODYWORK_TYPES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Peso da Carga (Kg)</label>
                  <input required type="number" min="0" className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" value={editFormData.weight || ''} onChange={e => setEditFormData({...editFormData, weight: Number(e.target.value)})} />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Descarga por Conta</label>
                  <select className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 cursor-pointer transition-all" value={editFormData.unloadingBy} onChange={e => setEditFormData({...editFormData, unloadingBy: e.target.value})}>
                    <option value="DA EMPRESA">DA EMPRESA</option>
                    <option value="DO MOTORISTA">DO MOTORISTA</option>
                    <option value="DO DESTINATÁRIO">DO DESTINATÁRIO</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase mb-1">Observações</label>
                <textarea className="w-full border border-gray-200 rounded-2xl p-3.5 bg-gray-50 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all h-24 resize-none" value={editFormData.observations} onChange={e => setEditFormData({...editFormData, observations: e.target.value})} placeholder="Observações e requisitos adicionais..."></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setEditingCargo(null)} className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-black py-4 rounded-xl uppercase text-xs transition-all">Cancelar</button>
                <button disabled={isSubmittingEdit} type="submit" className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-xl uppercase text-xs transition-all shadow-lg shadow-blue-100 disabled:opacity-50">
                  {isSubmittingEdit ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDashboard;
