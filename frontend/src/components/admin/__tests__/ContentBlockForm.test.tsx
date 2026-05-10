import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ContentBlockForm } from '../ContentBlockForm';
import { getDefaultBlockValues } from '@/lib/content-block-defaults';

// Mock de sonner
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ContentBlockForm Component', () => {
  const mockOnSave = vi.fn().mockResolvedValue(undefined);

  it('renderiza campos con valores por defecto para slider', () => {
    render(<ContentBlockForm onSave={mockOnSave} />);
    
    // Usamos displayValue para inputs o buscamos por label
    expect(screen.getByLabelText(/section_slug_label/i)).toHaveValue('hero_slider');
    // Para Radix Select, verificamos el trigger del combobox
    expect(screen.getByRole('combobox')).toHaveTextContent(/type_slider/i);
  });

  it('muestra error visual para JSON inválido', async () => {
    render(<ContentBlockForm onSave={mockOnSave} />);
    
    const jsonTextarea = screen.getByLabelText(/config_json_label/i);
    fireEvent.change(jsonTextarea, { target: { value: '{ invalid }' } });
    
    expect(await screen.findByText(/invalid_json/i)).toBeInTheDocument();
  });

  it('llama onSave con config_json parseado al enviar el formulario', async () => {
    render(<ContentBlockForm onSave={mockOnSave} />);
    
    const submitButton = screen.getByRole('button', { name: /submit_create/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          section_slug: 'hero_slider',
          content_type: 'slider',
          config_json: expect.objectContaining({ items: [], autoplay: true })
        })
      );
    });
  });

  it('cambia el botón a "Actualizar" si se provee un bloque existente', () => {
    const existingBlock = {
      ...getDefaultBlockValues(),
      id: 123
    };
    
    render(<ContentBlockForm onSave={mockOnSave} block={existingBlock} />);
    
    expect(screen.getByRole('button', { name: /submit_update/i })).toBeInTheDocument();
  });
});
