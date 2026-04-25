import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { api as apiClient } from '@/lib/api';
import QuinielaForm from '@/components/quiniela/QuinielaForm';
import { Quiniela } from '@/lib/types';

interface QuinielaPageProps {
  params: Promise<{ id: string; locale: string }>;
}

export default async function QuinielaDetailPage({ params }: QuinielaPageProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get('ozmar_auth_token')?.value;

  if (!token) {
    redirect(`/login?redirect=/dashboard/quinielas/${id}`);
  }

  let quiniela: Quiniela | null = null;
  try {
    const { data: response } = await apiClient.get(`/quinielas/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    quiniela = response.data;
  } catch (err: any) {
    console.error("Error fetching quiniela:", err);
    if (err.response?.status === 404) {
      notFound();
    }
  }

  if (!quiniela) {
    notFound();
  }

  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex items-center justify-between">
         <div className="flex items-center gap-4">
            <div className="px-4 py-2 bg-[#1D9E75]/10 border border-[#1D9E75]/20 rounded-xl text-[#1D9E75] font-black font-bebas text-lg uppercase tracking-tighter">
               QUINIELA #{quiniela.id}
            </div>
            <div className="h-1 w-12 bg-white/10 rounded-full" />
            <span className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">PARTICIPACIÓN ACTIVA</span>
         </div>
      </header>

      <QuinielaForm quiniela={quiniela} />
    </div>
  );
}
