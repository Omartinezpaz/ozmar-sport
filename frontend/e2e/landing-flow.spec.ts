import { test, expect, Page } from '@playwright/test';

const fillRegistrationForm = async (page: Page, userData: {
  name: string;
  email: string;
  league: string;
}) => {
  await page.fill('input[name="full_name"]', userData.name);
  await page.fill('input[name="email"]', userData.email);
  await page.selectOption('select[name="favorite_league"]', userData.league);
};

test.describe('🎯 Landing Page - Flujo de Conversión', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock de estadísticas para el Hero
    await page.route('**/api/v1/stats/track-record/public', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            total_predictions: 150,
            win_rate: 68.5,
            roi: 12.4,
            current_streak: 5,
            recent_records: [
              { id: 1, team_home: 'Arsenal', team_away: 'Chelsea', pick: '1', result: 'win', status: 'settled' }
            ]
          }
        })
      });
    });

    await page.goto('/');
  });

  test('✅ Hero muestra estadísticas dinámicas del Proof Hub', async ({ page }) => {
    // KPI de Win Rate
    const winRate = page.locator('text=WIN RATE IA').locator('xpath=./preceding-sibling::div');
    await expect(winRate).toBeVisible();
    
    // KPI de Predicciones
    const predictions = page.locator('text=Predicciones').locator('xpath=./preceding-sibling::span');
    await expect(predictions).toContainText(/\d+/);
  });

  test('✅ Navegación a /track-record carga auditoría pública', async ({ page }) => {
    await page.getByRole('link', { name: /track record/i }).click();
    
    await expect(page).toHaveURL(/\/track-record/);
    await expect(page.locator('text=AUDITORÍA ELITE PRO')).toBeVisible();
    
    // Verificar tabla de auditoría con al menos una fila
    await expect(page.locator('tbody tr').first()).toBeVisible();
  });

  test('✅ Registro exitoso muestra mensaje de bienvenida', async ({ page }) => {
    const testUser = {
      name: `TestUser_${Date.now()}`,
      email: `test_${Date.now()}@ozmar-test.com`,
      league: 'premier-league'
    };

    await fillRegistrationForm(page, testUser);
    
    // Mock de la respuesta para evitar crear usuarios basura en cada test local
    await page.route('**/api/v1/auth/register', async route => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: "Success" }) });
    });

    await page.click('button[type="submit"]');
    
    await expect(page.locator('text=¡BIENVENIDO A ELITE!')).toBeVisible();
    await expect(page.locator('text=IR AL DASHBOARD')).toBeVisible();
  });

  test('✅ LiveTicker contiene emojis deportivos', async ({ page }) => {
    const ticker = page.locator('.animate-marquee');
    await expect(ticker).toBeVisible();
    await expect(ticker).toContainText(/⚽|🏀|🎾/);
  });
});
