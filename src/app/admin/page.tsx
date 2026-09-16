'use client';

import React, { useState, useEffect } from 'react';
import { authClient } from '@/lib/auth/client';
import { ShieldCheck, Users, Ban, Activity, RefreshCw } from 'lucide-react';

type UserData = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  createdAt: string;
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'users' | 'stats'>('users');
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await authClient.admin.listUsers({
        query: {
          limit: 100,
        }
      });
      if (response.data) {
        setUsers(response.data.users as unknown as UserData[]);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  const handleBanUser = async (userId: string, isBanned: boolean) => {
    try {
      if (isBanned) {
        await authClient.admin.unbanUser({ userId });
      } else {
        await authClient.admin.banUser({ userId, banReason: "Violación de términos" });
      }
      fetchUsers(); // Refresh
    } catch (error) {
      console.error("Error toggling ban:", error);
      alert("Error al intentar cambiar el estado del usuario.");
    }
  };

  const handleImpersonate = async (userId: string) => {
    try {
      await authClient.admin.impersonateUser({ userId });
      window.location.href = "/";
    } catch (error) {
      console.error("Error impersonating:", error);
      alert("Error al impersonar.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-[#007aff]/10 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-[#007aff]" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold text-[#1c1c1e] tracking-tight">
            Panel de Administración
          </h1>
          <p className="text-zinc-500">Gestión de usuarios y estadísticas de la plataforma.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-8 bg-black/[0.04] p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'users' ? 'bg-white text-[#007aff] shadow-sm' : 'text-zinc-600 hover:text-[#1c1c1e]'
          }`}
        >
          <Users className="w-4 h-4" />
          Usuarios
        </button>
        <button
          onClick={() => setActiveTab('stats')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeTab === 'stats' ? 'bg-white text-[#007aff] shadow-sm' : 'text-zinc-600 hover:text-[#1c1c1e]'
          }`}
        >
          <Activity className="w-4 h-4" />
          Estadísticas
        </button>
      </div>

      {/* Content */}
      {activeTab === 'users' && (
        <div className="system-card p-6 rounded-3xl overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-[#1c1c1e]">Usuarios Registrados</h2>
            <button 
              onClick={fetchUsers}
              className="p-2 rounded-xl bg-black/[0.04] text-zinc-600 hover:text-[#007aff] hover:bg-[#007aff]/10 transition-all"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 uppercase bg-black/[0.02]">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl font-semibold">Usuario</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Rol</th>
                  <th className="px-6 py-4 font-semibold">Registro</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 rounded-tr-xl font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-black/[0.04] hover:bg-black/[0.01]">
                    <td className="px-6 py-4 font-medium text-[#1c1c1e]">{user.name}</td>
                    <td className="px-6 py-4 text-zinc-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-xs font-semibold ${
                        user.role === 'admin' ? 'bg-[#007aff]/10 text-[#007aff]' : 'bg-black/[0.06] text-zinc-600'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {user.banned ? (
                        <span className="flex items-center gap-1 text-[#ff3b30] text-xs font-semibold bg-[#ff3b30]/10 px-2 py-1 rounded-md w-fit">
                          <Ban className="w-3 h-3" /> Baneado
                        </span>
                      ) : (
                        <span className="text-[#34c759] text-xs font-semibold bg-[#34c759]/10 px-2 py-1 rounded-md">
                          Activo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleImpersonate(user.id)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-black/[0.04] text-zinc-600 hover:bg-[#007aff] hover:text-white transition-all"
                        >
                          Impersonar
                        </button>
                        <button
                          onClick={() => handleBanUser(user.id, user.banned)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                            user.banned 
                              ? 'bg-black/[0.04] text-zinc-600 hover:text-white hover:bg-[#34c759]'
                              : 'bg-[#ff3b30]/10 text-[#ff3b30] hover:bg-[#ff3b30] hover:text-white'
                          }`}
                        >
                          {user.banned ? 'Desbanear' : 'Banear'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && !loading && (
              <div className="text-center py-12 text-zinc-500">
                No se encontraron usuarios.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="system-card p-6 rounded-3xl">
          <h2 className="text-xl font-bold text-[#1c1c1e] mb-6">Estadísticas de la Plataforma</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-black/[0.02] border border-black/[0.04] p-6 rounded-2xl">
              <p className="text-sm text-zinc-500 font-medium mb-1">Usuarios Totales</p>
              <p className="text-3xl font-extrabold text-[#1c1c1e]">{users.length}</p>
            </div>
            <div className="bg-black/[0.02] border border-black/[0.04] p-6 rounded-2xl">
              <p className="text-sm text-zinc-500 font-medium mb-1">Tests Realizados</p>
              <p className="text-3xl font-extrabold text-[#1c1c1e]">--</p>
              <p className="text-xs text-zinc-400 mt-2">Disponible próximamente</p>
            </div>
            <div className="bg-black/[0.02] border border-black/[0.04] p-6 rounded-2xl">
              <p className="text-sm text-zinc-500 font-medium mb-1">Temas Completados</p>
              <p className="text-3xl font-extrabold text-[#1c1c1e]">--</p>
              <p className="text-xs text-zinc-400 mt-2">Disponible próximamente</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
