/**
 * Boards that can be selected in the app (device selection, settings, navbar,
 * tutorial builder).
 * `value` is the identifier stored in redux / sessionStorage / tutorial steps.
 * `alt` is used as image alt text (also relied on by Cypress tests).
 * `descriptionKey` points to a Blockly.Msg entry with a short description.
 * Primary boards come first.
 */
export const BOARD_OPTIONS = [
  {
    value: "MCU-S2",
    alt: "Sensebox ESP",
    label: "senseBox MCU S2 (ESP32-S2)",
    src: "/media/hardware/blockly_esp.png",
    descriptionKey: "deviceselection_desc_esp",
  },
  {
    value: "MCU-EYE",
    alt: "Sensebox ESP32S3",
    label: "senseBox MCU Eye",
    src: "/media/hardware/blockly_eye.png",
    descriptionKey: "deviceselection_desc_eye",
  },
  {
    value: "MCU",
    alt: "Sensebox MCU",
    label: "senseBox MCU",
    src: "/media/hardware/blockly_mcu.png",
    descriptionKey: "deviceselection_desc_mcu",
  },
];

export const getBoardLabel = (value) =>
  BOARD_OPTIONS.find((b) => b.value === value?.toUpperCase?.())?.label || value;
