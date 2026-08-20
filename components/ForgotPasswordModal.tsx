import React, { useState } from 'react';
import { UserRole } from '../types';
import { db } from '../services/supabase';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: UserRole;
  initialDocument?: string;
  onPasswordResetSuccess?: (document: string, role: UserRole) => void;
}

const applyMask = (value: string, type: 'CPF' | 'CNPJ' | 'PHONE' | 'HYBRID') => {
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
  } else {
    if (clean.length <= 10) return clean.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    return clean.slice(0, 11).replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  }
};

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  initialRole = UserRole.DRIVER,
  initialDocument = '',
  onPasswordResetSuccess
}) => {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [document, setDocument] = useState(initialDocument);
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'verify' | 'new_password' | 'success'>('verify');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userName, setUserName] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  if (!isOpen) return null;

  const isDriver = role === UserRole.DRIVER;
  const accentBg = isDriver ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700';
  const textColor = isDriver ? 'text-green-600' : 'text-blue-600';
  const ringColor = isDriver ? 'focus:ring-green-100' : 'focus:ring-blue-100';

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanDoc = document.replace(/\D/g, '');
    const cleanPhone = phone.replace(/\D/g, '');

    if (!cleanDoc) {
      setError('Por favor, informe seu documento cadastrado.');
      return;
    }

    if (!cleanPhone || cleanPhone.length < 4) {
      setError('Por favor, informe o telefone cadastrado com DDD.');
      return;
    }

    setLoading(true);

    try {
      const res = await db.requestPasswordReset(cleanDoc, role, cleanPhone);
      
      if (!res.success) {
        // Tenta também pelo outro papel se não encontrou (caso motorista tenha cadastrado como empresa ou vice-versa)
        const altRole = isDriver ? UserRole.COMPANY : UserRole.DRIVER;
        const altRes = await db.requestPasswordReset(cleanDoc, altRole, cleanPhone);
        
        if (altRes.success) {
          setRole(altRole);
          setUserName(altRes.userName || 'Usuário');
          setMaskedPhone(altRes.maskedPhone || '');
          setStep('new_password');
        } else {
          setError(res.error || 'Dados não conferem com o cadastro. Verifique seu CPF/CNPJ e Telefone.');
        }
      } else {
        setUserName(res.userName || 'Usuário');
        setMaskedPhone(res.maskedPhone || '');
        setStep('new_password');
      }
    } catch (err: any) {
      setError('Erro ao validar dados. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 4) {
      setError('A nova senha deve ter no mínimo 4 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);

    try {
      const cleanDoc = document.replace(/\D/g, '');
      const cleanPhone = phone.replace(/\D/g, '');
      const res = await db.resetPassword(cleanDoc, role, cleanPhone, newPassword);

      if (res.success) {
        setStep('success');
        if (onPasswordResetSuccess) {
          onPasswordResetSuccess(cleanDoc, role);
        }
      } else {
        setError(res.error || 'Não foi possível redefinir a senha.');
      }
    } catch (err) {
      setError('Erro ao salvar nova senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setStep('verify');
    setError('');
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-2xl border border-gray-100 overflow-hidden relative">
        
        {/* Header */}
        <div className="p-6 md:p-8 pb-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 block mb-1">
              Segurança & Acesso
            </span>
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">
              {step === 'success' ? 'Senha Atualizada!' : 'Recuperar Acesso'}
            </h3>
          </div>
          <button
            onClick={handleModalClose}
            className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 hover:text-gray-900 hover:bg-gray-200 flex items-center justify-center transition-all"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 md:p-8 pt-6">

          {step === 'verify' && (
            <form onSubmit={handleVerify} className="space-y-4">
              <p className="text-xs text-gray-500 leading-relaxed">
                Informe o seu documento e o telefone WhatsApp cadastrado na sua conta para validar sua identidade com segurança.
              </p>

              {/* Seletor de Perfil */}
              <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-2xl gap-1">
                <button
                  type="button"
                  onClick={() => { setRole(UserRole.DRIVER); setError(''); }}
                  className={`py-2.5 text-xs font-black uppercase rounded-xl transition-all ${isDriver ? 'bg-white text-green-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  🚛 Motorista
                </button>
                <button
                  type="button"
                  onClick={() => { setRole(UserRole.COMPANY); setError(''); }}
                  className={`py-2.5 text-xs font-black uppercase rounded-xl transition-all ${!isDriver ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  🏢 Empresa
                </button>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">
                  {isDriver ? 'CPF ou CNPJ cadastrado' : 'CNPJ da Empresa'}
                </label>
                <input
                  required
                  type="text"
                  value={document}
                  onChange={e => setDocument(applyMask(e.target.value, isDriver ? 'HYBRID' : 'CNPJ'))}
                  className={`w-full px-4 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 font-mono font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                  placeholder={isDriver ? "000.000.000-00" : "00.000.000/0000-00"}
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">
                  Telefone WhatsApp com DDD
                </label>
                <input
                  required
                  type="text"
                  value={phone}
                  onChange={e => setPhone(applyMask(e.target.value, 'PHONE'))}
                  className={`w-full px-4 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                  placeholder="(00) 00000-0000"
                />
                <span className="text-[10px] text-gray-400 block mt-1 ml-1">
                  Usado para confirmação de titularidade da conta.
                </span>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 p-3.5 rounded-2xl animate-in shake-1 duration-200">
                  <p className="text-red-600 text-xs font-bold text-center">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full ${accentBg} text-white font-black py-4 rounded-2xl uppercase text-xs tracking-wider transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-50 mt-2`}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Verificar Identidade'
                )}
              </button>
            </form>
          )}

          {step === 'new_password' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-black text-emerald-900">Titular Identificado</p>
                  <p className="text-[11px] font-semibold text-emerald-700">{userName}</p>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">
                  Nova Senha
                </label>
                <input
                  required
                  type="password"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className={`w-full px-4 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                  placeholder="Digite sua nova senha"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 block mb-1.5 ml-1">
                  Confirme a Nova Senha
                </label>
                <input
                  required
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className={`w-full px-4 py-3.5 rounded-2xl border border-gray-200 bg-gray-50 font-bold text-gray-900 outline-none focus:bg-white focus:ring-4 ${ringColor} transition-all`}
                  placeholder="Repita a nova senha"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 p-3.5 rounded-2xl animate-in shake-1 duration-200">
                  <p className="text-red-600 text-xs font-bold text-center">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (newPassword !== confirmPassword && confirmPassword !== '')}
                className={`w-full ${accentBg} text-white font-black py-4 rounded-2xl uppercase text-xs tracking-wider transition-all active:scale-[0.98] flex items-center justify-center disabled:opacity-50 mt-2`}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Salvar Nova Senha'
                )}
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-2xl font-black">
                ✓
              </div>
              <div>
                <h4 className="text-xl font-black text-gray-900">Pronto, senha redefinida!</h4>
                <p className="text-xs text-gray-500 mt-1">
                  Sua senha foi atualizada com criptografia de ponta a ponta. Agora você já pode entrar na sua conta normalmente.
                </p>
              </div>

              <button
                type="button"
                onClick={handleModalClose}
                className={`w-full ${accentBg} text-white font-black py-4 rounded-2xl uppercase text-xs tracking-wider transition-all active:scale-[0.98] mt-4`}
              >
                Ir para o Login
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
