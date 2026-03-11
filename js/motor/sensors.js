/**
 * [M] MOTOR: SensorDataBridge & NFCResolver
 * Módulo para interactuar con hardware simulado/físico: Datos en tiempo real IoT y tags NFC embebidos en la maqueta de madera.
 */

export class SensorDataBridge {
    /**
     * M7: Emisor de datos en tiempo real (Mock Data Stream) para representar
     * la capa de Inteligencia Territorial sobre la maqueta física.
     */
    static streamSensorData(maqueta_id, layer_type, callback) {
        console.log(`[SensorBridge] Initializing ${layer_type} data stream for ${maqueta_id}`);
        
        let interv = setInterval(() => {
            let data = {};
            const ts = new Date().toISOString();
            
            switch(layer_type) {
                case 'AGUA':
                    data = { sensor: 'Caudal_DGA_01', m3_s: 15.4 + (Math.random()*2), timestamp: ts };
                    break;
                case 'MINERIA':
                    data = { sensor: 'Talud_Norte', deformacion_mm: (Math.random()*0.5), timestamp: ts };
                    break;
                case 'CLIMA':
                    data = { sensor: 'Estacion_Meteorologica', temp_c: 12 + Math.random(), wind_kmh: 45 + Math.random()*10, timestamp: ts };
                    break;
            }
            callback(data);
        }, 1500); // Emite cada 1.5s
        
        return () => clearInterval(interv); // Funcion para detener
    }
}

export class NFCResolver {
    /**
     * M8: Resuelve el payload de un chip NFC tocado en el relieve tallado.
     */
    static resolveNFCTag(tag_id) {
        console.log(`[NFCResolver] Decoding tag ${tag_id}...`);
        
        // Base de datos de prueba inyectada
        const db = {
            'tag-volcan-villarrica': {
                tipo: 'AR_TRIGGER',
                titulo: 'Volcán Villarrica (2,847m)',
                descripcion: 'Estratovolcán activo. Activar capa AR para ver flujo de lava histórico y zonas de exclusión SERNAGEOMIN.',
                media_url: '/assets/video/villarrica_erupcion.mp4',
                ar_layer_id: 'layer_lava_flow'
            },
            'tag-glaciar-grey': {
                tipo: 'INFO_DATOS',
                titulo: 'Glaciar Grey',
                descripcion: 'Retroceso glaciar en la última década.',
                retroceso_metros_anual: 35.5
            }
        };

        return db[tag_id] || { tipo: 'UNKNOWN', titulo: 'Geometría no identificada' };
    }
}
