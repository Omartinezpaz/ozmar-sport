/**
 * OZMAR SPORTS - CMS CONECTOR
 * Conecta el Dashboard Admin (admin.html) con la API real de FastAPI.
 */

const API_BASE = "/api/v1";

// ══ GESTIÓN DE SESIÓN ══
function getAuthToken() {
    return localStorage.getItem('ozmar_admin_token');
}

/**
 * Wrapper de fetch con seguridad avanzada:
 * - Inyección automática de token JWT
 * - Manejo de errores de sesión/2FA
 * - Logs técnicos automáticos
 */
async function secureFetch(url, options = {}) {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const res = await fetch(url, { ...options, headers });
        
        if (res.status === 401) {
            notify('🔐 Sesión expirada. Por favor, re-identifícate.');
            // Opcional: Redirigir a login
            return;
        }
        
        if (res.status === 403) {
            const data = await res.json();
            if (data.detail && data.detail.includes('2FA')) {
                notify('🛡️ Se requiere 2FA. Actívalo en la configuración de perfil.');
            } else {
                notify('⛔ Permisos insuficientes.');
            }
            return;
        }

        if (res.status === 429) {
            notify('⚠️ Demasiadas peticiones. Espera un momento.');
            return;
        }

        return res;
    } catch (err) {
        console.error('Network Error:', err);
        notify('❌ Error de conexión con el servidor.');
        throw err;
    }
}

function checkAuth() {
    const token = getAuthToken();
    if (!token && !window.location.href.includes('login')) {
        // Redirigir a login si no hay token (implementado en loginScreen)
    }
    return token;
}

// ══ AUTH REAL CON BACKEND ══
async function doLogin() {
    const u = document.getElementById('loginUser').value;
    const p = document.getElementById('loginPass').value;
    const loginErr = document.getElementById('loginErr');
    
    try {
        // Usamos el endpoint estándar de OAuth2PasswordRequestForm
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `username=${encodeURIComponent(u)}&password=${encodeURIComponent(p)}`
        });
        
        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.detail || 'Credenciales inválidas');
        }
        
        const { access_token } = await res.json();
        localStorage.setItem('ozmar_admin_token', access_token);
        
        // Ocultar login y cargar dashboard
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('app').classList.remove('hidden');
        
        await loadDashboardData();
        notify('🚀 Sesión iniciada como Administrador');
        
    } catch (err) {
        loginErr.style.display = 'block';
        loginErr.textContent = err.message;
    }
}

// ══ CARGA DE DATOS REALES ══
async function loadDashboardData() {
    const token = getAuthToken();
    if (!token) return;
    
    try {
        const analyticsRes = await secureFetch(`${API_BASE}/cms/analytics/summary`);
        const heroRes = await secureFetch(`${API_BASE}/cms/config/hero`);
        
        const analytics = await analyticsRes.json();
        const heroConfig = await heroRes.json();
        
        // Actualizar UI con datos reales (Métricas)
        if (analytics) {
            document.querySelector('[data-stat="total-users"]').textContent = analytics.total_users;
            document.querySelector('[data-stat="pro-users"]').textContent = analytics.pro_users;
            document.querySelector('[data-stat="mrr"]').textContent = `$${analytics.mrr_estimate.toLocaleString()}`;
            document.querySelector('[data-stat="accuracy"]').textContent = `${analytics.ai_accuracy_7d}%`;
        }
        
        // Poblar formularios (Hero)
        if (heroConfig) {
            document.getElementById('heroT1').value = heroConfig.t1 || '';
            document.getElementById('heroT2').value = heroConfig.t2 || '';
            document.getElementById('heroT3').value = heroConfig.t3 || '';
        }
        
        notify('📊 Datos del servidor sincronizados');
    } catch (err) {
        console.error('Error cargando datos:', err);
        notify('⚠️ Error de conexión con el servidor');
    }
}

// ══ GUARDADO DE CONFIGURACIÓN ══
async function saveConfig(key, data) {
    try {
        const res = await secureFetch(`${API_BASE}/cms/config/${key}`, {
            method: 'PUT',
            body: JSON.stringify({ key, value: data })
        });
        
        if (!res || !res.ok) throw new Error('Error al guardar');
        
        notify(`💾 Configuración "${key}" guardada correctamente`);
    } catch (err) {
        notify('❌ Fallo al guardar en el servidor');
    }
}

// Hook al botón de guardado global (ejemplo)
function saveAll() {
    const heroData = {
        t1: document.getElementById('heroT1').value,
        t2: document.getElementById('heroT2').value,
        t3: document.getElementById('heroT3').value
    };
    saveConfig('hero', heroData);
}

// ══ GESTIÓN DE QUINIELAS (ADMIN) ══
async function createQuinielaJornada(data) {
    try {
        const res = await secureFetch(`${API_BASE}/cms/quinielas/create`, {
            method: 'POST',
            body: JSON.stringify({
                name: data.name,
                season_week: data.week,
                match_ids: data.selectedMatches,
                prize_pool: data.prizePool,
                scoring_rules: data.scoringRules || {win:3, draw:1, exact:5},
                deadline: data.deadline
            })
        });
        
        if (!res || !res.ok) throw new Error('Error al crear jornada');
        notify('🏆 Nueva jornada de quiniela creada exitosamente');
        return await res.json();
    } catch (err) {
        notify('❌ Error al crear la quiniela');
    }
}

// ══ UTILIDADES ══
function notify(msg) {
    // Implementación de toast o alerta simple
    console.log(`[CMS]: ${msg}`);
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-emerald-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-bounce';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}
