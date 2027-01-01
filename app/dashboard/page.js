'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Tile from '@/components/Tile';
import { entityList, roleAllows } from '@/lib/entityConfig';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar title="LSP Embroidery & Screen Printing" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-7">
          <h2 className="text-xl font-bold text-navy-800">Welcome Back{user?.username ? `, ${user.username}` : ''}</h2>
          <p className="mt-1 text-sm text-slate-500">Pick a module to get started.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
          {entityList.map((entity) => (
            <Tile key={entity.slug} entity={entity} enabled={roleAllows(entity.viewRoles, user?.roles)} />
          ))}
        </div>
      </main>
    </div>
  );
}
