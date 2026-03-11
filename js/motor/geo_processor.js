/**
 * [M] MOTOR: GeoProcessor
 * Lógica pura para procesamiento de datos geoespaciales y modelos de elevación digital (DEM).
 * Desacoplado de la UI.
 */

export class GeoProcessor {
    
    /**
     * M1: Simula la descarga y normalización de un Modelo de Elevación Digital (DEM)
     * @param {Array} bbox - [lon_min, lat_min, lon_max, lat_max]
     * @param {String} resolution - LOW, MED, HIGH
     * @returns {Object} Matriz DEM y metadatos
     */
    static async fetchDEM(bbox, resolution = 'MED') {
        console.log(`[GeoProcessor] Fetching DEM for BBOX: ${bbox.join(',')} at ${resolution} resolution`);
        
        // Simulación: Generar una matriz DEM procedural (ej. terreno montañoso 100x100)
        const size = configResolution(resolution);
        const matrix = [];
        let min = Infinity, max = -Infinity, sum = 0;
        
        for (let y = 0; y < size; y++) {
            const row = [];
            for (let x = 0; x < size; x++) {
                // Función de elevación procedural (simulación de montaña/valle)
                const elev = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 500 + 1000 + (Math.random() * 50);
                row.push(elev);
                if (elev < min) min = elev;
                if (elev > max) max = elev;
                sum += elev;
            }
            matrix.push(row);
        }
        
        return {
            bbox,
            resolution,
            matrix,
            metadata: {
                min: Math.round(min),
                max: Math.round(max),
                mean: Math.round(sum / (size * size)),
                range: Math.round(max - min)
            }
        };
    }

    /**
     * M2: Calcula los parámetros de tallado CNC basados en el DEM y material
     * Z_cnc = k * DEM + offset_base_material
     * @param {Array} demMatrix - Matriz de elevación
     * @param {Number} escalaK - Factor de exageración vertical
     * @param {String} material - PINO, POLIESTIRENO, MDF
     */
    static calculateCNCParams(demMatrix, escalaK, material) {
        console.log(`[GeoProcessor] Calculating CNC params. Material: ${material}, K: ${escalaK}`);
        
        const offset = 10; // 10mm de base
        const hardnessFactors = {
            'PINO': { max_depth_per_pass: 5, feed_rate: 1500 },
            'POLIESTIRENO': { max_depth_per_pass: 15, feed_rate: 3000 },
            'MDF': { max_depth_per_pass: 3, feed_rate: 1000 }
        };
        
        const matProps = hardnessFactors[material] || hardnessFactors['PINO'];
        let max_z = 0;
        
        const z_matrix = demMatrix.map(row => 
            row.map(elev => {
                // Normalizado a una maqueta de max 50mm de grosor
                const z = (elev / 2000) * 40 * escalaK + offset; 
                if (z > max_z) max_z = z;
                return Number(z.toFixed(2));
            })
        );

        return {
            material,
            escalaK,
            z_matrix: "Omitted for brevity (Array)",
            max_thickness_mm: Number(max_z.toFixed(2)),
            cnc_settings: {
                recommended_feed_rate: matProps.feed_rate,
                depth_per_pass_mm: matProps.max_depth_per_pass,
                estimated_passes: Math.ceil((max_z - offset) / matProps.max_depth_per_pass)
            }
        };
    }

    /**
     * M3: Calcula pendientes para análisis de terreno (riesgos, hidrología)
     */
    static computeSlopeAspect(demMatrix) {
        console.log(`[GeoProcessor] Computing Slope and Aspect`);
        // Simulación de cálculo de pendiente derivativa
        const slopeAvg = demMatrix[0][0] > 1200 ? 35 : 15; // Mock logic
        return {
            average_slope_degrees: slopeAvg,
            critical_zones: [
                { type: "Feature", geometry: { type: "Polygon", coordinates: [] }, properties: { risk: "HIGH", slope: 45 } }
            ]
        };
    }
}

function configResolution(res) {
    if (res === 'LOW') return 25;
    if (res === 'HIGH') return 200;
    return 100; // MED
}
