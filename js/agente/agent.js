/**
 * [A] AGENTE: GeoIA — El Cartógrafo Inteligente
 * Motor de orquestación (ReAct Loop) que interactúa con las funciones de [M] MOTOR.
 */

// Se asume importación ESM in-browser para la demo
import { GeoProcessor } from '../motor/geo_processor.js';

export class GeoIA {
    constructor() {
        this.persona = "GeoIA — Especialista en Inteligencia Territorial de Geografika.";
        this.context = {
            maqueta_activa: null,
            capas_activas: [],
            segmento_cliente: null
        };
        this.memory = [];
    }

    setContext(contextObj) {
        this.context = { ...this.context, ...contextObj };
        console.log("[GeoIA] Contexto actualizado:", this.context);
    }

    /**
     * Ciclo ReAct: Reason -> Act -> Verify -> Respond
     * @param {String} userQuery - Pregunta natural del usuario
     */
    async processQuery(userQuery) {
        console.log(`[GeoIA] OBSERVE: Recibida query -> "${userQuery}"`);
        
        let responsePayload = {
            razonamiento: "",
            accion_ejecutada: null,
            resultado_motor: null,
            respuesta_texto: ""
        };

        // 1. REASON (Lógica de decisión simulada con RegEx para la demo,
        // En prod usaría Gemini API estructurado)
        let intent = this._inferIntent(userQuery);
        console.log(`[GeoIA] REASON: Intención detectada -> ${intent.action}`);
        responsePayload.razonamiento = `El usuario consulta sobre ${intent.action}. Necesito invocar el motor correspondiente.`;

        // 2. ACT
        let actResult = null;
        try {
            switch(intent.action) {
                case 'CALCULAR_PENDIENTES':
                    // Invocamos a la Capa M (Motor)
                    actResult = GeoProcessor.computeSlopeAspect([[1300, 1400], [1200, 1500]]);
                    responsePayload.accion_ejecutada = 'GeoProcessor.computeSlopeAspect()';
                    responsePayload.respuesta_texto = `He analizado el modelo digital de ${this.context.maqueta_activa || 'la zona'}. La pendiente promedio es de ${actResult.average_slope_degrees}°. He resaltado las zonas críticas en el mapa 3D.`;
                    break;
                case 'CALCULAR_CNC':
                    actResult = GeoProcessor.calculateCNCParams([[1500, 1550]], 2.5, 'PINO');
                    responsePayload.accion_ejecutada = 'GeoProcessor.calculateCNCParams()';
                    responsePayload.respuesta_texto = `Para tallar esto en ${actResult.material} con exageración ${actResult.escalaK}x, la profundidad máxima será ${actResult.max_thickness_mm}mm. El CNC necesitará ${actResult.cnc_settings.estimated_passes} pasadas.`;
                    break;
                case 'MOSTRAR_RIO':
                    responsePayload.accion_ejecutada = 'Map.toggleLayer()';
                    responsePayload.respuesta_texto = "Activando capa de cauces y red hidrográfica desde la IDE Chile DGA sobre el relieve.";
                    break;
                default:
                    responsePayload.respuesta_texto = "Como GeoIA de Geografika, puedo calcular tiempos de CNC, analizar pendientes del modelo de elevación, o superponer datos IoT. ¿En qué te ayudo con esta maqueta?";
            }
        } catch (error) {
            console.error("[GeoIA] Error en fase ACT", error);
            responsePayload.respuesta_texto = "Error al intentar consultar los datos geográficos.";
        }
        
        // 3. VERIFY & LEARN (Simulado)
        responsePayload.resultado_motor = actResult;
        this.memory.push({ query: userQuery, response: responsePayload });

        // 4. RESPOND
        console.log("[GeoIA] RESPOND:", responsePayload.respuesta_texto);
        return responsePayload;
    }

    /**
     * Simulador de NLU offline para el prototipo
     */
    _inferIntent(query) {
        let q = query.toLowerCase();
        if (q.includes("pendiente") || q.includes("riesgo") || q.includes("aluvión")) {
            return { action: 'CALCULAR_PENDIENTES' };
        } else if (q.includes("cnc") || q.includes("tallar") || q.includes("tiempo") || q.includes("escala")) {
            return { action: 'CALCULAR_CNC' };
        } else if (q.includes("rio") || q.includes("agua") || q.includes("dga")) {
            return { action: 'MOSTRAR_RIO' };
        }
        return { action: 'CHAT_GENERAL' };
    }
}
