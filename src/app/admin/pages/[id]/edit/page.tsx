import React from 'react';
import PageEditorWrapper from '@/components/admin/PageEditorWrapper';

export default async function PageEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PageEditorWrapper id={id} />;
}
