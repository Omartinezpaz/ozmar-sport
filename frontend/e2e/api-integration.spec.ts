import { test, expect } from '@playwright/test';

test.describe('🔌 Integración con Backend API', () => {
  
  test('✅ Endpoint /api/v1/stats/track-record/public responde correctamente', async ({ request }) => {
    // Nota: Usamos la URL absoluta si el baseUrl de playwright apunta al frontend 
    // y el frontend redirige a 8000 o si la API está en el mismo host.
    const response = await request.get('http://localhost:8000/api/v1/stats/track-record/public');
    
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

  test('✅ Endpoint /api/v1/standings/premier-league devuelve datos válidos', async ({ request }) => {
    const response = await request.get('http://localhost:8000/api/v1/standings/premier-league');
    expect(response.status()).toBe(200);
    
    const json = await response.json();
    expect(json.data.length).toBeGreaterThan(0);
    expect(json.data[0]).toHaveProperty('team');
    expect(json.data[0]).toHaveProperty('points');
  });

});
