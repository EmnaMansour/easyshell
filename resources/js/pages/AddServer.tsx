import { useForm } from '@inertiajs/react';
import React, { FormEvent } from 'react';

export default function AddServer() {
  const { data, setData, post, processing, errors } = useForm<{
    ip: string;
    username: string;
    password: string;
  }>({
    ip: '',
    username: '',
    password: '',
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    post('/servers');
  };

  return (
    <form onSubmit={submit} className="space-y-4 max-w-md mx-auto">
      <input
        type="text"
        placeholder="IP"
        value={data.ip}
        onChange={e => setData('ip', e.target.value)}
        className="w-full border px-3 py-2 rounded"
      />
      <input
        type="text"
        placeholder="Nom d'utilisateur"
        value={data.username}
        onChange={e => setData('username', e.target.value)}
        className="w-full border px-3 py-2 rounded"
      />
      <input
        type="password"
        placeholder="Mot de passe"
        value={data.password}
        onChange={e => setData('password', e.target.value)}
        className="w-full border px-3 py-2 rounded"
      />
      {errors.ip && <div className="text-red-500 text-sm">{errors.ip}</div>}
      {errors.username && <div className="text-red-500 text-sm">{errors.username}</div>}
      {errors.password && <div className="text-red-500 text-sm">{errors.password}</div>}
      <button
        type="submit"
        disabled={processing}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        {processing ? 'Ajout...' : 'Ajouter le serveur'}
      </button>
    </form>
  );
}
