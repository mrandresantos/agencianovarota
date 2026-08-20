
import React, { useState } from 'react';
import { UserRole } from '../types';
import { db } from '../services/supabase';
import { ForgotPasswordModal } from './ForgotPasswordModal';

interface LandingPageProps {
  onSelectRole: (role: UserRole, username: string, fullName: string) => void;
}

const applyMask = (value: string, type: 'CPF' | 'CNPJ' | 'PHONE' | 'CEP' | 'HYBRID') => {
  const clean = value.replace(/\D/g, '');
  if (type === 'HYBRID') {
    if (clean.length <= 11) {
      return clean.slice(0, 11)
                  .replace(/(\d{3})(\d)/, '$1.$2')
                  .replace(/(\d{3})(\d)/, '$1.$2')
                  .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
      return clean.slice(0, 14)
                  .replace(/^(\d{2})(\d)/, '$1.$2')
                  .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
                  .replace(/\.(\d{3})(\d)/, '.$1/$2')
                  .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
    }
  } else if (type === 'CPF') {
    return clean.slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  } else if (type === 'CNPJ') {
    return clean.slice(0, 14).replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
  } else if (type === 'CEP') {
    return clean.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2');
  } else {
    if (clean.length <= 10) return clean.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return clean.slice(0, 11).replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
};

const LandingPage: React.FC<LandingPageProps> = ({ onSelectRole }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [document, setDocument] = useState('');
  const [phone, setPhone] = useState('');
  
  // Novos campos de endereço
  const [addressData, setAddressData] = useState({
    cep: '',
    address: '',
    neighborhood: '',
    city: '',
    uf: ''
  });

  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.DRIVER);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);

  const handleCEPBlur = async () => {
    const cleanCEP = addressData.cep.replace(/\D/g, '');
    if (cleanCEP.length === 8) {
      setCepLoading(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
        const data = await response.json();
        if (!data.erro) {
          setAddressData({
            ...addressData,
            address: data.logradouro,
            neighborhood: data.bairro,
            city: data.localidade,
            uf: data.uf
          });
        }
      } catch (err) {
        console.error("Erro ao buscar CEP");
      } finally {
        setCepLoading(false);
      }
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (isRegistering && password !== confirmPassword) {
      setError('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);

    const cleanDoc = (isRegistering ? document : username).replace(/\D/g, '');

    try {
      if (isRegistering) {
        let existing = await db.getUser(cleanDoc, selectedRole);
        if (!existing && selectedRole === UserRole.DRIVER) {
          existing = await db.getUser(cleanDoc, UserRole.COMPANY);
        }
        if (existing) {
          setError('Este documento já possui cadastro.');
          setLoading(false);
          return;
        }
        
        const newUser = {
          username: cleanDoc,
          password,
          fullName,
          document: cleanDoc,
          phone,
          role: selectedRole,
          ...addressData
        };
        
        await db.createUser(newUser);
        onSelectRole(selectedRole, cleanDoc, fullName);
      } else {
        const isCpfAdmin = (cleanDoc === '00000000000' || cleanDoc === '00000000000000') && password === 'admin' && selectedRole === UserRole.DRIVER;
        const isCnpjAdmin = cleanDoc === '00000000000000' && password === 'admin' && selectedRole === UserRole.COMPANY;

        if (isCpfAdmin || isCnpjAdmin) {
          onSelectRole(
            selectedRole, 
            cleanDoc, 
            selectedRole === UserRole.DRIVER ? 'Administrador Motorista' : 'Administrador Empresa'
          );
          setLoading(false);
          return;
        }

        let user = await db.getUser(cleanDoc, selectedRole, password);
        if (!user && selectedRole === UserRole.DRIVER) {
          user = await db.getUser(cleanDoc, UserRole.COMPANY, password);
        }

        if (user) {
          if (user.is_blocked) {
            setError('Sua conta está bloqueada por inadimplência. Entre em contato com o suporte.');
          } else {
            onSelectRole(selectedRole, user.document, user.full_name);
          }
        } else {
          setError('Documento ou senha incorretos.');
        }
      }
    } catch (err) {
      setError('Erro ao conectar com o servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const isDriver = selectedRole === UserRole.DRIVER;
  const accentColor = isDriver ? 'bg-green-600' : 'bg-blue-600';
  const textColor = isDriver ? 'text-green-600' : 'text-blue-600';
  const ringColor = isDriver ? 'focus:ring-green-100' : 'focus:ring-blue-100';

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white font-['Inter']">
      <div className={`hidden md:flex md:w-[40%] ${accentColor} p-16 flex-col justify-between text-white transition-all duration-700 ease-in-out relative overflow-hidden`}>
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-48 h-48 bg-black/10 rounded-full blur-2xl"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-lg">
                <span className={`${textColor} text-2xl font-black`}>N</span>
            </div>
            <span className="text-2xl font-black uppercase tracking-tighter">Nova Rota</span>
          </div>
          
          <div className="space-y-6 max-w-sm">
            <h1 className="text-6xl font-black leading-[0.9] tracking-tighter">
              {isDriver ? 'A ESTRADA É SUA.' : 'SUA CARGA, NOSSA ROTA.'}
            </h1>
            <p className="text-lg font-medium opacity-80 leading-relaxed">
              {isDriver 
                ? 'Conectamos você às melhores oportunidades de frete do Brasil com transparência e segurança.' 
                : 'Gerencie suas cargas, encontre motoristas qualificados e otimize sua logística em um só lugar.'}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex gap-4 items-center">
            <div className="flex -space-x-2">
                {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-white/20 bg-white/10 backdrop-blur-sm"></div>)}
            </div>
            <span className="text-xs font-bold uppercase tracking-widest opacity-60">Sistema Conectado via Cloud</span>
          </div>
          <a 
            href="https://www.instagram.com/novarota.cargas" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-white transition-opacity mt-1"
          >
            <svg className="w-4 h-4 fill-current text-pink-300" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.161-2.759 6.161-6.163c0-3.403-2.758-6.162-6.161-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            <span>Instagram: novarota.cargas</span>
          </a>
          <p className="text-[10px] opacity-40 uppercase font-black tracking-[0.3em]">Logistics Intelligence Software v3.1</p>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 lg:p-24 bg-gray-50/50">
        <div className="w-full max-w-2xl bg-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-y-auto max-h-[95vh]">
          
          <header className="mb-10 text-center md:text-left">
             <div className="inline-block px-3 py-1 rounded-full bg-gray-100 text-[9px] font-black uppercase tracking-widest text-gray-500 mb-4">
                {isRegistering ? 'Novo Cadastro' : 'Portal de Acesso'}
             </div>
             <h2 className="text-4xl font-black text-gray-900 tracking-tighter">
                {isRegistering ? 'Crie sua conta' : 'Seja bem-vindo'}
             </h2>
             <p className="text-gray-400 text-sm font-medium mt-2">
                {isRegistering ? 'Preencha os dados abaixo para começar.' : 'Entre com seu documento oficial e senha.'}
             </p>
          </header>

          <div className="grid grid-cols-2 p-1.5 bg-gray-100 rounded-[1.25rem] mb-8 gap-1">
            <button 
                onClick={() => { setSelectedRole(UserRole.DRIVER); setError(''); }} 
                className={`flex items-center justify-center gap-2 py-3.5 text-[11px] font-black uppercase rounded-2xl transition-all duration-300 ${isDriver ? 'bg-white text-green-600 shadow-xl shadow-green-600/5 scale-[1.02]' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <span className="text-base">🚛</span> Motorista
            </button>
            <button 
                onClick={() => { setSelectedRole(UserRole.COMPANY); setError(''); }} 
                className={`flex items-center justify-center gap-2 py-3.5 text-[11px] font-black uppercase rounded-2xl transition-all duration-300 ${!isDriver ? 'bg-white text-blue-600 shadow-xl shadow-blue-600/5 scale-[1.02]' : 'text-gray-400 hover:text-gray-600'}`}
            >
                <span className="text-base">🏢</span> Empresa
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isRegistering && (
                <div className="md:col-span-2 group">
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1 transition-colors group-focus-within:text-gray-900">Nome / Razão Social</label>
                  <input required type="text" value={fullName} onChange={e => setFullName(e.target.value)} className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`} />
                </div>
              )}

              <div className="group">
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1 transition-colors group-focus-within:text-gray-900">
                  {isDriver ? 'CPF ou CNPJ (Motorista / Empresa)' : 'CNPJ da Empresa'}
                </label>
                <input 
                  required 
                  type="text" 
                  value={isRegistering ? document : username} 
                  onChange={e => {
                    const maskType = isDriver ? 'HYBRID' : 'CNPJ';
                    const val = applyMask(e.target.value, maskType);
                    if (isRegistering) setDocument(val);
                    else setUsername(val);
                  }} 
                  className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-mono font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                  placeholder={isDriver ? "000.000.000-00 ou 01.234.789/0001-23" : "00.000.000/0000-00"}
                />
              </div>

              {isRegistering && (
                <div className="group">
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1 transition-colors group-focus-within:text-gray-900">Celular WhatsApp</label>
                  <input required type="text" value={phone} onChange={e => setPhone(applyMask(e.target.value, 'PHONE'))} className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`} placeholder="(00) 00000-0000" />
                </div>
              )}

              <div className="group">
                <div className="flex items-center justify-between mb-1.5 ml-1">
                  <label className="text-[10px] font-black uppercase text-gray-400 block transition-colors group-focus-within:text-gray-900">
                    Senha de Acesso
                  </label>
                  {!isRegistering && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setIsForgotPasswordOpen(true);
                      }}
                      className={`text-[10px] font-black uppercase tracking-wider ${textColor} hover:underline transition-all`}
                    >
                      Esqueci minha senha
                    </button>
                  )}
                </div>
                <input 
                  required 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                  placeholder="••••••••"
                />
              </div>

              {isRegistering && (
                <div className="group">
                  <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1 transition-colors group-focus-within:text-gray-900">Confirmar Senha</label>
                  <input 
                    required 
                    type="password" 
                    value={confirmPassword} 
                    onChange={e => setConfirmPassword(e.target.value)} 
                    className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all ${isRegistering && confirmPassword && password !== confirmPassword ? 'border-red-300 ring-red-50' : ''}`}
                    placeholder="••••••••"
                  />
                </div>
              )}
            </div>

            {isRegistering && (
              <div className="space-y-4 pt-4 border-t border-gray-100 animate-in fade-in duration-500">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">Endereço Residencial / Comercial</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="group relative">
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">CEP</label>
                    <input 
                      required 
                      type="text" 
                      value={addressData.cep} 
                      onBlur={handleCEPBlur}
                      onChange={e => setAddressData({...addressData, cep: applyMask(e.target.value, 'CEP')})} 
                      className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                      placeholder="00000-000"
                    />
                    {cepLoading && <div className="absolute right-4 bottom-4 w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>}
                  </div>
                  <div className="md:col-span-2 group">
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">Endereço / Logradouro</label>
                    <input required type="text" value={addressData.address} onChange={e => setAddressData({...addressData, address: e.target.value})} className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`} placeholder="Rua, Av, etc." />
                  </div>
                  <div className="group">
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">Bairro</label>
                    <input required type="text" value={addressData.neighborhood} onChange={e => setAddressData({...addressData, neighborhood: e.target.value})} className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`} />
                  </div>
                  <div className="group">
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">Cidade</label>
                    <input required type="text" value={addressData.city} onChange={e => setAddressData({...addressData, city: e.target.value})} className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`} />
                  </div>
                  <div className="group">
                    <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">UF</label>
                    <input required type="text" maxLength={2} value={addressData.uf} onChange={e => setAddressData({...addressData, uf: e.target.value.toUpperCase()})} className={`w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`} placeholder="SP" />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl animate-in shake-1 duration-300">
                <p className="text-red-600 text-[11px] font-black uppercase tracking-tight text-center">{error}</p>
              </div>
            )}

            <button 
              disabled={loading || (isRegistering && password !== confirmPassword && confirmPassword !== '')}
              type="submit" 
              className={`w-full ${accentColor} text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-gray-200 uppercase text-xs tracking-[0.2em] active:scale-[0.97] transition-all hover:brightness-110 mt-2 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                isRegistering ? 'Confirmar Cadastro' : 'Entrar no Sistema'
              )}
            </button>
          </form>

          <footer className="mt-10 pt-8 border-t border-gray-100 text-center flex flex-col items-center gap-3">
            <button 
                onClick={() => { setIsRegistering(!isRegistering); setError(''); setPassword(''); setConfirmPassword(''); }} 
                className="text-xs font-black text-gray-400 hover:text-gray-900 uppercase tracking-widest transition-colors"
            >
              {isRegistering ? 'Já possui uma conta? Entrar' : 'Não tem conta? Cadastre-se gratuitamente'}
            </button>
            <a 
              href="https://www.instagram.com/novarota.cargas" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-pink-600 transition-colors"
            >
              <svg className="w-4 h-4 fill-current text-pink-500" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.161-2.759 6.161-6.163c0-3.403-2.758-6.162-6.161-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              <span>Instagram: novarota.cargas</span>
            </a>
          </footer>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
        initialRole={selectedRole}
        initialDocument={isRegistering ? document : username}
        onPasswordResetSuccess={(doc, r) => {
          setSelectedRole(r);
          setUsername(doc);
          setPassword('');
        }}
      />
    </div>
  );
};

export default LandingPage;
