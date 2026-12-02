import { SENSOR_CONFIG } from "../config/sensorLimits.js";

/**
 * Валидирует показания температурного датчика теплицы перед передачей в ИИ-ядро и UI.
 */
export function validateGreenhouseTemp(
  temp,
  { unit = "C", prevTemp = null } = {},
) {
  const limits = SENSOR_CONFIG.temperature[unit];

  // Барьер 1: Проверка поддерживаемой шкалы
  if (!limits) {
    return {
      isValid: false,
      code: "UNSUPPORTED_UNIT",
      uiAction: "BLOCK_CONTROL",
      message: `Неизвестная шкала измерения: ${unit}`,
    };
  }

  // Барьер 2: Проверка наличия связи с датчиком
  if (temp === null || temp === undefined) {
    return {
      isValid: false,
      code: "SENSOR_OFFLINE",
      uiAction: "BLOCK_CONTROL",
      message: "Нет данных от температурного датчика (потеря связи)",
    };
  }

  // Барьер 3: Строгая проверка типа и конечности числа (защита от битых пакетов)
  if (typeof temp !== "number" || !Number.isFinite(temp)) {
    return {
      isValid: false,
      code: "CORRUPTED_DATA",
      uiAction: "BLOCK_CONTROL",
      message: "Битый пакет данных от датчика (ожидалось конечное число)",
    };
  }

  // Барьер 4: Аппаратный диапазон теплицы (отсев КЗ и обрыва линии, напр. +85°C / -127°C)
  if (temp < limits.min || temp > limits.max) {
    return {
      isValid: false,
      code: "SENSOR_FAULT_RANGE",
      uiAction: "BLOCK_CONTROL",
      message: `Показание ${temp}°${unit} вне рабочих границ теплицы (${limits.min}..${limits.max}°${unit})`,
    };
  }

  // Барьер 5: Физическая инерционность среды (защита от ложного срабатывания ИИ)
  if (typeof prevTemp === "number" && Number.isFinite(prevTemp)) {
    const delta = Math.abs(temp - prevTemp);
    // Округление защищает от погрешности вычислений с плавающей точкой в JS (IEEE 754)
    const normalizedDelta = Math.round(delta * 10000) / 10000;

    if (normalizedDelta > limits.maxDeltaPerCycle) {
      return {
        isValid: false,
        code: "ANOMALY_SPIKE",
        uiAction: "HOLD_AND_RETRY",
        message: `Слишком резкий скачок температуры: на ${delta.toFixed(1)}°${unit}. Требуется повторный опрос`,
      };
    }
  }

  // Все барьеры пройдены
  return {
    isValid: true,
    code: "OK",
    uiAction: "ALLOW",
    value: temp,
    unit,
  };
}
