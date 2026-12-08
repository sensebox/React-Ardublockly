/**
 * BLE service and characteristics of the senseBox:logger firmware
 * (https://github.com/sensebox/senseBox-bike-Arduino).
 *
 * Every phenomenon is one BLE characteristic. A characteristic carries one or
 * more float values that are always written together, so the order of
 * `values` must match the order the senseBox:logger app expects.
 *
 * `label` and the entries of `values` are keys of Blockly.Msg.
 */
export const SENSEBOX_LOGGER_SERVICE_UUID = "CF06A218F68EE0BEAD048EBC1EB0BC84";

export const SENSEBOX_LOGGER_PHENOMENA = {
  temperature: {
    uuid: "2CDF217435BEFDC44CA26FD173F8B3A8",
    label: "sensebox_logger_ble_temperature",
    values: ["sensebox_logger_ble_value_temperature"],
  },
  humidity: {
    uuid: "772DF7EC8CDC4EA986AF410ABE0BA257",
    label: "sensebox_logger_ble_humidity",
    values: ["sensebox_logger_ble_value_humidity"],
  },
  finedust: {
    uuid: "7E14E07084EA489FB45AE1317364B979",
    label: "sensebox_logger_ble_finedust",
    values: [
      "sensebox_logger_ble_value_pm1",
      "sensebox_logger_ble_value_pm25",
      "sensebox_logger_ble_value_pm4",
      "sensebox_logger_ble_value_pm10",
    ],
  },
  acceleration: {
    uuid: "B944AF10F4954560968F2F0D18CAB522",
    label: "sensebox_logger_ble_acceleration",
    values: [
      "sensebox_logger_ble_value_x",
      "sensebox_logger_ble_value_y",
      "sensebox_logger_ble_value_z",
    ],
  },
  distance: {
    uuid: "B3491B60C0F34306A30D49C91F37A62B",
    label: "sensebox_logger_ble_distance",
    values: ["sensebox_logger_ble_value_distance"],
  },
  distanceRight: {
    uuid: "B3491B60C0F34306A30D49C91F37A62C",
    label: "sensebox_logger_ble_distance_right",
    values: ["sensebox_logger_ble_value_distance"],
  },
  overtaking: {
    uuid: "FC01C6882C444965AE18373AF9FED18D",
    label: "sensebox_logger_ble_overtaking",
    values: [
      "sensebox_logger_ble_value_overtaking_car",
      "sensebox_logger_ble_value_overtaking_bike",
    ],
  },
  surfaceClassification: {
    uuid: "B944AF10F4954560968F2F0D18CAB521",
    label: "sensebox_logger_ble_surface",
    values: [
      "sensebox_logger_ble_value_asphalt",
      "sensebox_logger_ble_value_compacted",
      "sensebox_logger_ble_value_paving",
      "sensebox_logger_ble_value_sett",
      "sensebox_logger_ble_value_standing",
    ],
  },
  surfaceAnomaly: {
    uuid: "B944AF10F4954560968F2F0D18CAB523",
    label: "sensebox_logger_ble_anomaly",
    values: ["sensebox_logger_ble_value_anomaly"],
  },
  battery: {
    uuid: "2A19",
    label: "sensebox_logger_ble_battery",
    values: ["sensebox_logger_ble_value_battery"],
  },
};

export const SENSEBOX_LOGGER_DEFAULT_PHENOMENON = "temperature";

export const getSenseboxLoggerPhenomenon = (key) =>
  SENSEBOX_LOGGER_PHENOMENA[key] ||
  SENSEBOX_LOGGER_PHENOMENA[SENSEBOX_LOGGER_DEFAULT_PHENOMENON];

/**
 * The SenseBoxBLE library refuses local names longer than 32 bytes and a BLE
 * scan response only has room for 29 bytes of name. The senseBox:bike
 * firmware uses names of 28 bytes, which are known to work.
 */
export const SENSEBOX_LOGGER_MAX_NAME_BYTES = 28;

/**
 * The senseBox app (sensebox-bike-flutter) only lists devices whose name
 * starts with this prefix (case-sensitive), so the block keeps it fixed at the
 * start of the device name field.
 */
export const SENSEBOX_LOGGER_NAME_PREFIX = "senseBox";

export const SENSEBOX_LOGGER_DEFAULT_NAME = "senseBox:logger";

/**
 * Makes a valid BLE device name: it always starts with the prefix, contains
 * no characters that would break the generated string, and fits into
 * SENSEBOX_LOGGER_MAX_NAME_BYTES bytes (UTF-8).
 */
export const normalizeSenseboxLoggerDeviceName = (name) => {
  let rest = String(name ?? "").replace(/[\\"]/g, "");
  if (rest.startsWith(SENSEBOX_LOGGER_NAME_PREFIX)) {
    rest = rest.slice(SENSEBOX_LOGGER_NAME_PREFIX.length);
  }
  const encoder = new TextEncoder();
  let result = SENSEBOX_LOGGER_NAME_PREFIX;
  for (const char of rest) {
    if (encoder.encode(result + char).length > SENSEBOX_LOGGER_MAX_NAME_BYTES) {
      break;
    }
    result += char;
  }
  return result;
};

/** Name of the global variable holding the characteristic handle. */
export const getSenseboxLoggerCharacteristicVar = (key) =>
  `loggerCharacteristic_${key}`;
