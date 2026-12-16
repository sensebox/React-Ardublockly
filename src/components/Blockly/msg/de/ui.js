// src/components/Blockly/msg/de/ui.js
export const UI = {
  // Variable creation dialog
  typed_variable_title: "Variable erstellen",
  typed_variable_intro:
    "Eine Variable speichert einen Wert, den du in deinem Programm verwenden und verändern kannst.",
  typed_variable_name: "Name der Variable",
  typed_variable_placeholder: "z. B. temperatur",
  typed_variable_hint:
    "Wähle einen Namen, der beschreibt, was du speichern möchtest.",
  typed_variable_type: "Was möchtest du speichern?",
  typed_variable_typeHint:
    "Wähle den passenden Datentyp. Für einen Zähler eignet sich eine ganze Zahl.",
  typed_variable_create: "Variable erstellen",
  typed_variable_cancel: "Abbrechen",
  typed_variable_close: "Schließen",
  typed_variable_invalid: "Bitte gib einen gültigen Namen ein.",
  typed_variable_duplicate:
    "Eine Variable mit diesem Namen existiert bereits. Wähle einen anderen Namen.",
  typed_variable_int_label: "Ganze Zahl",
  typed_variable_int_example: "Zum Zählen, z. B. 0, 1, 42",
  typed_variable_long_label: "Große ganze Zahl",
  typed_variable_long_example: "Für große Werte, z. B. 1000000",
  typed_variable_float_label: "Kommazahl",
  typed_variable_float_example: "Für Messwerte, z. B. 21,5",
  typed_variable_String_label: "Text",
  typed_variable_String_example: "Für Wörter und Sätze, z. B. Hallo",
  typed_variable_char_label: "Einzelnes Zeichen",
  typed_variable_char_example: "Ein Buchstabe oder Symbol, z. B. A",
  typed_variable_boolean_label: "Wahr oder falsch",
  typed_variable_boolean_example: "Für Zustände, z. B. Licht an oder aus",
  typed_variable_bitmap_label: "Bild",
  typed_variable_bitmap_example: "Für ein Pixelbild auf dem Display",

  /**
   * Toolbox
   */
  toolbox_sensors: "Sensoren",
  toolbox_search: "Suche",
  toolbox_search_placeholder: "Blöcke suchen",
  toolbox_search_hint: "Gib mindestens 3 Zeichen ein, um Blöcke zu suchen",
  toolbox_search_no_results: "Keine passenden Blöcke gefunden",
  toolbox_logic: "Logik",
  toolbox_loops: "Schleifen",
  toolbox_math: "Mathematik",
  toolbox_io: "Eingang/Ausgang",
  toolbox_time: "Zeit",
  toolbox_time_control: "Zeitsteuerung",
  toolbox_rtc: "RTC",
  toolbox_ntp: "NTP",
  toolbox_functions: "Funktionen",
  my_toolbox_functions: "Eigene Funktionen",
  toolbox_variables: "Variablen",
  toolbox_serial: "Seriell",
  toolbox_advanced: "Erweitert",
  toolbox_motors: "Motoren",
  toolbox_label_externalRTC: "Externe RTC",
  toolbox_label_internalRTC: "Interne RTC",
  toolbox_label_led_matrix: "LED-Matrix",
  toolbox_label_led_ws2812: "RGB-LED",
  toolbox_label_edu_s2_sensors: "✓ In der senseBox:edu S2 enthalten",
  toolbox_label_edu_sensors: "✓ In der senseBox:edu enthalten",
  toolbox_label_other_sensors: "Weitere Sensoren",
  variable_NUMBER: "Zahl (int)",
  variable_SHORT_NUMBER: "char",
  variable_LONG: "große Zahl (long)",
  variable_DECIMAL: "Kommazahl (float)",
  variable_BITMAP: "Bitmap (LED-Matrix)",
  variables_TEXT: "Text (string)",
  variables_ARRAY: "Array (array)",
  variables_CHARACTER: "Buchstabe (char)",
  variables_BOOLEAN: "Boolean (boolean)",
  variables_NULL: "void (void)",
  variables_UNDEF: "undefined",
  variables_set: "Schreibe",
  variables_to: "",
  toolbox_internet_and_comms: "Datenübertragung",
  toolbox_ai: "KI",
  ai_upload_model: "Trainiertes Modell hochladen",
  ai_classify: "Klassifiziere",
  ai_no_model_uploaded: "Kein Modell hochgeladen",
  ai_model_uploaded: "Modell geladen",

  /**
   * Tooltips
   *
   */

  tooltip_compile_code: "Code kompilieren",
  tooltip_save_blocks: "Blöcke speichern",
  tooltip_open_blocks: "Blöcke öffnen",
  tooltip_screenshot: "Screenshot erstellen",
  tooltip_clear_workspace: "Workspace zurücksetzen",
  tooltip_share_blocks: "Blöcke teilen",
  tooltip_show_code: "Code anzeigen",
  tooltip_hide_code: "Code ausblenden",
  tooltip_resize_code:
    "Ziehen, um die Breite anzupassen. Doppelklick setzt sie zurück.",
  tooltip_delete_project: "Projekt löschen",
  tooltip_project_name: "Name des Projektes",
  tooltip_download_project: "Projekt herunterladen",
  tooltip_open_project: "Projekt öffnen",
  tooltip_update_project: "Projekt aktualisieren",
  tooltip_save_project: "Projekt speichern",
  tooltip_create_project: "Projekt erstellen",
  tooltip_share_project: "Projekt teilen",
  tooltip_reset_workspace: "Workspace zurücksetzen",
  tooltip_copy_link: "Link kopieren",
  tooltip_trashcan_hide: "gelöschte Blöcke ausblenden",
  tooltip_trashcan_delete: "Blöcke endgültig löschen",
  tooltip_project_title: "Titel des Projektes",
  tooltip_check_solution: "Lösung kontrollieren",
  tooltip_undo: "Rückgängig machen (Strg+Z)",
  tooltip_copy_code: "Code in die Zwischenablage kopieren",
  tooltip_statistics_current: "Anzahl aktueller Blöcke",
  tooltip_statistics_new: "Anzahl neuer Blöcke",
  tooltip_statistics_changed: "Anzahl veränderter Blöcke",
  tooltip_statistics_moved: "Anzahl bewegter Blöcke",
  tooltip_statistics_deleted: "Anzahl gelöschter Blöcke",
  tooltip_statistics_remaining: "Verbleibende Blöcke",
  tooltip_statistics_show: "Statistiken anzeigen",
  tooltip_start_tour: "Tour starten",
  /**
   * Messages
   *
   */

  messages_delete_project_failed:
    "Fehler beim Löschen des Projektes. Versuche es noch einmal.",
  messages_reset_workspace_success:
    "Das Projekt wurde erfolgreich zurückgesetzt",
  messages_PROJECT_UPDATE_SUCCESS:
    "Das Projekt wurde erfolgreich aktualisiert.",
  messages_GALLERY_UPDATE_SUCCESS:
    "Das Galerie-Projekt wurde erfolgreich aktualisiert.",
  messages_PROJECT_UPDATE_FAIL:
    "Fehler beim Aktualisieren des Projektes. Versuche es noch einmal.",
  messages_GALLERY_UPDATE_FAIL:
    "Fehler beim Aktualisieren des Galerie-Projektes. Versuche es noch einmal.",
  messages_PROJECT_SAVE_SUCCESS: "Das Projekt wurde erfolgreich gespeichert.",
  messages_gallery_save_fail_1: "Fehler beim Speichern des ",
  messages_gallery_save_fail_2: "Projektes. Versuche es noch einmal.",
  messages_SHARE_SUCCESS: "Programm teilen",
  messages_SHARE_FAIL:
    "Fehler beim Erstellen eines Links zum Teilen deines Programmes. Versuche es noch einmal.",
  messages_copylink_success: "Link erfolgreich in Zwischenablage gespeichert.",
  messages_rename_success_01: "Das Projekt wurde erfolgreich in ",
  messages_rename_success_02: "umbenannt.",
  messages_newblockly_head:
    "Willkommen zur neuen senseBox Lern- und Programmierumgebung",
  messages_newblockly_text:
    "Nach einer Testphase kann die neue senseBox Lern- und Programmierumgebung verwendet werden. Wenn Sie weiterhin Fehler finden, melden Sie diesen bitte in unserem [Forum](https://forum.sensebox.de/t/neue-blockly-version-beta-test-und-feedback/1176). Eine Übersicht über alle neuen Funktionen finden Sie [hier](/news)",
  messages_GET_TUTORIAL_FAIL: "Zurück zur Tutorials-Übersicht",
  messages_LOGIN_FAIL: "Der Benutzername oder das Passwort ist nicht korrekt.",
  messages_copy_code: "Code wurde in die Zwischenablage kopiert",
  messages_reserve_word:
    "ist ein reserviertes Wort und kann nicht als Variablenname verwendet werden",
  messages_invalid_variable_name:
    "Der Variablenname ist ungültig. Verwende nur Buchstaben, Zahlen und Unterstriche.",

  /**
   * Custom Functions Messages
   */
  custom_function_define_tooltip:
    "Definiere eine eigene Funktion mit Parametern",
  custom_function_empty_name_warning: "Funktionsname darf nicht leer sein",
  custom_function_invalid_name_warning:
    "Funktionsname muss mit Buchstaben beginnen und darf nur Buchstaben, Zahlen und _ enthalten",
  custom_function_not_found_warning: "Funktion nicht gefunden",
  custom_function_call_tooltip: "Rufe eine definierte Funktion auf",
  custom_function_call_expression_tooltip:
    "Verwende den Rückgabewert einer Funktion",
  custom_function_no_return_warning:
    "hat keinen Rückgabewert! Verwende den normalen Funktionsaufruf-Block.",
  custom_function_parameter_get_tooltip: "Verwende einen Funktionsparameter",

  /**
   * Tablet Dialog
   */

  tabletDialog_headline: "Tablet Modus ist aktiviert!",
  tabletDialog_text:
    "Der Tablet Modus wurde aktiviert. Du kannst nun Programmcodes über die senseBox Connect App auf deine senseBox kopieren. Der Tablet Modus kann in den Einstellungen deaktiviert werden",
  tabletDialog_more:
    "Weitere Informationen und den Link zum Download der App findest du unter: ",

  /**
   * Reset Dialog
   */

  resetDialog_headline: "Workspace zurücksetzen?",
  resetDialog_text:
    "Möchtest du wirklich die Workspace zurücksetzen? Hierbei werden alle Blöcke gelöscht!",
  reset_text: "Zurücksetzen",
  /**
   * Share Dialog
   */

  sharedialog_headline: "Dein Link wurde erstellt.",
  sharedialog_text: "Über den folgenden Link kannst du dein Programm teilen.",

  /**
   * Project rename Dialog
   */

  renamedialog_headline: "Projekt benennen",
  renamedialog_text:
    "Bitte gib einen Namen für das Projekt ein und bestätige diesen mit einem Klick auf 'Bestätigen'.",

  /**
   * Compile Dialog
   *
   */

  compiledialog_headline: "Fehler",
  compiledialog_text:
    "Beim kompilieren ist ein Fehler aufgetreten. Überprüfe deine Blöcke und versuche es erneut",
  compile_animation_downloads: "Downloads",
  compile_animation_downloading: "Wird heruntergeladen...",
  compile_animation_downloadComplete: "Herunterladen abgeschlossen",
  compile_animation_fileName: "sketch.bin",
  dragdrop_icon_quickAccess: "Schnellzugriff",
  dragdrop_icon_desktop: "Desktop",
  dragdrop_icon_downloads: "Downloads",
  dragdrop_icon_documents: "Dokumente",
  dragdrop_icon_pictures: "Bilder",
  dragdrop_icon_sensebox: "SENSEBOX (E:)",
  dragdrop_icon_fileName: "sketch.bin",
  /**
   * File Upload Dialog
   */

  warning_file_board:
    "Der ausgewählte Boardtyp unterscheidet sich von dem Boardtyp des geladenen Projekts. Möglicherweise funktioniert das Projekt nicht wie erwartet.",
  dialog_confirm:
    "Möchtest du das Projekt aus der XML-Datei wirklich einfügen? Alle aktuellen Blöcke werden gelöscht.",
  warning_old_xml_file:
    "Die XML-Datei wurde mit einer älteren Version von Blockly erstellt. Standardmäßig wird das Board auf 'senseBox MCU' gesetzt.",

  /** Open Project */
  dialog_title: "Blöcke öffnen",
  no_blocks_found_title: "Keine Blöcke",
  no_blocks_found_text:
    "Es wurden keine Blöcke detektiert. Bitte überprüfe den XML-Code und versuche es erneut.",
  xml_loaded: "Das Projekt aus der XML-Datei wurde erfolgreich eingefügt.",
  no_valid_data_type_title: "Unzulässiger Dateityp",
  no_valid_data_type_text:
    "Die übergebene Datei entsprach nicht dem geforderten Format. Es sind nur XML-Dateien zulässig.",
  no_valid_xml_title: "Ungültige XML",
  no_valid_xml_text:
    "Die XML-Datei konnte nicht in Blöcke zerlegt werden. Bitte überprüfe den XML-Code und versuche es erneut.",
  /**
   * Buttons
   *
   */

  button_cancel: "Abbrechen",

  /**
   * Workspace Tabs
   */
  tabs_label: "Workspaces",
  tabs_new: "Neuer Workspace",
  tabs_close: "Workspace schließen",
  tabs_close_headline: "Workspace schließen?",
  tabs_close_confirm:
    "Der Workspace wird geschlossen und das Programm darin gelöscht. Speichere oder lade es vorher herunter, wenn du es behalten möchtest.",
  tabs_close_button: "Schließen",
  tabs_rename: "Doppelklick oder F2 zum Umbenennen, ziehen zum Verschieben",
  tabs_rename_button: "Umbenennen",
  tabs_rename_input: "Name des Workspaces",
  tabs_duplicate: "Duplizieren",
  tabs_copy_suffix: "(Kopie)",
  tabs_close_all: "Alle schließen",
  tabs_close_all_headline: "Alle Workspaces schließen?",
  tabs_close_all_confirm:
    "Alle Workspaces werden geschlossen und die Programme darin gelöscht. Danach ist ein neuer, leerer Workspace geöffnet. Speichere oder lade Programme vorher herunter, wenn du sie behalten möchtest.",
  tabs_limit_reached: "Du kannst höchstens 10 Workspaces gleichzeitig öffnen.",
  button_close: "Schließen",
  button_save: "Speichern",
  button_accept: "Bestätigen",
  button_compile: "Kompilieren",
  button_create_variableCreate: "Erstelle Variable",
  button_back: "Zurück",
  button_next: "nächster Schritt",
  button_tutorial_overview: "Tutorial Übersicht",
  tutorial_reset_answers: "Tutorialfortschritt zurücksetzen",
  button_login: "Anmelden",
  button_createVariable: "Variable erstellen",

  /**
   *
   */

  filename: "Dateiname",
  projectname: "Projektname",

  /**
   * Settings
   */
  settings_head: "Einstellungen",
  settings_language: "Sprache",
  settings_language_text:
    "Auswahl der Sprache gilt für die gesamte Anwendung. Es kann zwischen Deutsch und Englisch unterschieden werden.",
  settings_language_de: "Deutsch",
  settings_language_en: "Englisch",
  settings_renderer: "Renderer",
  settings_renderer_text:
    "Der eingestellte Renderer bestimmt das Aussehen der Blöcke. Es kann zwischen 'Thrasos' und 'Zelos' gewählt werden, wobei 'Zelos' insbesondere für eine Touch-Anwendung geeignet ist.",
  settings_statistics: "Statistiken",
  settings_statistics_text:
    "Die Anzeige von Statistiken zur Nutzung der Blöcke oberhalb der Arbeitsfläche kann ein- oder ausgeblendet werden.",
  settings_statistics_on: "An",
  settings_statistics_off: "Aus",
  settings_ota_head: "Tablet Modus",
  settings_ota_text:
    "Der Tablet Modus deaktiviert die Code anzeige und aktiviert die Möglichkeit den Programmcode über die senseBox Connect App zu übertragen. Weitere Informationen dazu findest du unter: ",
  settings_ota_on: "Aktiviert",
  settings_ota_off: "Deaktiviert",
  settings_sounds: "Töne",
  settings_sounds_text:
    "Aktiviere oder Deaktiviere Töne beim hinzufügen und löschen von Blöcken. Standardmäßig deaktiviert",
  settings_board: "Board",
  settings_board_text: "Wähle dein verwendetes Board aus",
  settings_compiler: "Compiler URL",
  settings_compiler_text:
    "Geben die URL des Compilers ein, den du verwenden möchten. Die Standard-URL ist: https://compiler.sensebox.de",
  settings_compiler_helperText:
    "Die URL muss mit https:// oder http:// beginnen",
  settings_compiler_readOnly: "Compiler URL ändern",

  /**
   * 404
   */

  notfound_head: "Die von Ihnen angeforderte Seite kann nicht gefunden werden.",
  notfound_text:
    "Die gesuchte Seite wurde möglicherweise entfernt, ihr Name wurde geändert oder sie ist vorübergehend nicht verfügbar.",

  /**
   * Labels
   */

  labels_donotshowagain: "Dialog nicht mehr anzeigen",
  labels_here: "hier",
  labels_username: "E-Mail oder Nutzername",
  labels_password: "Passwort",

  /**
   * Tutorials
   */
  tutorials_home_head: "Tutorial-Übersicht",
  tutorials_assessment_task: "Aufgabe",
  tutorials_hardware_head: "Für die Umsetzung benötigst du folgende Hardware:",
  tutorials_hardware_moreInformation:
    "Weitere Informationen zur Hardware-Komponente findest du",
  tutorials_hardware_here: "hier",
  tutorials_requirements:
    "Bevor du mit diesem Tutorial fortfährst solltest du folgende Tutorials erfolgreich abgeschlossen haben:",
  tutorials_solution_submit: "Lösung einreichen",
  tutorials_solution_no_code: "Es konnte kein Blockly-Code geladen werden.",
  tutorials_solution_success_title: "Sehr gut!",
  tutorials_solution_error_title: "Da fehlt noch was…",
  tutorials_solution_show_help: "Hilfe anzeigen",
  tutorials_solution_analysis: "Analyse:",
  tutorials_solution_compile_hint:
    "Du kannst den Programmcode jetzt kompilieren und live auf deiner senseBox testen!",
  tutorials_criteria_default_title: "Deine Bewertungskriterien",
  tutorials_criteria_subtitle_exact: "Lege %1 Kriterien fest.",
  tutorials_criteria_subtitle_range: "Lege zwischen %1 und %2 Kriterien fest.",
  tutorials_criteria_label: "Kriterium %1",
  tutorials_criteria_delete: "Kriterium löschen",
  tutorials_criteria_add: "Kriterium hinzufügen",
  tutorials_evaluation_default_title: "Bewertung",
  tutorials_evaluation_no_source:
    "Für diese Bewertung wurde kein Schritt mit Bewertungskriterien gefunden.",
  tutorials_evaluation_criteria_first:
    "Lege zuerst deine Bewertungskriterien fest.",
  tutorials_evaluation_to_criteria: "Zu den Kriterien",
  tutorials_evaluation_title_label: "Titel der Bewertung",
  tutorials_evaluation_delete: "Bewertung löschen",
  tutorials_evaluation_add: "Bewertung hinzufügen",

  /**
   * Tutorial Builder
   */
  builder_createNew: "neues Tutorial erstellen",
  builder_changeExisting: "bestehendes Tutorial ändern",
  builder_deleteExisting: "bestehendes Tutorial löschen",
  builder_solution: "Lösung",
  builder_solution_submit: "Lösung einreichen",
  builder_example_submit: "Beispiel einreichen",
  builder_comment:
    "Anmerkung: Man kann den initialen Setup()- bzw. Endlosschleifen()-Block löschen. Zusätzlich ist es möglich u.a. nur einen beliebigen Block auszuwählen, ohne dass dieser als deaktiviert dargestellt wird.",
  builder_hardware_order:
    "Beachte, dass die Reihenfolge des Auswählens maßgebend ist.",
  builder_hardware_helper: "Wähle mindestens eine Hardware-Komponente aus.",
  builder_requirements_head: "Voraussetzungen",
  builder_requirements_order:
    "Beachte, dass die Reihenfolge des Anhakens maßgebend ist.",
  builder_difficulty: "Schwierigkeitsgrad",
  builder_public_head: "Tutorial veröffentlichen",
  builder_public_label: "Tutorial für alle Nutzer:innen veröffentlichen",
  builder_review_head: "Tutorial veröffentlichen",
  builder_review_text:
    "Du kannst dein Tutorial direkt über den Link mit anderen Personen teilen. Wenn du dein Tutorial für alle Nutzer:innen in der Überischt veröffenltichen wollen kannst du es hier aktivieren. Ein Administrator wird dein Tutorial ansehen und anschließend freischalten.",

  /**
   * SaveStatusDialog / Tutorial Builder Dialog
   */
  save_status_saving: "Bitte warten, das Tutorial wird gespeichert...",
  save_status_success: "Tutorial erfolgreich gespeichert!",
  save_status_to_overview: "Zur Übersicht",
  save_status_to_tutorial: "Zum Tutorial",
  save_status_keep_editing: "Weiter bearbeiten",
  save_status_missing_fields: "Folgende Pflichtfelder fehlen noch:",
  save_status_missing_title: "Titel",
  save_status_missing_subtitle: "Untertitel",
  save_status_missing_understood: "Verstanden",
  save_status_invalid_evaluation:
    "Schritt %1 (Bewertung) braucht davor einen Schritt „Bewertungskriterien festlegen“.",
  save_status_error: "Beim Speichern ist ein Fehler aufgetreten.",
  builder_autosave_paused_hint:
    "Änderungen werden gerade nicht gespeichert. Bewertungsschritte brauchen davor einen Schritt „Bewertungskriterien festlegen“ (betroffene Schritte: %1).",
  save_status_error_hint: "Mögliche Gründe:",
  save_status_error_network: "Netzwerkverbindung überprüfen",
  save_status_error_validation: "Daten validieren und erneut versuchen",
  save_status_error_server: "Server-Problem - bitte später erneut versuchen",
  save_status_close: "Schließen",
  save_status_dialog_loading: "Tutorial wird gespeichert...",
  save_status_dialog_success: "Gespeichert!",
  save_status_dialog_missing: "Angaben unvollständig",
  save_status_dialog_error: "Fehler beim Speichern",

  // Gallery

  gallery_home_head: "Galerie",
  show_in_blockly: "Anzeigen",
  searchQuery_placeholder: "Suche nach Projekttitel",
  my_projects: "Nur meine Projekte anzeigen",
  no_projects_found: "Keine Projekte gefunden",
  gallery_filter_board: "Board",
  gallery_filter_all_boards: "Alle Boards",
  gallery_boards_hint: "Mit welchen Boards funktioniert dieses Projekt?",
  gallery_ribbon_all_boards: "Alle Boards",
  delete_project: "Bist du sicher, dass du dieses Projekt löschen möchtest?",
  delete: "Löschen",
  edit_project: "Projekt bearbeiten",
  confirm: "Bestätigen",
  /**
   * Login
   */

  login_head: "Anmelden",
  login_osem_account_01: "Du benötigst einen ",
  login_osem_account_02: "Account um dich einzuloggen",
  login_lostpassword: "Du hast dein Passwort vergessen?",
  login_createaccount: "Falls du noch keinen Account hast erstellen einen auf ",
  login_remember: "Eingeloggt bleiben",
  login_nativeaccount: "Eigenes Konto",
  login_with: "Login mit",
  login_lostpassword: "Passwort vergessen?",

  /**
   * Navbar
   */
  navbar_blockly: "Blockly",
  navbar_tutorials: "Tutorials",
  navbar_tutorialbuilder: "Tutorial erstellen",
  navbar_gallery: "Galerie",
  navbar_projects: "Projekte",
  navbar_teachablesensebox: "Machine Learning",

  navbar_menu: "Menü",
  navbar_login: "Einloggen",
  navbar_account: "Konto",
  navbar_logout: "Abmelden",
  navbar_settings: "Einstellungen",
  navbar_group_code: "Programmieren",
  navbar_group_learn: "Lernen & Entdecken",
  navbar_impressum: "Impressum",
  navbar_privacy: "Datenschutz",
  navbar_sensebox_website: "sensebox.de",

  navbar_connect_device: "senseBox verbinden",
  navbar_connecting_device: "Verbinde …",
  navbar_device_connected: "senseBox verbunden",
  navbar_select_bootloader: "Bootloader-Port wählen",
  navbar_disconnect_device: "senseBox trennen",
  upload_dialog_title: "Auf senseBox hochladen",
  connect_dialog_title: "senseBox verbinden",
  connect_dialog_intro:
    "Mit „senseBox verbinden“ holt der Browser die nötigen Berechtigungen ein und bereitet dein Board vor, damit du anschließend direkt aus Blockly hochladen kannst.",
  connect_dialog_pick_device: "Wähle im Auswahlfenster „%1“ aus.",
  connect_dialog_pick_bootloader:
    "Beim Bootloader-Schritt wähle anschließend „%1“ aus.",
  connect_dialog_button: "Verbinden",
  connect_dialog_working: "Verbinde und bereite Board vor …",
  connect_dialog_grant_title: "Bootloader-Berechtigung",
  connect_dialog_grant_text:
    "Das Board befindet sich jetzt im Download-Modus und meldet sich als neues USB-Gerät. Bitte wähle einmalig „%1“ aus, um die Berechtigung zu erteilen.",
  connect_dialog_grant_button: "%1 auswählen",
  connect_dialog_done_title: "Gerät verbunden!",
  connect_dialog_done_text:
    "Drücke jetzt einfach den Kompilieren-Button, um direkt aus Blockly hochzuladen.",
  connect_dialog_error_title: "Verbindung fehlgeschlagen",
  connect_dialog_retry: "Erneut versuchen",
  connect_dialog_close: "Schließen",

  /**
   * Codeviewer
   */

  codeviewer_arduino: "Arduino Quellcode",
  codeviewer_xml: "XML Blöcke",
  codeviewer_simulator: "Simulator",

  /**
   * Overlay
   */

  compile_overlay_head: "Dein Programm wird nun kompiliert und heruntergeladen",
  compile_overlay_text: "Kopiere es anschließend auf deine senseBox MCU",
  compile_overlay_text_esp32:
    "Übertrage es anschließend auf deine MCU-S2 und habe einen kleinen Moment Geduld.\n Sobald der Programmcode erfolgreich übertragen wurde, leuchtet die RGB-LED grün auf.\n Dieser Prozess kann bis zu 60 Sekunden dauern.",
  compile_overlay_help: "Benötigst du mehr Hilfe? Dann schaue hier: ",

  /**
   * Tooltip Viewer
   */

  tooltip_viewer: "Hilfe",
  tooltip_moreInformation_02: "Informationen zum Block",
  tooltip_moreInformation: "Mehr Informationen",
  tooltip_hint: "Wähle einen Block aus um dir die Hilfe anzeigen zu lassen",

  /**
   * IDEDrawer
   */
  drawer_ideerror_head: "Hoppla da ist was schief gegangen.",
  drawer_ideerror_text:
    "Beim kompilieren ist ein Fehler aufgetreten, überprüfe deine Blöcke.",

  /**
   * Error View
   */
  suggestion_pre_text: "Versuch es mal mit: ",

  display_not_declared:
    "Stelle sicher, dass du das Display im Setup initialisiert hast.",
  variable_redeclared:
    "Stelle sicher, dass du keine Sonderzeichen in deinen Variablennamen verwendest. Dazu gehören z.B. Leerzeichen, Sternchen oder Anführungszeichen.",

  /**
   * Code Editor
   *  */
  codeeditor_libraries_head: "Installierte Arduino Libraries",
  codeeditor_libraries_text:
    "Unten stehen alle Arduino Libraries, welche auf dem Compiler installiert sind. Klicke auf eine Library um mehr Informationen zu erhalten.",
  codeeditor_compile_code: "Code kompilieren",
  codeeditor_save_code: "Code herunterladen",
  codeeditor_open_code: "Code öffnen",
  codeeditor_reset_code: "Code zurücksetzen",
  codeeditor_blockly_code: "Lade Blockly Code",
  codeeditor_compile_progress:
    "Dein Code wird nun kompiliert und anschließend auf deinen Computer heruntergeladen",

  /**
   * Device Selction
   *  */
  deviceselection_head: "Welches Board benutzt du?",
  deviceselection_keep_selection:
    "Speichere meine Auswahl fürs nächste Mal (Du kannst das Board später in den Einstellungen wechseln)",
  deviceselection_footnote: "Hier kommst du zur alten Blockly Version für den ",
  deviceselection_footnote_02: "oder die",

  /**
   * Sensor Markdown Information
   */
  sensorinfo_info: "Informationen zum Sensor",
  sensorinfo_description: "Beschreibung",
  sensorinfo_measurable_phenos: "Messbare Phänomene",
  sensorinfo_manufacturer: "Hersteller",
  sensorinfo_lifetime: "Lebensdauer",
  sensorinfo_explanation:
    "Diese Informationen wurden aus [sensors.wiki](https://sensors.wiki) entnommen. Für weitere Informationen besuchen Sie den Abschnitt über diesen Sensor ",

  /**
   * Compilation dialog
   * */
  compile_overlay_compile: "Code wird kompiliert...",
  compile_overlay_download: "Bereite den Download vor...",
  compile_overlay_transfer: "Datei auf die senseBox übertragen",
  compile_overlay_error: "Ein Fehler ist aufgetreten",
  compile_overlay_app_transfer: "Übertrage die Datei auf die senseBox",
  compile_overlay_code_compiled: "Code wurde kompiliert!",
  compile_overlay_start_transfer: "Starte die Übertragung",
  compile_overlay_close: "Schließen",
  compile_overlay_cancel: "Kompilieren abbrechen",
  compile_overlay_head: "Dein Programm wird nun kompiliert und heruntergeladen",
  compile_overlay_text: "Kopiere es anschließend auf deine senseBox ",
  compile_overlay_help: " Benötigst du Hilfe? ",
  compile_overlay_help_2: " Schau in unserer Dokumentation vorbei! ",
  compile: "Kompilieren",
  download: "Herunterladen",
  transfer: "Übertragen",
  dialog_close: "Zurück zu Blockly",
  goToApp: "Gehe zur Connect App",
  goToApp_text:
    "Der Code wurde erfolgreich kompiliert! Klicke den unteren Button um zur senseBox:connect App zu gelangen und die Übertragung des Sketches fertigzustellen!",
  goToApp_title: "Over-The-Air Übertragung",
  goToApp_embedded: "Gehe zum Übertragungs-Tab",
  goToApp_text_embedded:
    "Der Code wurde erfolgreich kompiliert! Klicke den unteren Button um zum Übertragungs-Tab zu gelangen und die Übertragung des Sketches fertigzustellen!",

  transfer_headline: "Datei übertragen",
  transfer_subline:
    "Ziehe die Datei aus deinem Downloads-Ordner auf die senseBox",
  steps_to_transfer: "Schritte zur Übertragung:",

  step_1: "1. Downloads-Ordner öffnen",
  file: "2. Datei ",
  step_2: " finden",
  mcu_to_learnmode:
    "3. MCU in den Lernmodus setzen (zweimal schnell den roten Reset-Knopf drücken)",
  step_3_mcu: "4. {filename}.bin per Drag & Drop auf die senseBox kopieren",
  step_3_esp32: "3. {filename}.bin per Drag & Drop auf die senseBox kopieren",

  // Labels für die Icons unten (Steps-Row)
  transfer_label_downloads: "Downloads",
  transfer_label_file: "{filename}.bin",
  transfer_label_sensebox: "senseBox",

  // Hilfe-Link
  need_help: "Benötigst du Hilfe?",
  compile_overlay_help_2: "Schau in unserer Dokumentation vorbei!",

  button_register: "registriere dich hier",
  register_head: "Erstellen Sie Ihr Konto",
  labels_confirm_password: "Passwort bestätigen",
  messages_password_mismatch: "Die Passwörter stimmen nicht überein.",
  messages_password_too_short:
    "Das Passwort muss mindestens 6 Zeichen lang sein.",
  messages_register_error: "Bitte füllen Sie alle Felder aus.",
  already_have_account: "Haben Sie bereits ein Konto?",
  no_account: "Wenn du keinen Account hast,",
  register_success_head: "Konto erstellt!",
  register_success_message: "Dein Konto wurde erfolgreich erstellt.",
  register_success_login_prompt:
    "Du kannst dich jetzt mit deinen Zugangsdaten anmelden.",

  /**
   * UI refresh
   */
  settings_subtitle: "Passe Sprache, Editor und Board an deine Bedürfnisse an.",
  settings_group_general: "Allgemein",
  settings_group_editor: "Editor",
  settings_group_board: "Board & Kompilieren",
  settings_language_changed: "Sprache geändert",
  settings_board_changed: "Board geändert",
  settings_compiler_changed: "Compiler erfolgreich geändert",
  deviceselection_subtitle:
    "Du kannst das Board später jederzeit in der Navigationsleiste oder in den Einstellungen ändern.",
  deviceselection_desc_esp: "Mit WLAN – das aktuelle senseBox-Board",
  deviceselection_desc_eye: "Dein Einstieg in Kamera und KI",
  deviceselection_desc_mcu: "Die senseBox aus der ersten Generation",
  rename_title_gallery: "Projektdaten ändern",
  rename_title_project: "Projekt umbenennen",
  rename_title_new: "Projekt benennen",
  rename_text_gallery:
    "Gib einen Titel und eine Beschreibung für das Galerie-Projekt ein.",
  rename_text: "Gib einen Namen für dein Projekt ein.",
  rename_label_title: "Projekttitel",
  rename_label_description: "Projektbeschreibung",
  deleteProjectDialog_headline: "Projekt löschen?",
  deleteProjectDialog_text:
    "Das Projekt wird dauerhaft gelöscht. Das kann nicht rückgängig gemacht werden.",
  save_gallery_prefix: "Galerie-",
  save_gallery_update: "Galerie-Projekt aktualisieren",
  save_gallery_create: "Galerie-Projekt erstellen",
  save_gallery_title: "Projektbeschreibung ergänzen",
  save_gallery_text:
    "Beschreibe kurz, was dein Projekt macht. Die Beschreibung wird in der Galerie angezeigt.",
  save_own_title: "Als eigenes Projekt speichern?",
  save_own_text:
    "Du bist nicht der Ersteller dieses Projekts. Möchtest du es als dein eigenes Projekt speichern?",
  save_own_button: "Als eigenes Projekt speichern",
  share_link_text: "Über den folgenden Link kannst du dein Programm teilen:",
  share_link_text_embedded:
    "Über den folgenden Link kannst du dein Programm in der senseBox Connect App öffnen:",
  share_download_qr: "QR-Code herunterladen",
  share_unit_days: "Tage",
  share_unit_hours: "Stunden",
  share_unit_minutes: "Minuten",
  share_valid_remaining_1:
    "Das Projekt wurde bereits geteilt. Der Link ist noch mindestens",
  share_valid_remaining_2: "gültig.",
  share_valid_new_1: "Der Link ist nun",
  share_valid_new_2: "Tage gültig.",
  auth_toggle_password: "Passwort anzeigen oder verbergen",
  reset_request_text:
    "Gib deine E-Mail-Adresse ein, um einen Link zum Zurücksetzen deines Passworts zu erhalten.",
  reset_request_email: "E-Mail-Adresse",
  reset_request_button: "Link senden",
  reset_request_success: "Wenn die E-Mail existiert, wurde ein Link gesendet.",
  reset_request_fail: "Fehler beim Senden der E-Mail.",
  reset_request_missing: "Bitte gib deine E-Mail-Adresse ein.",
  reset_title: "Neues Passwort setzen",
  reset_subtitle: "Gib dein neues Passwort ein.",
  reset_new_password: "Neues Passwort",
  reset_confirm_password: "Neues Passwort bestätigen",
  reset_button: "Passwort setzen",
  reset_success: "Passwort erfolgreich zurückgesetzt!",
  reset_success_snackbar:
    "Passwort erfolgreich zurückgesetzt. Du kannst dich jetzt anmelden.",
  reset_fail: "Fehler beim Zurücksetzen des Passworts.",
  reset_fail_unknown: "Ein unbekannter Fehler ist aufgetreten.",
  reset_invalid_link:
    "Kein gültiger Reset-Link. Bitte fordere einen neuen Link an.",
  register_breadcrumb: "Registrieren",
  register_title: "Konto erstellen",
  register_subtitle: "Speichere und teile deine Projekte mit einem Konto.",
  register_email: "E-Mail",
  register_button: "Registrieren",
  register_error_missing: "Bitte E-Mail und Passwort eingeben.",
  register_error_failed: "Registrierung fehlgeschlagen.",
  register_error_server: "Serverfehler bei der Registrierung.",
  register_success_title: "Konto erfolgreich erstellt!",
  register_success_to_login: "Zum Login",
  account_head: "Account",
  account_name: "Nutzername",
  account_email: "E-Mail",
  account_boxes: "Deine senseBoxen",
  account_osem_info_1: "Alle Angaben stammen von",
  account_osem_info_2: "und können dort verwaltet werden.",
  account_no_boxes_1: "Du hast noch keine senseBox registriert. Besuche",
  account_no_boxes_2: "um eine senseBox zu registrieren.",
  account_model: "Modell",
  account_location: "Standort",
  account_sensors: "Sensoren",
  projects_head: "Projekte",
  projects_subtitle: "Deine gespeicherten Projekte an einem Ort.",
  projects_new: "Neues Projekt",
  projects_empty_title: "Es sind aktuell keine Projekte vorhanden.",
  projects_empty_text:
    "Erstelle jetzt dein eigenes Projekt oder lass dich von Beispielen in der Galerie inspirieren.",
  projects_delete_success: "Dein Projekt wurde erfolgreich gelöscht.",
  projects_gallery_delete_success:
    "Dein Galerie-Projekt wurde erfolgreich gelöscht.",
  projects_not_found: "Das angefragte Projekt konnte nicht gefunden werden.",
  gallery_head: "Galerie",
  notfound_breadcrumb: "Fehler",
  notfound_button_home: "Zur Startseite",
  faq_subtitle: "Antworten auf häufig gestellte Fragen.",
  codeeditor_format_code: "Code formatieren",
  codeeditor_osem_codes: "Deine openSenseMap Codes",
  navbar_tour: "Tour starten",
  errorboundary_head: "Etwas ist schiefgelaufen.",
  errorboundary_text:
    "Meist hilft es, den lokalen Speicher zurückzusetzen. Dein zwischengespeicherter Workspace wird dabei entfernt.",
  errorboundary_button: "Lokalen Speicher zurücksetzen",
  cookies_text:
    "Diese Webseite verwendet Cookies, um die Nutzung zu verbessern.",
  cookies_button: "Okay!",
  messages_login_error: "Gib eine E-Mail-Adresse und ein Passwort ein.",
  settings_renderer_thrasos_hint: "Klassischer Blockly-Look",
  settings_renderer_zelos_hint: "Größere Blöcke, ideal für Touch",
  codeeditor_board_select: "Board auswählen",
  codeeditor_serial_monitor: "Serieller Monitor",
  codeeditor_libraries_tab: "Bibliotheken",
  codeeditor_libraries_search: "Bibliothek suchen",
  codeeditor_libraries_empty: "Keine Bibliotheken gefunden.",
  codeeditor_libraries_author: "Autor",
  codeeditor_osem_text:
    "Lade den Code einer deiner senseBoxen von der openSenseMap in den Editor.",
  codeeditor_close_panel: "Panel schließen",
  codeeditor_saved: "Automatisch gespeichert",
  codeeditor_saving: "Wird gespeichert …",
  codeeditor_line: "Zeile",
  codeeditor_column: "Spalte",
  serial_connect: "Verbinden",
  serial_disconnect: "Trennen",
  serial_baudrate: "Baudrate",
  serial_timestamps: "Zeitstempel",
  serial_clear: "Leeren",
  serial_empty:
    "Noch keine Ausgabe. Verbinde deine senseBox, um ihre Daten hier zu sehen.",
  serial_unsupported:
    "Dein Browser unterstützt den seriellen Monitor nicht. Nutze Chrome oder Edge.",
  codeeditor_upload_code: "Kompilieren und hochladen",
  codeeditor_connected_to: "Verbunden mit",
  codeeditor_not_connected: "Kein Gerät verbunden",
  serial_upload_paused: "Verbindung für den Upload getrennt",
  serial_reconnecting: "Verbinde erneut …",
  serial_reconnected: "Wieder verbunden",
  serial_reconnect_failed:
    "Automatisches Verbinden fehlgeschlagen. Bitte verbinde dich erneut.",
  codeeditor_no_blockly_code:
    "Es gibt noch keinen Blockly-Code. Erstelle zuerst ein Programm im Blockly-Editor.",
  codeviewer_switch: "Ansicht wechseln",
  codeviewer_copy: "Code kopieren",
  codeviewer_copied: "Kopiert!",
  tooltip_documentation: "Zur Dokumentation",
  tooltip_select_block:
    "Klicke auf einen Block, um hier mehr über ihn zu erfahren.",
  // classroom mode
  navbar_classrooms: "Klassenräume",
  navbar_classroom_my: "Mein Klassenraum",
  navbar_classroom_join: "Klassenraum beitreten",
  navbar_classroom_leave: "Klassenraum verlassen",
  classroom_list_subtitle:
    "Lege Klassenräume an, damit deine Schüler:innen ohne Account Projekte speichern können.",
  classroom_new: "Neuer Klassenraum",
  classroom_empty_title: "Du hast noch keinen Klassenraum.",
  classroom_empty_text:
    "Lege einen Klassenraum an, trage Spitznamen ein und gib den Beitrittscode an deine Klasse weiter.",
  classroom_create_text:
    "Trage einen Namen und die Spitznamen deiner Schüler:innen ein. Danach bekommst du einen Beitrittscode.",
  classroom_label_name: "Name des Klassenraums",
  classroom_label_nicknames: "Spitznamen (einer pro Zeile)",
  classroom_nicknames_helper:
    "Verwende keine echten Namen. Jeder Spitzname darf im Klassenraum nur einmal vorkommen.",
  classroom_button_create: "Erstellen",
  classroom_button_add: "Hinzufügen",
  classroom_students_count: "Spitznamen",
  classroom_projects_count: "Projekte",
  classroom_closed: "Geschlossen",
  classroom_last_activity: "Letzte Änderung",
  classroom_no_activity: "Noch keine Änderung",
  classroom_student_active: "Gerade aktiv (Änderung in den letzten 5 Minuten)",
  classroom_tour: "Rundgang",
  classroom_code: "Beitrittscode",
  classroom_code_text:
    "Schüler:innen treten über „Klassenraum beitreten“ in der Seitenleiste mit diesem Code und ihrem Spitznamen bei.",
  classroom_code_copy: "Code kopieren",
  classroom_code_copied: "Code kopiert",
  classroom_code_regenerate: "Neuen Code erzeugen",
  classroom_code_regenerate_text:
    "Der alte Code funktioniert danach nicht mehr. Schüler:innen, die schon beigetreten sind, bleiben angemeldet.",
  classroom_open_switch: "Klassenraum geöffnet",
  classroom_open_switch_text:
    "Einem geschlossenen Klassenraum können keine neuen Schüler:innen beitreten. Wer schon beigetreten ist, kann weiterarbeiten und speichern.",
  classroom_delete: "Klassenraum löschen",
  classroom_delete_text:
    "Der Klassenraum wird mit allen Spitznamen und Projekten endgültig gelöscht.",
  classroom_delete_success: "Der Klassenraum wurde gelöscht.",
  classroom_refresh: "Aktualisieren",
  classroom_students: "Schüler:innen",
  classroom_students_add: "Spitznamen hinzufügen",
  classroom_student_remove: "Spitzname entfernen",
  classroom_student_remove_text:
    "Der Spitzname und alle zugehörigen Projekte werden gelöscht. Die Person wird abgemeldet.",
  classroom_students_empty: "Noch keine Spitznamen eingetragen.",
  classroom_nickname: "Spitzname",
  classroom_projects: "Projekte",
  classroom_project_view: "Ansehen",
  classroom_project_readonly: "Nur Ansicht",
  classroom_project_readonly_hint:
    "Du kannst das Projekt nicht verändern. Über Speichern legst du eine eigene Kopie an.",
  classroom_error_duplicates: "Diese Spitznamen gibt es schon:",
  classroom_error_generic:
    "Das hat nicht geklappt. Bitte versuche es noch einmal.",
  classroom_not_found: "Der Klassenraum wurde nicht gefunden.",
  classroom_retry: "Erneut versuchen",
  classroom_join_subtitle:
    "Melde dich mit dem Code deiner Lehrkraft und deinem Spitznamen an.",
  classroom_join_button: "Beitreten",
  classroom_join_invalid: "Code oder Spitzname stimmen nicht.",
  classroom_join_closed: "Dieser Klassenraum ist geschlossen.",
  classroom_join_logged_in:
    "Du bist gerade eingeloggt. Melde dich ab, um als Schüler:in einem Klassenraum beizutreten.",
  classroom_session_ended:
    "Du wurdest aus dem Klassenraum abgemeldet, weil er gelöscht oder dein Spitzname entfernt wurde.",
  classroom_my_subtitle: "Angemeldet als",
  classroom_my_empty_title: "Du hast noch keine Projekte gespeichert.",
  classroom_my_empty_text:
    "Baue ein Programm und klicke in der Werkzeugleiste auf Speichern.",
  classroom_project_rename: "Umbenennen",
  classroom_project_delete: "Projekt löschen",
  classroom_project_delete_text:
    "Willst du das Projekt wirklich löschen? Deine Lehrkraft kann es danach auch nicht mehr sehen.",
  classroom_project_default_title: "Mein Projekt",
  classroom_leave_dialog_title: "Klassenraum verlassen?",
  classroom_leave_dialog_text:
    "Deine Projekte bleiben im Klassenraum. Mit dem Code und deinem Spitznamen kannst du jederzeit wieder beitreten.",
  classroom_save_tooltip:
    "Im Klassenraum speichern (wird auch automatisch gespeichert)",
  classroom_save_success: "Im Klassenraum gespeichert.",
  classroom_save_dialog_title: "Im Klassenraum speichern",
  classroom_save_dialog_where:
    "Dein Projekt wird im Klassenraum %1 unter dem Spitznamen %2 gespeichert.",
  classroom_save_status_new: "Noch nicht gespeichert",
  classroom_save_status_unsaved: "Ungespeicherte Änderungen",
  classroom_save_status_just: "Gerade gespeichert",
  classroom_save_status_saved: "Gespeichert",
  classroom_save_fail: "Speichern im Klassenraum fehlgeschlagen.",
};
