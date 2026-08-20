
import React, { useState, useEffect, useRef } from 'react';
import { Cargo, UserRole } from '../types';
import CargoCard from './CargoCard';
import DriverHistory from './DriverHistory';
import { db } from '../services/supabase';

interface DriverDashboardProps {
  cargos: Cargo[];
  driverCpf: string;
}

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

const DriverDashboard: React.FC<DriverDashboardProps> = ({ cargos, driverCpf }) => {
  const [activeSubTab, setActiveSubTab] = useState<'search' | 'history'>('search');
  const [filter, setFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('Todos os veículos');
  const [notification, setNotification] = useState<Cargo | null>(null);
  const [userInterests, setUserInterests] = useState<any[]>([]);

  const loadUserInterests = async () => {
    if (!driverCpf) return;
    try {
      const data = await db.getDriverInterests(driverCpf);
      setUserInterests(data || []);
    } catch (e) {
      console.warn("Erro ao buscar interesses do motorista:", e);
    }
  };

  useEffect(() => {
    loadUserInterests();
  }, [driverCpf]);
  
  const prevCargosLength = useRef(cargos.length);
  const audioContext = useRef<AudioContext | null>(null);

  const playNotificationSound = () => {
    try {
      if (!audioContext.current) {
        audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContext.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}
  };

  useEffect(() => {
    if (cargos.length > prevCargosLength.current) {
      const newCargo = cargos[0];
      const matchesText = !filter || 
                          newCargo.origin.toLowerCase().includes(filter.toLowerCase()) ||
                          newCargo.destination.toLowerCase().includes(filter.toLowerCase()) ||
                          newCargo.product.toLowerCase().includes(filter.toLowerCase());
      const matchesVehicle = vehicleFilter === 'Todos os veículos' || newCargo.vehicleType === vehicleFilter;

      if (matchesText && matchesVehicle) {
        setNotification(newCargo);
        playNotificationSound();
        const timer = setTimeout(() => setNotification(null), 8000);
        return () => clearTimeout(timer);
      }
    }
    prevCargosLength.current = cargos.length;
  }, [cargos, filter, vehicleFilter]);

  const filteredCargos = cargos.filter(c => {
    if (c.isPaid || (c as any).is_paid || c.selected_driver_name) return false;
    const matchesText = c.origin.toLowerCase().includes(filter.toLowerCase()) ||
                        c.destination.toLowerCase().includes(filter.toLowerCase()) ||
                        c.product.toLowerCase().includes(filter.toLowerCase());
    const matchesVehicle = vehicleFilter === 'Todos os veículos' || c.vehicleType === vehicleFilter;
    return matchesText && matchesVehicle;
  });

  return (
    <div className="space-y-6 relative">
      <div className="flex gap-2 mb-2 no-print">
        <button 
          onClick={() => setActiveSubTab('search')}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeSubTab === 'search' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'bg-white text-gray-400 border border-gray-100'}`}
        >
          🔍 Buscar Fretes
        </button>
        <button 
          onClick={() => setActiveSubTab('history')}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5 ${activeSubTab === 'history' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'bg-white text-gray-400 border border-gray-100'}`}
        >
          <span>📋 Meus Interesses / Histórico</span>
          {userInterests.length > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-[9px] ${activeSubTab === 'history' ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700 font-extrabold'}`}>
              {userInterests.length}
            </span>
          )}
        </button>
      </div>

      {activeSubTab === 'search' ? (
        <>
          {notification && (
            <div className="fixed top-20 right-4 z-[200] animate-in slide-in-from-right-10 duration-500 max-w-sm w-full">
              <div className="bg-gray-900 border-l-4 border-green-500 rounded-2xl p-4 shadow-2xl flex items-start gap-4 ring-1 ring-white/10">
                <div className="bg-green-600/20 p-2 rounded-lg shrink-0">
                  <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Nova Carga!</span>
                    <button onClick={() => setNotification(null)} className="text-gray-500 hover:text-white">×</button>
                  </div>
                  <p className="text-sm font-black text-white truncate mt-1">{notification.product}</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl font-bold">Filtrar Cargas Disponíveis</h2>
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></div>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="relative flex-1 min-w-[300px]">
                <input 
                  type="text"
                  placeholder="Origem, destino ou produto..."
                  className="w-full border border-gray-300 rounded-lg pl-4 pr-10 py-2.5 bg-white font-medium outline-none focus:ring-2 focus:ring-green-500"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                />
              </div>
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 bg-white font-bold outline-none focus:ring-2 focus:ring-green-500"
                value={vehicleFilter}
                onChange={(e) => setVehicleFilter(e.target.value)}
              >
                <option>Todos os veículos</option>
                {VEHICLE_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCargos.map(cargo => {
              const myInterest = userInterests.find(i => String(i.cargo_id) === String(cargo.id));
              return (
                <CargoCard 
                  key={cargo.id} 
                  cargo={cargo} 
                  userRole={UserRole.DRIVER}
                  myInterest={myInterest}
                  onInterestSent={loadUserInterests}
                  driverCpf={driverCpf}
                />
              );
            })}
          </div>
        </>
      ) : (
        <DriverHistory driverCpf={driverCpf} userInterests={userInterests} onRefresh={loadUserInterests} />
      )}
    </div>
  );
};

export default DriverDashboard;
