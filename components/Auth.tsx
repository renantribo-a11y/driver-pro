
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { StorageService } from '../services/storage';
import { User, Mail, Phone, Lock, ChevronRight, Camera, RefreshCw, Upload } from 'lucide-react';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

// Helpers para CPF
const formatCPF = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})/, '$1-$2')
    .replace(/(-\d{2})\d+?$/, '$1');
};

const validateCPF = (cpf: string) => {
  cpf = cpf.replace(/[^\d]+/g, '');
  if (cpf == '') return false;
  if (cpf.length !== 11 ||
    cpf === "00000000000" ||
    cpf === "11111111111" ||
    cpf === "22222222222" ||
    cpf === "33333333333" ||
    cpf === "44444444444" ||
    cpf === "55555555555" ||
    cpf === "66666666666" ||
    cpf === "77777777777" ||
    cpf === "88888888888" ||
    cpf === "99999999999")
    return false;

  let add = 0;
  for (let i = 0; i < 9; i++)
    add += parseInt(cpf.charAt(i)) * (10 - i);
  let rev = 11 - (add % 11);
  if (rev === 10 || rev === 11)
    rev = 0;
  if (rev !== parseInt(cpf.charAt(9)))
    return false;

  add = 0;
  for (let i = 0; i < 10; i++)
    add += parseInt(cpf.charAt(i)) * (11 - i);
  rev = 11 - (add % 11);
  if (rev === 10 || rev === 11)
    rev = 0;
  if (rev !== parseInt(cpf.charAt(10)))
    return false;

  return true;
};

const AuthInput = ({ label, icon: Icon, type = "text", value, onChange, placeholder, maxLength }: any) => (
  <div className="space-y-1">
    <label className="text-xs font-semibold text-gray-400 ml-1">{label}</label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
        <Icon size={18} />
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full bg-app-dark border border-gray-700 rounded-xl py-3.5 pl-10 pr-4 text-white placeholder-gray-600 focus:border-app-yellow focus:ring-1 focus:ring-app-yellow outline-none transition-all"
      />
    </div>
  </div>
);

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Login State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [cpf, setCpf] = useState('');
  const [password, setPassword] = useState('');
  
  const [avatar, setAvatar] = useState('https://api.dicebear.com/7.x/avataaars/svg?seed=DriverPro');

  const handleCpfChange = (val: string) => {
    setCpf(formatCPF(val));
  };

  const handleGenerateAvatar = (e: React.MouseEvent) => {
    e.preventDefault();
    const randomSeed = Math.random().toString(36).substring(7);
    setAvatar(`https://api.dicebear.com/7.x/avataaars/svg?seed=${randomSeed}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const savedUser = await StorageService.getUser();
      
      if (savedUser) {
          if (loginIdentifier && loginPassword) {
              onLogin(savedUser);
          } else {
              alert("Preencha os campos.");
          }
      } else {
          alert("Nenhum usuário encontrado neste dispositivo. Por favor, cadastre-se.");
          setIsRegistering(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !cpf) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    if (!validateCPF(cpf)) {
      alert("CPF inválido.");
      return;
    }

    setIsLoading(true);
    try {
      const newUser: UserProfile = {
          name,
          email,
          phone,
          username,
          cpf,
          avatar
      };
      
      await StorageService.saveUser(newUser);
      onLogin(newUser);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app-black flex flex-col items-center justify-center p-6 text-white">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-app-yellow text-black mb-4 shadow-[0_0_20px_rgba(255,215,0,0.3)]">
             <User size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">DriverPro</h1>
          <p className="text-gray-400 mt-2">Gestão financeira para motoristas.</p>
        </div>

        <div className="bg-app-card p-6 rounded-2xl border border-gray-800 shadow-2xl">
           <h2 className="text-xl font-bold mb-6 text-white border-l-4 border-app-yellow pl-3">
             {isRegistering ? 'Criar Conta' : 'Acessar Conta'}
           </h2>

           {!isRegistering ? (
             <form onSubmit={handleLogin} className="space-y-5">
               <AuthInput 
                 label="Login" 
                 icon={User} 
                 placeholder="E-mail, telefone ou usuário" 
                 value={loginIdentifier} 
                 onChange={setLoginIdentifier} 
               />
               <AuthInput 
                 label="Senha" 
                 icon={Lock} 
                 type="password" 
                 placeholder="Sua senha" 
                 value={loginPassword} 
                 onChange={setLoginPassword} 
               />
               
               <button 
                 type="submit"
                 disabled={isLoading}
                 className="w-full bg-app-yellow text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-yellow-500 transition-transform active:scale-95 mt-4 disabled:opacity-50"
               >
                 {isLoading ? 'Entrando...' : (
                   <>Entrar <ChevronRight size={20} /></>
                 )}
               </button>
             </form>
           ) : (
             <form onSubmit={handleRegister} className="space-y-4">
               {/* Avatar UI */}
               <div className="flex flex-col items-center mb-4">
                 <label className="text-xs text-gray-400 mb-2 font-semibold">Foto de Perfil</label>
                 <div className="relative w-24 h-24 mb-3">
                    <img src={avatar} alt="Profile" className="w-full h-full rounded-full object-cover border-2 border-app-yellow" />
                    <label className="absolute bottom-0 right-0 bg-app-card border border-gray-600 p-1.5 rounded-full cursor-pointer hover:bg-gray-700 transition-colors">
                      <Camera size={14} className="text-white" />
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </label>
                 </div>
                 <div className="flex gap-2">
                   <button 
                     onClick={handleGenerateAvatar}
                     className="text-xs flex items-center gap-1 bg-gray-800 px-3 py-1.5 rounded-full hover:bg-gray-700 transition-colors"
                   >
                     <RefreshCw size={12} className="text-app-yellow" />
                     Gerar com IA
                   </button>
                   <label className="text-xs flex items-center gap-1 bg-gray-800 px-3 py-1.5 rounded-full hover:bg-gray-700 transition-colors cursor-pointer">
                      <Upload size={12} className="text-app-yellow" />
                      Upload
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                   </label>
                 </div>
               </div>

               <AuthInput label="Nome Completo" icon={User} value={name} onChange={setName} placeholder="Ex: João da Silva" />
               <div className="grid grid-cols-2 gap-3">
                 <AuthInput label="Usuário (Opcional)" icon={User} value={username} onChange={setUsername} placeholder="@joao" />
                 <AuthInput label="CPF" icon={User} value={cpf} onChange={handleCpfChange} placeholder="000.000.000-00" maxLength={14} />
               </div>
               <AuthInput label="E-mail" icon={Mail} type="email" value={email} onChange={setEmail} placeholder="joao@email.com" />
               <AuthInput label="WhatsApp" icon={Phone} type="tel" value={phone} onChange={setPhone} placeholder="(11) 99999-9999" />
               <AuthInput label="Senha" icon={Lock} type="password" value={password} onChange={setPassword} placeholder="Crie uma senha forte" />

               <button 
                 type="submit"
                 disabled={isLoading}
                 className="w-full bg-app-yellow text-black font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-yellow-500 transition-transform active:scale-95 mt-6 disabled:opacity-50"
               >
                 {isLoading ? 'Cadastrando...' : 'Cadastrar e Entrar'}
               </button>
             </form>
           )}

           <div className="mt-6 pt-6 border-t border-gray-800 text-center">
             <button 
               onClick={() => setIsRegistering(!isRegistering)}
               className="text-sm text-gray-400 hover:text-app-yellow transition-colors font-medium"
             >
               {isRegistering ? 'Já tem conta? Faça login' : 'Primeira vez? Crie sua conta'}
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};
