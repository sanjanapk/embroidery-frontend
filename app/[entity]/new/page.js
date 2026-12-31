'use client';

import { notFound, useParams } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import EntityForm from '@/components/EntityForm';
import { getEntity } from '@/lib/entityConfig';

export default function NewEntityPage() {
  const { entity: slug } = useParams();
  const entity = getEntity(slug);

  if (!entity) {
    notFound();
  }

  return (
    <ProtectedRoute requiredRoles={entity.writeRoles}>
      <div className="min-h-screen bg-slate-50">
        <Navbar title={`New ${entity.label}`} showBack backHref={`/${entity.slug}`} />
        <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
          <EntityForm entity={entity} />
        </main>
      </div>
    </ProtectedRoute>
  );
}
