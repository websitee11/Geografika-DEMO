/**
 * [V] VENTANA: UI Controller for Geospatial Dashboard v2.0
 * Enhanced with animated KPIs, typing indicator, smooth transitions
 */
import { GeoIA } from '../agente/agent.js';
import { ProjectManager } from '../motor/project_manager.js';

// ═══════════════════════════════════════════
//  MAP INITIALIZATION
// ═══════════════════════════════════════════
const map = new maplibregl.Map({
    container: 'map',
    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
    center: [-73.0, -51.0],
    zoom: 9,
    pitch: 60,
    bearing: -15,
    attributionControl: false
});

// Update coordinates display on map move
map.on('move', () => {
    const center = map.getCenter();
    const coordsEl = document.getElementById('mapCoords');
    if (coordsEl) {
        coordsEl.textContent = `${Math.abs(center.lat).toFixed(4)}° ${center.lat < 0 ? 'S' : 'N'}, ${Math.abs(center.lng).toFixed(4)}° ${center.lng < 0 ? 'W' : 'E'}`;
    }
});

// ═══════════════════════════════════════════
//  AGENT INITIALIZATION
// ═══════════════════════════════════════════
const agent = new GeoIA();
agent.setContext({ maqueta_activa: 'Torres del Paine' });

const chatHistory = document.getElementById('chatHistory');
const chatInput = document.getElementById('chatInput');
const chatSubmit = document.getElementById('chatSubmit');
const projectSelect = document.getElementById('projectSelect');

// ═══════════════════════════════════════════
//  KPI COUNTER ANIMATION
// ═══════════════════════════════════════════
function animateMetricCounters() {
    document.querySelectorAll('.metric-data .val').forEach(el => {
        const target = parseInt(el.getAttribute('data-target'));
        if (!target) return;
        const duration = 1800;
        const start = performance.now();
        const easeOutExpo = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

        function step(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.round(easeOutExpo(progress) * target);
            el.textContent = current;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    });
}

// Run on page load with delay
setTimeout(animateMetricCounters, 400);

// ═══════════════════════════════════════════
//  TYPING INDICATOR
// ═══════════════════════════════════════════
function showTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="msg-avatar" style="background: var(--accent-teal-dim); border: 1px solid rgba(0,212,200,0.2); width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:0.9rem; flex-shrink:0;">🤖</div>
        <div style="display:flex; gap: 4px; align-items: center; padding: 0.8rem 1.2rem; background: rgba(0,212,200,0.06); border: 1px solid rgba(0,212,200,0.1); border-radius: var(--radius-md);">
            <span></span><span></span><span></span>
        </div>
    `;
    chatHistory.appendChild(indicator);
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// ═══════════════════════════════════════════
//  CHAT HANDLER
// ═══════════════════════════════════════════
async function handleUserMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Show user message
    chatHistory.insertAdjacentHTML('beforeend', `
        <div class="msg user">
            <div class="msg-avatar">👤</div>
            <div class="msg-content"><p>${text}</p></div>
        </div>
    `);
    chatInput.value = '';
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // Show typing indicator
    showTypingIndicator();

    // Process with agent (simulated delay for realism)
    const response = await agent.processQuery(text);

    // Execute UI actions
    if (response.accion_ejecutada === 'Map.toggleLayer()') {
        document.getElementById('layerHidro').checked = true;
        map.setPitch(45);
    } else if (response.accion_ejecutada === 'GeoProcessor.computeSlopeAspect()') {
        document.getElementById('layerRiesgo').checked = true;
    }

    // Show response with delay
    setTimeout(() => {
        hideTypingIndicator();
        chatHistory.insertAdjacentHTML('beforeend', `
            <div class="msg bot">
                <div class="msg-avatar">🤖</div>
                <div class="msg-content">
                    <div class="msg-reasoning">🧠 ${response.razonamiento}</div>
                    <p>${response.respuesta_texto}</p>
                </div>
            </div>
        `);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }, 1200);
}

chatSubmit.addEventListener('click', handleUserMessage);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleUserMessage(); });

// ═══════════════════════════════════════════
//  PROJECT SELECTOR
// ═══════════════════════════════════════════
projectSelect.addEventListener('change', (e) => {
    const projName = e.target.options[e.target.selectedIndex].text;
    document.getElementById('lblActiveProject').innerText = projName;
    agent.setContext({ maqueta_activa: projName });

    const coords = {
        'torres_paine': [-73.0, -51.0],
        'minera_norte': [-69.0, -22.5],
        'cuenca_maipo': [-70.5, -33.6]
    };

    map.flyTo({
        center: coords[e.target.value] || [-70, -33],
        zoom: 11,
        speed: 1.2,
        curve: 1.5,
        pitch: Math.random() > 0.5 ? 60 : 45
    });

    // Reset chat with new context
    chatHistory.innerHTML = `
        <div class="msg bot">
            <div class="msg-avatar">🤖</div>
            <div class="msg-content">
                <p>He cambiado el contexto a <strong>${projName}</strong>. Capas y parámetros CNC actualizados. ¿Qué necesitas analizar?</p>
            </div>
        </div>
    `;

    // Re-animate metrics
    setTimeout(animateMetricCounters, 200);
});

// ═══════════════════════════════════════════
//  ROI TOGGLE (Animated)
// ═══════════════════════════════════════════
document.getElementById('btnROI').addEventListener('click', (e) => {
    const roi = document.getElementById('roiBlock');
    roi.classList.toggle('open');

    const btn = e.currentTarget;
    if (roi.classList.contains('open')) {
        btn.textContent = 'Ocultar ROI';
    } else {
        btn.textContent = 'Ver ROI Figital';
    }

    const calc = ProjectManager.calcularROIFigital(350000, { dashboard: true, ar: true });
    console.log("ROI Calc desde Motor:", calc);
});
