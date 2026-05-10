import { test, expect } from '@playwright/test';

test.describe('🔐 Autenticación y Navegación Base', () => {

  test('✅ El flujo de login funciona correctamente', async ({ page }) => {
    await page.goto('/login');
    
    // Rellenar formulario (usando IDs reales del componente)
    await page.fill('#email', 'test@example.com');
    await page.fill('#password', 'Password123!');
    
    // Interceptar llamada API y mockear respuesta exitosa
    // Usamos el path exacto para evitar colisiones
    await page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ access_token: 'fake_token', user: { role: 'pro' } })
      });
    });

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

    await page.click('text=ENTRAR AL SISTEMA');

    // Verificar redirección al dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('❌ Error de login muestra feedback visual', async ({ page }) => {
    await page.goto('/login');
    
    await page.route('**/api/v1/auth/login', async route => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ detail: 'Credenciales incorrectas' })
      });
    });

    await page.fill('#email', 'wrong@example.com');
    await page.fill('#password', 'wrongpass');
    await page.click('text=ENTRAR AL SISTEMA');

    // El componente LoginForm muestra el error en un div con clase text-destructive
    await expect(page.locator('text=Credenciales incorrectas')).toBeVisible();
  });
});
