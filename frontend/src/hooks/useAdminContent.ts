/**
 * Hook para gestión de contenido admin con SWR.
 * Tu preferencia: cache estratégico, manejo de errores, type safety.
 */
import useSWR from 'swr';
import { toast } from 'sonner';

interface AdminContentResponse {
  blocks: any[];
  ads: any[];
}

export const useAdminContent = () => {
  const { data, error, mutate, isLoading } = useSWR<AdminContentResponse>(
    '/api/v1/admin/content/all',
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: true,
      dedupingInterval: 30 * 1000,
      onError: (err) => {
        if (err.status === 401) {
          window.location.href = '/login?next=/admin/cms';
        } else {
          toast.error('Error cargando contenido');
        }
      }
    }
  );
  
  const createBlock = async (payload: any) => {
    const res = await fetch('/api/v1/admin/content/blocks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Error creando bloque");
    await mutate();
    return res.json();
  };
      
  const updateBlock = async (id: number, updates: any) => {
    const res = await fetch(`/api/v1/admin/content/blocks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error("Error actualizando bloque");
    await mutate();
    return res.json();
  };

  const uploadAdImage = async (slotName: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`/api/v1/admin/content/ads/${slotName}/upload`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error("Error subiendo imagen");
    await mutate();
    return res.json();
  };

  const deleteBlock = async (id: number) => {
    const res = await fetch(`/api/v1/admin/content/blocks/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error("Error eliminando bloque");
    await mutate();
  };
  
  return {
    blocks: data?.blocks || [],
    ads: data?.ads || [],
    isLoading,
    isError: error,
    mutate,
    createBlock,
    updateBlock,
    uploadAdImage,
    deleteBlock
  };
};
