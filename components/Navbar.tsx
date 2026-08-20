
import React from 'react';
import { UserRole } from '../types';

interface NavbarProps {
  userRole: UserRole | null;
  userName: string | null;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ userRole, userName, onLogout }) => {
  const isDriver = userRole === UserRole.DRIVER;
  const primaryColor = isDriver ? '#16a34a' : '#2563eb'; // Green-600 vs Blue-600
  const secondaryColor = isDriver ? '#bbf7d0' : '#bfdbfe'; // Green-200 vs Blue-200
  const textColor = isDriver ? 'text-green-600' : 'text-blue-600';

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center">
              {/* Logo Dinâmico por Papel */}
              <svg width="42" height="42" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-sm transition-colors duration-300">
                <rect width="40" height="40" rx="10" fill={primaryColor}/>
                <path d="M8 28V12L18 28V12" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M22 28V12H28C32 12 32 20 28 20H22M28 20L32 28" stroke={secondaryColor} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 33H28" stroke="white" strokeWidth="1" strokeDasharray="2 2" opacity="0.5"/>
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black text-gray-900 tracking-tighter uppercase">Nova Rota</span>
              <span className={`text-[10px] font-bold ${textColor} tracking-widest uppercase transition-colors duration-300`}>
                Agência de Cargas
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-row items-center gap-4">
              {userName && (
                <div className="text-right border-r border-gray-100 pr-4">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Bem-vindo(a)</span>
                  <span className={`text-sm font-black ${textColor}`}>
                    {userName}
                  </span>
                </div>
              )}
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Acesso</span>
                <span className={`text-sm font-bold text-gray-700`}>
                  {isDriver ? '🚛 Painel do Motorista' : '🏢 Painel da Empresa'}
                </span>
              </div>
            </div>
            <button 
              onClick={onLogout}
              className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-all active:scale-95 border border-transparent hover:border-red-100"
            >
              Sair
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
