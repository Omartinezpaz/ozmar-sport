import { test, expect } from '@playwright/test';

test.describe('💳 Flujo de Pago y Suscripción', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock de sesión de usuario logueado en LocalStorage
    await page.addInitScript(() => {
      window.localStorage.setItem('ozmar_auth_token', 'mock_test_token');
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
    // Simular rol free
    await page.addInitScript(() => {
      window.localStorage.setItem('user_role', 'free');
    });
    
    await page.goto('/dashboard/picks');
    
    // Debe mostrar banner de restricción o invitación a upgrade
    await expect(page.locator('text=Contenido exclusivo para usuarios PRO')).toBeVisible();
  });
});
