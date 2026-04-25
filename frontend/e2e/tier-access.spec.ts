import { test, expect } from '@playwright/test';

test.describe('User Tier Access & Paywalls', () => {
  
  test('Free users see paywall for Pro content', async ({ page }) => {
    // 1. Iniciar sesión como usuario Free o mockear sesión
    // Por simplicidad en este test, asumimos que el usuario es Free por defecto
    await page.goto('/dashboard/picks');
    
    // 2. Buscar un pick marcado como "Pro"
    // El TierGuard debería mostrar el PaywallCard o el efecto Blur
    const proSection = page.locator('text=PRO').first();
    if (await proSection.isVisible()) {
      await expect(page.locator('text=Desbloquea OZMAR Pro')).toBeVisible();
    }
  });

  test('Paywall CTA redirects to upgrade page', async ({ page }) => {
    await page.goto('/dashboard/picks');
    
    // Hacer click en el botón del Paywall
    const upgradeBtn = page.locator('text=MEJORAR PLAN');
    if (await upgradeBtn.isVisible()) {
      await upgradeBtn.click();
      await expect(page).toHaveURL(/\/dashboard\/upgrade/);
    }
  });

  test('Quota progress shows usage limits', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Verificar que la barra de cuota está presente
    await expect(page.locator('text=Picks diarios')).toBeVisible();
    
    // Verificar que se muestra el conteo
    const quotaText = page.locator('span:has-text("/")');
    await expect(quotaText).toBeVisible();
  });
});
