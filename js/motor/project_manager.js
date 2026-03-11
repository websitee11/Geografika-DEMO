/**
 * [M] MOTOR: ProjectManager
 * Lógica pura para la gestión económica y temporal de proyectos figitales.
 */

export class ProjectManager {
    
    /**
     * M5: Calcula el Retorno de Inversión (ROI) proyectado del ecosistema figital.
     * @param {Number} maquetaPrecio - Precio en pesos chilenos (CLP)
     * @param {Object} packDigital - Configuración del pack (dashboard, ar, sensores)
     */
    static calcularROIFigital(maquetaPrecio, packDigital) {
        console.log(`[ProjectManager] Calculating Figital ROI for base price $${maquetaPrecio} CLP`);
        
        const costoDigital = (packDigital.dashboard ? 500000 : 0) + 
                             (packDigital.ar ? 800000 : 0) + 
                             (packDigital.sensores ? 1200000 : 0);
                             
        const inversionTotal = maquetaPrecio + costoDigital;
        
        // Simulación de ahorros generados (ej. MOP o Minería ahorran en viáticos y tiempos de ingeniería)
        let ahorroMensualCLP = 150000;
        if (packDigital.dashboard) ahorroMensualCLP += 200000;
        if (packDigital.ar) ahorroMensualCLP += 300000;
        if (packDigital.sensores) ahorroMensualCLP += 800000; // Sensores previene fallas costosas

        const ahorroAnual = ahorroMensualCLP * 12;
        const roiPorcentaje = ((ahorroAnual - inversionTotal) / inversionTotal) * 100;
        const paybackMeses = (inversionTotal / ahorroMensualCLP);

        return {
            inversion_base_clp: maquetaPrecio,
            inversion_digital_clp: costoDigital,
            inversion_total_clp: inversionTotal,
            ahorro_anual_proyectado_clp: ahorroAnual,
            roi_1yr_porcentaje: Number(roiPorcentaje.toFixed(2)),
            payback_period_meses: Number(paybackMeses.toFixed(1))
        };
    }

    /**
     * M6: Genera línea de tiempo (Gantt) del proceso completo.
     * @param {Object} maqueta - Entidad maqueta
     */
    static getProjectTimeline(maqueta) {
        const today = new Date();
        const baseDays = maqueta.material === 'POLIESTIRENO' ? 2 : 5;
        
        return [
            { phase: "Cotización & Diseño Digital", days: 3, dependencies: [] },
            { phase: "Procesamiento DEM & CNC", days: baseDays, dependencies: ["Cotización & Diseño Digital"] },
            { phase: "Acabado Artesanal & Pintura", days: 7, dependencies: ["Procesamiento DEM & CNC"] },
            { phase: "Activación Figital (NFC + AR)", days: 4, dependencies: ["Acabado Artesanal & Pintura"] },
            { phase: "Despliegue de Dashboard Local", days: 2, dependencies: ["Activación Figital (NFC + AR)"] }
        ];
    }
}
