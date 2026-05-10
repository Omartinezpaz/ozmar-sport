import { test, expect } from '@playwright/test';

test.describe('💳 Flujo de Pago y Suscripción', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock de sesión de usuario logueado en LocalStorage
    await page.addInitScript(() => {
      window.localStorage.setItem('token', 'mock_test_token');
      window.localStorage.setItem('auth-storage', JSON.stringify({
        state: { token: 'mock_test_token' },
        version: 0
      }));
    });

    // Mock del perfil de usuario
    await page.route('**/api/v1/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ 
          id: '1', 
          email: 'test@example.com', 
          role: 'pro',
          full_name: 'Test User'
        })
      });
    });
  });

  test('✅ El usuario puede acceder a la página de upgrade y ver planes', async ({ page }) => {
    await page.goto('/dashboard/upgrade');
    
    // Verificar visibilidad de planes
    await expect(page.locator('text=Plan Pro')).toBeVisible();
    await expect(page.locator('text=Plan Elite')).toBeVisible();
    
    // El botón de checkout debe redirigir a Stripe
    const checkoutBtn = page.locator('button:has-text("Suscribirse Pro")').first();
    await expect(checkoutBtn).toBeEnabled();
  });

  test('✅ Verificación de acceso restringido para usuarios Free', async ({ page }) => {
    // Simular rol free via API mock
    await page.route('**/api/v1/auth/me', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ 
          id: '1', 
          email: 'test@example.com', 
          role: 'free',
          full_name: 'Test User'
        })
      });
    });
    
    await page.goto('/dashboard/picks');
    
    // Debe mostrar banner de restricción o invitación a upgrade
    await expect(page.locator('text=Contenido exclusivo para usuarios PRO')).toBeVisible();
  });
});
