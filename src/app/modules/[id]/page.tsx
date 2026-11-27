import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SimPage } from '@/components/SimPage';
import { MODULES } from '@/core/registry';

// Static export: one page per module, generated at build time.
export const dynamicParams = false;

export function generateStaticParams(): { id: string }[] {
  return MODULES.map((module) => ({ id: module.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const entry = MODULES.find((module) => module.id === id);
  return { title: entry?.title, description: entry?.summary };
}

export default async function ModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!MODULES.some((module) => module.id === id)) notFound();
  return <SimPage moduleId={id} />;
}
