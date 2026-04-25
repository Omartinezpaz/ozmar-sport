import { test, expect } from '@playwright/test';

test.describe('🔐 Autenticación y Navegación Base', () => {

  test('✅ El flujo de login funciona correctamente', async ({ page }) => {
    await page.goto('/login');
    
    // Rellenar formulario (usando IDs únicos definidos anteriormente)
    await page.fill('#loginUser', 'admin_test');
    await page.fill('#loginPass', 'Admin123!');
    
    // Interceptar llamada API y mockear respuesta exitosa
    await page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ access_token: 'fake_token', user: { role: 'pro' } })
      });
    });

    await page.click('button[type="submit"]');

    // Verificar redirección al dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('❌ Error de login muestra feedback visual', async ({ page }) => {
    await page.goto('/login');
    
    await page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 401,
        body: JSON.stringify({ detail: 'Credenciales inválidas' })
      });
    });

    await page.click('button[type="submit"]');
    await expect(page.locator('.error-message')).toBeVisible();
  });
});
