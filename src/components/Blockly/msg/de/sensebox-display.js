export const DISPLAY = {
  /**
   * Display
   */

  senseBox_display_beginDisplay: "Display initialisieren",
  senseBox_display_beginDisplay_tooltip: `Initialisiert das Display. Dieser Block muss im Setup() verwendet werden. 

**Anschluss:** I2C
`,

  senseBox_display_clearDisplay_tooltip:
    "Löscht die Anzeige auf dem Display. Sollte immer zu Begin oder am Ende der Endlosschleife aufgerufen werden.",
  senseBox_display_clearDisplay: "Display löschen",
  senseBox_display_printDisplay: "Schreibe Text/Zahl",
  senseBox_display_printDisplay_tooltip:
    "Zeigt eine Zahl/Text auf dem Display an. Über die X- und Y-Koordinaten kann die Position auf dem Display bestimmt werden. Die Schriftgröße lässt sich in ganzzahligen Werten zwischen 1 und 4 einstellen. Das Display hat eine Auflösung von 128x64 Pixeln (X- und Y-Achse)",
  senseBox_display_printDisplay_x: "x-Koordinate",
  senseBox_display_printDisplay_y: "y-Koordinate",
  senseBox_display_printDisplay_value: "Wert",
  senseBox_display_setSize: "Schriftgröße",
  senseBox_display_setSize_tip:
    "Ändere die Schriftgröße auf einen Wert zwischen 1 und 10.",
  senseBox_display_color: "Schriftfarbe",
  senseBox_display_white: "Weiß",
  senseBox_display_black: "Schwarz",
  sensebox_display_show: "Zeige auf dem Display",
  sensebox_display_show_tip:
    "Zeigt den Nachfolgenden Inhalt auf dem Bildschirm",
  senseBox_dipslay_plotTitle: "Titel",
  senseBox_display_plotDisplay: "Zeichne Diagramm",
  senseBox_display_plotXLabel: "X-Achsen Beschriftung",
  senseBox_display_plotYLabel: "Y-Achsen Beschriftung",
  senseBox_display_plotXRange1: "X-Wertebereich Anfang",
  senseBox_display_plotXRange2: "X-Wertebereich Ende",
  senseBox_display_plotYRange1: "Y-Wertebereich Anfang",
  senseBox_display_plotYRange2: "Y-Wertebereich Ende",
  senseBox_display_plotXTick: "X-Linienabstand",
  senseBox_display_plotYTick: "Y-Linienabstand",
  senseBox_display_plotTimeFrame: "Zeitabschnitt",
  sensebox_display_roboeyes: "Zeichne Augen",
  sensebox_display_roboeyes_position: "Position",
  sensebox_display_roboeyes_emotion: "Emotion",
  sensebox_display_roboeyes_default: "neutral",
  sensebox_display_roboeyes_happy: "glücklich",
  sensebox_display_roboeyes_tired: "müde",
  sensebox_display_roboeyes_angry: "wütend",
  sensebox_display_roboeyes_blink: "blinzeln",
  sensebox_display_roboeyes_position_top_left: "oben links",
  sensebox_display_roboeyes_position_top_right: "oben rechts",
  sensebox_display_roboeyes_position_bottom_left: "unten links",
  sensebox_display_roboeyes_position_bottom_right: "unten rechts",
  sensebox_display_roboeyes_position_center: "mittig",
  sensebox_display_roboeyes_position_left: "links",
  sensebox_display_roboeyes_position_right: "rechts",
  sensebox_display_roboeyes_position_top: "oben",
  sensebox_display_roboeyes_position_bottom: "unten",
  senseBox_display_roboeyes_tooltip:
    "Mit diesem Block können Augen auf dem Display angezeigt werden.",
  sensebox_display_fillCircle: "Zeichne Punkt",
  sensebox_display_fillCircle_radius: "Radius",
  senseBox_display_fillCircle_tooltip:
    "Mit diesem Block kann ein Punkt auf dem Display angezeigt werden. Über die Koordinaten kannst du den Punkt auf dem Display platzieren und mithilfe des Radius die Größe bestimmen.",
  sensebox_display_drawRectangle: "Zeichne Rechteck",
  sensebox_display_drawRectangle_width: "Breite",
  sensebox_display_drawRectangle_height: "Höhe",
  senseBox_display_drawRectangle_tooltip:
    "Dieser Block zeichnet ein Rechteck auf das Display. Mit den X- und Y-Koordinaten wird die Position der oberen linken Ecke des Rechtecks auf dem Display bestimmt. Die Höhe und Breite wird in Pixeln angegeben und mit der Checkbox 'Ausgefüllt' kann ausgewählt werden ob das Rechteck ausgefüllt oder nur als Rahmen angezeigt wird.",
  senseBox_display_filled: "Ausgefüllt",
  senseBox_display_fastPrint_show: "Zeige Messwerte",
  senseBox_display_fastPrint_title: "Titel",
  senseBox_display_fastPrint_value: "Messwert",
  senseBox_display_fastPrint_dimension: "Einheit",
  sensebox_display_fastPrint_tooltip:
    "Zeigt zwei Messwerte auf dem Display an. Wähle eine Überschrift für jeden Messwert und gib die Einheit an.",
  senseBox_display_image: "Zeichne Bild",
  senseBox_display_image_tooltip:
    "Mit diesem Block kannst du ein Kamerabild auf dem Display anzeigen.",
  senseBox_display_helpurl: "https://docs.sensebox.de/blockly/blockly-display/",
  /**
   * Display designer
   */
  sensebox_display_designer: "Display-Design",
  sensebox_display_designer_open: "Design bearbeiten…",
  sensebox_display_designer_clear: "Display vorher leeren",
  sensebox_display_designer_tooltip:
    "Gestalte die Anzeige im Display-Designer: Zeichne Linien, Rechtecke, Kreise und Texte. Platzhalter für Werte, Balken und Akkustand werden zu Eingängen am Block, an die du z. B. Messwerte hängen kannst. Lege den Block in „Zeige auf dem Display“.",
  sensebox_display_designer_title: "Display-Designer",
  sensebox_display_designer_hint:
    "Füge mit + Elemente hinzu und verschiebe sie direkt im Display. Klicke auf einen ausgewählten Text, um direkt im Display zu tippen. Doppelklick auf andere Elemente öffnet ihre Einstellungen.",
  sensebox_display_designer_canvas: "Display-Zeichenfläche",
  sensebox_display_designer_canvas_hint:
    "Pfeiltasten verschieben das ausgewählte Element (mit Umschalt um 8 Pixel), Entf löscht es.",
  sensebox_display_designer_grid: "Raster",
  sensebox_display_designer_invert: "Invertieren",
  sensebox_display_designer_invert_tip:
    "Weißer Hintergrund, schwarze Schrift und Formen",
  sensebox_display_designer_elements: "Elemente",
  sensebox_display_designer_no_elements:
    "Noch nichts auf dem Display. Füge oben mit + etwas hinzu.",
  sensebox_display_designer_placeholder_input: "Eingang am Block",
  sensebox_display_designer_clear_all: "Alles löschen",
  sensebox_display_designer_cancel: "Abbrechen",
  sensebox_display_designer_save: "Übernehmen",
  sensebox_display_designer_front: "Nach vorne",
  sensebox_display_designer_back: "Nach hinten",
  sensebox_display_designer_duplicate: "Duplizieren",
  sensebox_display_designer_delete: "Löschen",
  sensebox_display_designer_settings: "Einstellungen",
  sensebox_display_designer_edit_text: "Text ändern",
  sensebox_display_designer_click_to_edit: "Klicken zum Ändern",
  sensebox_display_designer_size_smaller: "Kleinere Schrift",
  sensebox_display_designer_size_larger: "Größere Schrift",
  sensebox_display_designer_add_text: "Text",
  sensebox_display_designer_add_value: "Messwert",
  sensebox_display_designer_add_bar: "Balken",
  sensebox_display_designer_add_battery: "Akku",
  sensebox_display_designer_add_line: "Linie",
  sensebox_display_designer_add_rect: "Rechteck",
  sensebox_display_designer_add_circle: "Kreis",
  sensebox_display_designer_add_text_tip: "Einen festen Text hinzufügen",
  sensebox_display_designer_add_value_tip:
    "Platzhalter für einen Wert – am Block entsteht ein Eingang, z. B. für einen Messwert",
  sensebox_display_designer_add_bar_tip:
    "Balken, der einen Wert anzeigt – am Block entsteht ein Eingang",
  sensebox_display_designer_add_battery_tip:
    "Akkustand-Symbol – am Block entsteht ein Eingang",
  sensebox_display_designer_add_line_tip: "Eine Linie hinzufügen",
  sensebox_display_designer_add_rect_tip: "Ein Rechteck hinzufügen",
  sensebox_display_designer_add_circle_tip: "Einen Kreis hinzufügen",
  sensebox_display_designer_prop_text: "Text",
  sensebox_display_designer_prop_name: "Name",
  sensebox_display_designer_prop_name_hint: "Steht am Eingang des Blocks",
  sensebox_display_designer_prop_sample: "Beispielwert",
  sensebox_display_designer_prop_sample_hint:
    "Nur für die Vorschau – auf dem Display steht der echte Wert",
  sensebox_display_designer_prop_min: "Minimum",
  sensebox_display_designer_prop_max: "Maximum",
  sensebox_display_designer_prop_filled: "Ausgefüllt",
  sensebox_display_designer_text_default: "Text",
  sensebox_display_designer_value_default: "Wert %1",
  sensebox_display_designer_bar_default: "Balken %1",
  sensebox_display_designer_battery_default: "Akku %1",
};
