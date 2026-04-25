import { test, expect } from '@playwright/test';

test.describe('Flujo Crítico de Apuestas y Analytics', () => {
  
  test('debe permitir añadir picks desde el detalle de partido y sincronizarlos', async ({ page }) => {
    // 1. Login (Asumiendo que hay un usuario de test)
    await page.goto('/login');
    await page.fill('input[name="email"]', 'test@ozmar.com');
    await page.fill('input[name="password"]', 'testpassword');
    await page.click('button[type="submit"]');
    
    // 2. Dashboard -> Navegar a un partido (usando el primero de la lista)
    await page.waitForURL('**/dashboard');
    await page.click('a[href*="/dashboard/matches/"] >> nth=0');
    
    // 3. Verificar carga de componentes Élite en Match Detail
    await expect(page.locator('h1:has-text("VS")').or(page.locator('.text-6xl'))).toBeVisible();
    await expect(page.locator('text=AI Strategic Narrative')).toBeVisible();
    await expect(page.locator('text=Distribución de Probabilidades')).toBeVisible();
    
    // 4. Añadir Pick a "Mi Quiniela"
    const addPickBtn = page.locator('button:has-text("+") >> nth=0');
    await addPickBtn.click();
    
    // Verificar Toast de éxito
    await expect(page.locator('text=añadido a Mi Quiniela')).toBeVisible();
    
    // 5. Ir al Tracker y Sincronizar
    await page.click('a[href="/dashboard/quiniela-tracker"]');
    await expect(page.locator('text=Picks Pendientes de Sincronización')).toBeVisible();
    
    const syncBtn = page.locator('button:has-text("SINCRONIZAR AHORA")');
    await syncBtn.click();
    
    // Verificar que desaparece de pendientes y aparece en el historial
    await expect(page.locator('text=Picks Pendientes de Sincronización')).not.toBeVisible();
    await expect(page.locator('text=BOLETO #')).toBeVisible();
  });

  test('debe mostrar error boundary si un componente de analytics falla', async ({ page }) => {
    // Abortar llamadas a analytics para simular fallo
    await page.route('**/api/v1/analytics/**', route => route.abort());
    
    await page.goto('/dashboard/matches/1'); // ID de prueba
    
    // Debería mostrarse el mensaje de error o el fallback
    await expect(page.locator('text=Error al cargar el partido')).toBeVisible();
  });
});
