import React from 'react';
import PageEditor from '@/components/admin/PageEditorClient';

export default function PageEditPage({ params }: { params: { id: string } }) {
  // Server wrapper: pass plain `id` prop to the client component so it doesn't need to
  // access `params` (which is a Promise in client components under App Router).
  return <PageEditor id={params.id} />;
}
