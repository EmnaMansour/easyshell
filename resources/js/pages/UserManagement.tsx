import React, { useState, useMemo } from 'react';
import { router, usePage } from '@inertiajs/react';
import { UserIcon, PlusIcon, EditIcon, TrashIcon, X, Search } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';

// Ajout de la fonction route si elle n'est pas déjà disponible globalement
declare global {
  function route(name: string, params?: any): string;
}

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

interface UserFormData {
  username: string;
  email: string;
  password: string;
  role: string;
}

interface PageProps {
  users: User[];
  roles: Record<string, string>;
  currentUser: User;
  flash?: {
    success?: string;
    error?: string;
  };
  errors?: Record<string, string[]>;
}

const ROLES = {
  SUPPORT: 'support',
  ADMIN: 'admin',
  SYSTEM_ADMIN: 'admin_systeme'
};

const UserManagement: React.FC = () => {
  const { users, roles, currentUser, flash = {}, errors = {} } = usePage<PageProps>().props;

  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [processing, setProcessing] = useState(false);

  const [formData, setFormData] = useState<UserFormData>({
    username: '',
    email: '',
    password: '',
    role: ROLES.SUPPORT,
  });

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      role: ROLES.SUPPORT,
    });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    if (isEditing) {
      const data: any = {
        username: formData.username,
        email: formData.email,
        role: formData.role,
        _method: 'PUT'
      };
      if (formData.password) data.password = formData.password;

      router.post(`/users/${isEditing}`, data, {
        onSuccess: () => {
          resetForm();
          setIsAdding(false);
          setIsEditing(null);
        },
        onError: (errors) => {
          console.error('Erreurs de validation:', errors);
        },
        onFinish: () => setProcessing(false)
      });
    } else {
      router.post('/users', formData, {
        onSuccess: () => {
          resetForm();
          setIsAdding(false);
        },
        onError: (errors) => {
          console.error('Erreurs de validation:', errors);
        },
        onFinish: () => setProcessing(false)
      });
    }
  };

  const handleEdit = (userId: string) => {
    if (currentUser.role !== ROLES.ADMIN) return; // Seul admin peut éditer
    const user = users.find(u => u.id === userId);
    if (user) {
      setFormData({
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
      });
      setIsEditing(userId);
      setIsAdding(true);
    }
  };

  const handleDelete = (userId: string) => {
    if (currentUser.role !== ROLES.ADMIN) return; // Seul admin peut supprimer
    if (userId === currentUser?.id) {
      alert('Vous ne pouvez pas supprimer votre propre compte!');
      return;
    }
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      router.post(`/users/${userId}`, {
        _method: 'DELETE'
      }, {
        onSuccess: () => {
          console.log('Utilisateur supprimé avec succès');
        },
        onError: (error) => {
          console.error('Erreur lors de la suppression:', error);
        }
      });
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case ROLES.ADMIN: return 'bg-purple-100 text-purple-800';
      case ROLES.SYSTEM_ADMIN: return 'bg-red-100 text-red-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getRoleLabel = (role: string) => {
    return roles[role] || 'Support Technique';
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      if (!u) return false;
      const username = u.username || '';
      const email = u.email || '';
      const matchSearch =
        username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchRole = roleFilter === 'all' ? true : u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, searchTerm, roleFilter]);

  return (
    <AppLayout>
      <div className="px-4 sm:px-6 lg:px-8 py-6">
        {flash?.success && (
          <div className="mb-4 p-4 bg-green-100 border border-green-200 text-green-700 rounded-lg">
            {flash.success}
          </div>
        )}
        {flash?.error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-200 text-red-700 rounded-lg">
            {flash.error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Utilisateurs</h1>
            <p className="mt-1 text-sm text-gray-600">Gérez les comptes utilisateurs et leurs permissions</p>
          </div>
          {currentUser.role === ROLES.ADMIN && (
            <button
              onClick={() => {
                resetForm();
                setIsAdding(!isAdding);
                setIsEditing(null);
              }}
              disabled={processing}
              className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isAdding ? <X className="mr-2 h-4 w-4" /> : <PlusIcon className="mr-2 h-4 w-4" />}
              {isAdding ? 'Annuler' : 'Ajouter Utilisateur'}
            </button>
          )}
        </div>

        <div className="bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-4 mb-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200"
            >
              <option value="all">Tous les rôles</option>
              <option value={ROLES.SUPPORT}>Support Technique</option>
              <option value={ROLES.ADMIN}>Administrateur</option>
              <option value={ROLES.SYSTEM_ADMIN}>Administrateur Système</option>
            </select>
          </div>
        </div>

        {isAdding && currentUser.role === ROLES.ADMIN && (
          <div className="bg-white shadow-lg rounded-xl p-6 mb-6 border">
            <h2 className="text-lg font-semibold mb-4">
              {isEditing ? 'Modifier Utilisateur' : 'Nouvel Utilisateur'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nom d'utilisateur *</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  {errors?.username && (
                    <p className="text-red-500 text-sm mt-1">{errors.username[0]}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                  {errors?.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Mot de passe {isEditing ? '(laisser vide pour ne pas changer)' : '*'}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required={!isEditing}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                {errors?.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password[0]}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Rôle *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                >
                  <option value={ROLES.SUPPORT}>Support Technique</option>
                  <option value={ROLES.ADMIN}>Administrateur</option>
                  <option value={ROLES.SYSTEM_ADMIN}>Administrateur Système</option>
                </select>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setIsEditing(null);
                    resetForm();
                  }}
                  className="px-4 py-2 border rounded-lg bg-gray-100 hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing ? (isEditing ? 'Mise à jour...' : 'Création...') : (isEditing ? 'Mettre à jour' : 'Créer')}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utilisateur</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-gray-500">
                    Aucun utilisateur trouvé
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user.id} className={user.id === currentUser?.id ? 'bg-blue-50' : ''}>
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                        {user.username?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium">{user.username}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeStyle(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 flex gap-2 justify-end">
                      {currentUser.role === ROLES.ADMIN && (
                        <>
                          <button
                            onClick={() => handleEdit(user.id)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          >
                            <EditIcon className="h-4 w-4"/>
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            disabled={user.id === currentUser?.id}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50"
                          >
                            <TrashIcon className="h-4 w-4"/>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
};

export default UserManagement;
