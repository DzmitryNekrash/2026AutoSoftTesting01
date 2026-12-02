import { expect } from "chai";
import { validateGreenhouseTemp } from "../src/validators/tempValidator.js";

describe("Дипломный модуль ИИ ССУТ: тестирование validateGreenhouseTemp()", function () {
  let telemetryContext;

  // Хуки жизненного цикла: сброс контекста перед каждым тестом
  beforeEach(function () {
    telemetryContext = {
      unit: "C",
      prevTemp: 22.0,
    };
  });

  afterEach(function () {
    telemetryContext = null;
  });

  // =========================================================================
  // 1. SMOKE TESTS (Проверка базового контракта)
  // =========================================================================
  describe("1. Smoke Tests (Базовая работоспособность)", function () {
    it("должен успешно валидировать штатное показание с параметрами по умолчанию", function () {
      const result = validateGreenhouseTemp(22.4);

      expect(result).to.be.an("object");
      expect(result).to.deep.equal({
        isValid: true,
        code: "OK",
        uiAction: "ALLOW",
        value: 22.4,
        unit: "C",
      });
    });

    it("должен разрешать плавное изменение температуры в пределах нормы", function () {
      const result = validateGreenhouseTemp(22.5, telemetryContext);

      expect(result.isValid).to.be.true;
      expect(result.code).to.equal("OK");
    });
  });

  // =========================================================================
  // 2. BOUNDARY VALUE ANALYSIS — BVA (Анализ граничных значений и Data-Driven)
  // =========================================================================
  describe("2. Boundary Value Analysis (Анализ граничных значений)", function () {
    const boundaryCases = [
      {
        desc: "точная нижняя граница ЕС (-20.0°C)",
        temp: -20.0,
        opts: { unit: "C" },
        expectedValid: true,
      },
      {
        desc: "выход за нижнюю границу ЕС (-20.1°C)",
        temp: -20.1,
        opts: { unit: "C" },
        expectedValid: false,
        code: "SENSOR_FAULT_RANGE",
      },
      {
        desc: "точная верхняя граница ЕС (+70.0°C)",
        temp: 70.0,
        opts: { unit: "C" },
        expectedValid: true,
      },
      {
        desc: "выход за верхнюю границу ЕС (+70.1°C)",
        temp: 70.1,
        opts: { unit: "C" },
        expectedValid: false,
        code: "SENSOR_FAULT_RANGE",
      },

      {
        desc: "точная нижняя граница США (-4.0°F)",
        temp: -4.0,
        opts: { unit: "F" },
        expectedValid: true,
      },
      {
        desc: "выход за нижнюю границу США (-4.1°F)",
        temp: -4.1,
        opts: { unit: "F" },
        expectedValid: false,
        code: "SENSOR_FAULT_RANGE",
      },
      {
        desc: "точная верхняя граница США (+158.0°F)",
        temp: 158.0,
        opts: { unit: "F" },
        expectedValid: true,
      },
      {
        desc: "выход за верхнюю границу США (+158.1°F)",
        temp: 158.1,
        opts: { unit: "F" },
        expectedValid: false,
        code: "SENSOR_FAULT_RANGE",
      },

      // Точные границы инерционности
      {
        desc: "ровно максимальный скачок вверх (+5.0°C)",
        temp: 25.1,
        opts: { unit: "C", prevTemp: 20.1 },
        expectedValid: true,
      },
      {
        desc: "превышение скачка вверх на 0.1°C (+5.1°C)",
        temp: 25.2,
        opts: { unit: "C", prevTemp: 20.1 },
        expectedValid: false,
        code: "ANOMALY_SPIKE",
      },
      {
        desc: "ровно максимальный спад вниз (-5.0°C)",
        temp: 15.0,
        opts: { unit: "C", prevTemp: 20.0 },
        expectedValid: true,
      },
      {
        desc: "превышение спада вниз на 0.1°C (-5.1°C)",
        temp: 14.9,
        opts: { unit: "C", prevTemp: 20.0 },
        expectedValid: false,
        code: "ANOMALY_SPIKE",
      },
    ];

    boundaryCases.forEach(({ desc, temp, opts, expectedValid, code }) => {
      it(`BVA: ${desc} -> isValid: ${expectedValid}`, function () {
        const result = validateGreenhouseTemp(temp, opts);
        expect(result.isValid).to.equal(expectedValid);
        if (!expectedValid) {
          expect(result.code).to.equal(code);
        }
      });
    });
  });

  // =========================================================================
  // 3. DOMAIN & HARDWARE FAULT TESTS (Сценарии предметной области)
  // =========================================================================
  describe("3. Domain Logic (Специфические сбои предметной области)", function () {
    const hardwareFaults = [
      { sensor: "DS18B20 Обрыв линии / Reset", value: 85, unit: "C" },
      { sensor: "DS18B20 Короткое замыкание", value: -127, unit: "C" },
      { sensor: "Переполнение АЦП термопары", value: 999.9, unit: "C" },
    ];

    hardwareFaults.forEach(({ sensor, value, unit }) => {
      it(`должен блокировать управление при сбое [${sensor}: ${value}°${unit}]`, function () {
        const result = validateGreenhouseTemp(value, { unit, prevTemp: 22 });

        expect(result.isValid).to.be.false;
        expect(result.code).to.equal("SENSOR_FAULT_RANGE");
        expect(result.uiAction).to.equal("BLOCK_CONTROL");
      });
    });

    it("должен переводить узел в режим повторного опроса при резком скачке (ANOMALY_SPIKE)", function () {
      const result = validateGreenhouseTemp(35.0, telemetryContext);

      expect(result.isValid).to.be.false;
      expect(result.code).to.equal("ANOMALY_SPIKE");
      expect(result.uiAction).to.equal("HOLD_AND_RETRY");
    });

    it("должен корректно работать после перезагрузки контроллера (когда prevTemp === null)", function () {
      const result = validateGreenhouseTemp(24.0, {
        unit: "C",
        prevTemp: null,
      });
      expect(result.isValid).to.be.true;
    });
  });

  // =========================================================================
  // 4. ROBUSTNESS & NEGATIVE TESTS (Отказоустойчивость)
  // =========================================================================
  describe("4. Robustness & Negative Tests (Некорректные типы и битые данные)", function () {
    it("должен возвращать SENSOR_OFFLINE при отсутствии сигнала (null / undefined)", function () {
      expect(validateGreenhouseTemp(null).code).to.equal("SENSOR_OFFLINE");
      expect(validateGreenhouseTemp(undefined).code).to.equal("SENSOR_OFFLINE");
    });

    it("должен возвращать UNSUPPORTED_UNIT при пустой или неверной шкале", function () {
      expect(validateGreenhouseTemp(22, { unit: "" }).code).to.equal(
        "UNSUPPORTED_UNIT",
      );
      expect(validateGreenhouseTemp(22, { unit: "K" }).code).to.equal(
        "UNSUPPORTED_UNIT",
      );
    });

    const corruptedPayloads = [
      { label: 'пустая строка ""', val: "" },
      { label: 'строка из пробелов "   "', val: "   " },
      { label: 'число в виде строки "22.5"', val: "22.5" },
      { label: "NaN", val: NaN },
      { label: "Infinity", val: Infinity },
      { label: "-Infinity", val: -Infinity },
      { label: "булево значение true", val: true },
      { label: "пустой объект {}", val: {} },
      { label: "массив [22]", val: [22] },
    ];

    corruptedPayloads.forEach(({ label, val }) => {
      it(`не должен падать и должен возвращать CORRUPTED_DATA при получении: ${label}`, function () {
        const result = validateGreenhouseTemp(val, telemetryContext);

        expect(result.isValid).to.be.false;
        expect(result.code).to.equal("CORRUPTED_DATA");
        expect(result.uiAction).to.equal("BLOCK_CONTROL");
      });
    });
  });
});
