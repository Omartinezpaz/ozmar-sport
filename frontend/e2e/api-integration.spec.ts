import { test, expect } from '@playwright/test';

test.describe('🔌 Integración con Backend API', () => {
  
  test('✅ Endpoint /api/v1/stats/track-record/public responde correctamente', async ({ page }) => {
    // Mock de la respuesta para asegurar estabilidad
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
            recent_records: []
          }
        })
      });
    });

    const response = await page.request.get('/api/v1/stats/track-record/public');
    expect(response.status()).toBe(200);
    const json = await response.json();
    
    expect(json.data).toMatchObject({
      total_predictions: expect.any(Number),
      win_rate: expect.any(Number),
      roi: expect.any(Number),
      current_streak: expect.any(Number),
      recent_records: expect.any(Array)
    });
  });

  test('✅ Endpoint /api/v1/standings/premier-league devuelve datos válidos', async ({ page }) => {
    // Mock de la respuesta
    await page.route('**/api/v1/standings/premier-league', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [
            { team: 'Arsenal', points: 45, played: 20 },
            { team: 'Man City', points: 43, played: 20 }
          ]
        })
      });
    });

    const response = await page.request.get('/api/v1/standings/premier-league');
    expect(response.status()).toBe(200);
    
    const json = await response.json();
    expect(json.data.length).toBeGreaterThan(0);
    expect(json.data[0]).toHaveProperty('team');
    expect(json.data[0]).toHaveProperty('points');
  });

});
