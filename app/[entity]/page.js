'use client';

import { useState } from 'react';
import { notFound, useParams } from 'next/navigation';
import ProductionAnalytics from '@/components/ProductionAnalytics';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import DataTable from '@/components/DataTable';
import { getEntity } from '@/lib/entityConfig';

export default function EntityListPage() {
  const { entity: slug } = useParams();
  const entity = getEntity(slug);
  const [refreshKey, setRefreshKey] = useState(0);

  if (!entity) {
    notFound();
  }

  return (
    <ProtectedRoute requiredRoles={entity.viewRoles}>
      <div className="min-h-screen bg-slate-50">
        <Navbar title={entity.label} showBack />
        <main className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
          {slug === 'daily-production' && <ProductionAnalytics refreshKey={refreshKey} />}
          <DataTable entity={entity} onDeleted={() => setRefreshKey((k) => k + 1)} />
        </main>
      </div>
    </ProtectedRoute>
  );
}
