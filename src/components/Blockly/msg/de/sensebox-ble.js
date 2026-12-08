export const BLE = {
  /**
   * Phyphox Blöcke
   */
  sensebox_phyphox_init: "Initialisiere Phyphox Gerät mit Namen:",
  sensebox_phyphox_createExperiment: "Erstelle Experiment",
  sensebox_phyphox_experimentName: "Name des Experiments",
  sensebox_phyphox_experimentTitle: "Titel",
  sensebox_phyphox_experimentCategory: "Kategorie",
  sensebox_phyphox_experimentDescription: "Beschreibung",
  sensebox_phyphox_experiment_description: "Kurze Beschreibung des Experiments",
  sensebox_phyphox_writeValues: "Sende Werte",
  sensebox_phyphox_createView: "Mit Graphen:",
  sensebox_phyphox_createGraph: "Erstelle Graph",
  sensebox_phyphox_graphLabel: "",
  sensebox_phyphox_unitx: "Einheit x-Achse",
  sensebox_phyphox_unity: "Einheit y-Achse",
  sensebox_phyphox_labelx: "Beschriftung x-Achse",
  sensebox_phyphox_labely: "Beschriftung y-Achse",
  sensebox_phyphox_channel0: "Wert x-Achse",
  sensebox_phyphox_channel1: "Wert y-Achse",
  sensebox_phyphox_style_dots: "Punkte",
  sensebox_phyphox_style_line: "Linie",
  sensebox_phyphox_timestamp: "Zeitstempel",
  sensebox_phyphox_channel: "Kanal",
  sensebox_phyphox_sendchannel: "sende an Kanal:",
  sensebox_phyphox_graphStyle: "Stil",

  sensebox_phyphox_init_tooltip:
    "Initialisere das Bluetooth Bee. Stecke diese auf dem Steckplatz **XBEE1**. Gib dem Phyphox Messgerät einen eindeutigen Namen, damit du dieses in der App wiederfindest",
  sensebox_phyphox_experiment_tooltip:
    "Erstelle ein Experiment und vergib einen eindeutigen Namen und eine kurze Beschreibung. Füge bis zu 5 verschiedene Graphen in der Ansicht hinzu. ",
  sensebox_phyphox_graph_tooltip:
    "Erstellt einen neuen Graph für das Experiment. Gibt die Einheit und Beschriftung für die Achsen an und wähle den Stil der Visualisuerng der Messwerte. Füge an die Schnittstellen für die Werte der X- und Y-Achse den Kanal an auf dem die Messwerte später gesendet werden. Möchtest du einen Zeitstempel über die Phyphox App erstellen lassen verbinde den Block *Zeitstempel*",
  sensebox_phyphox_timestamp_tooltip:
    "Verwende diesen Block, um einen Zeitstempel über die Phyphox App erstellen zu lassen",
  sensebox_phyphox_sendchannel_tooltip:
    "Sendet einen Messwert an den ausgewählten Kanal",
  sensebox_phyphox_experiment_send_tooltip:
    "Sendet die Messwerte an die Phyphox App",

  /**
   * senseBox:logger BLE
   */
  sensebox_logger_ble_init: "Starte senseBox:logger Bluetooth",
  sensebox_logger_ble_devicename: "Gerätename",
  sensebox_logger_ble_init_tooltip:
    "Startet Bluetooth, damit sich die senseBox:logger App mit deiner senseBox MCU-S2 verbinden kann. Die App zeigt das Gerät unter seinem Gerätenamen an. Der Name muss mit *senseBox* beginnen, damit die App das Gerät findet, und darf höchstens 28 Zeichen lang sein. Füge diesen Block in *Setup()* ein.",
  sensebox_logger_ble_send: "Sende an senseBox:logger App",
  sensebox_logger_ble_send_tooltip:
    "Sendet alle Phänomene, die in diesem Block stecken, an die senseBox:logger App. Benötigt den Block *Starte senseBox:logger Bluetooth*.",
  sensebox_logger_ble_phenomenon: "Phänomen:",
  sensebox_logger_ble_phenomenon_tooltip:
    "Messwerte deiner eigenen Sensoren, die als ausgewähltes Phänomen an die senseBox:logger App gesendet werden. Einige Phänomene bestehen aus mehreren Werten (z. B. Feinstaub: PM1, PM2.5, PM4 und PM10), die immer gemeinsam gesendet werden. Füge diesen Block in den Block *Sende an senseBox:logger App* ein.",
  sensebox_logger_ble_missing_init:
    "Füge den Block *Starte senseBox:logger Bluetooth* in Setup() ein, damit die Werte gesendet werden.",
  sensebox_logger_ble_missing_prefix:
    "Der Gerätename muss mit *senseBox* beginnen, sonst findet die senseBox:logger App dein Gerät nicht.",
  sensebox_logger_ble_missing_send:
    "Füge diesen Block in den Block *Sende an senseBox:logger App* ein.",
  sensebox_logger_ble_helpurl:
    "https://github.com/sensebox/senseBox-bike-Arduino",
  sensebox_logger_ble_temperature: "Temperatur",
  sensebox_logger_ble_humidity: "rel. Luftfeuchtigkeit",
  sensebox_logger_ble_finedust: "Feinstaub",
  sensebox_logger_ble_acceleration: "Beschleunigung",
  sensebox_logger_ble_distance: "Abstand links",
  sensebox_logger_ble_distance_right: "Abstand rechts",
  sensebox_logger_ble_overtaking: "Überholvorgang",
  sensebox_logger_ble_surface: "Oberflächenklassifikation",
  sensebox_logger_ble_anomaly: "Oberflächenanomalie",
  sensebox_logger_ble_battery: "Akkustand",
  sensebox_logger_ble_value_temperature: "Temperatur in °C",
  sensebox_logger_ble_value_humidity: "rel. Luftfeuchtigkeit in %",
  sensebox_logger_ble_value_pm1: "PM1 in µg/m³",
  sensebox_logger_ble_value_pm25: "PM2.5 in µg/m³",
  sensebox_logger_ble_value_pm4: "PM4 in µg/m³",
  sensebox_logger_ble_value_pm10: "PM10 in µg/m³",
  sensebox_logger_ble_value_x: "X",
  sensebox_logger_ble_value_y: "Y",
  sensebox_logger_ble_value_z: "Z",
  sensebox_logger_ble_value_distance: "Abstand in cm",
  sensebox_logger_ble_value_overtaking_car: "Wahrscheinlichkeit Auto",
  sensebox_logger_ble_value_overtaking_bike: "Wahrscheinlichkeit Fahrrad",
  sensebox_logger_ble_value_asphalt: "Asphalt",
  sensebox_logger_ble_value_compacted: "verdichtet",
  sensebox_logger_ble_value_paving: "Pflaster",
  sensebox_logger_ble_value_sett: "Kopfsteinpflaster",
  sensebox_logger_ble_value_standing: "stehend",
  sensebox_logger_ble_value_anomaly: "Anomalie",
  sensebox_logger_ble_value_battery: "Akkustand in %",
};
