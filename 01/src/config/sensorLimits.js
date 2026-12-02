/**
 * Единая конфигурация аппаратных и физических порогов для датчиков ИИ ССУТ.
 */
export const SENSOR_CONFIG = {
  temperature: {
    C: { min: -20, max: 70, maxDeltaPerCycle: 5 },
    F: { min: -4, max: 158, maxDeltaPerCycle: 9 },
  },
  // Архитектурный задел для следующих работ:
  // airHumidity: { '%': { min: 0, max: 100, maxDeltaPerCycle: 15 } },
  // co2: { ppm: { min: 250, max: 5000, maxDeltaPerCycle: 400 } },
};
