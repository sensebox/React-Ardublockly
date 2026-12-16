export const UI = {
  // Variable creation dialog
  typed_variable_title: "Create a variable",
  typed_variable_intro:
    "A variable stores a value that you can use and change in your program.",
  typed_variable_name: "Variable name",
  typed_variable_placeholder: "e.g. temperature",
  typed_variable_hint: "Choose a name that describes what you want to store.",
  typed_variable_type: "What would you like to store?",
  typed_variable_typeHint:
    "Choose a data type. A whole number is a good choice for a counter.",
  typed_variable_create: "Create variable",
  typed_variable_cancel: "Cancel",
  typed_variable_close: "Close",
  typed_variable_invalid: "Please enter a valid name.",
  typed_variable_duplicate:
    "A variable with this name already exists. Choose another name.",
  typed_variable_int_label: "Whole number",
  typed_variable_int_example: "For counting, e.g. 0, 1, 42",
  typed_variable_long_label: "Large whole number",
  typed_variable_long_example: "For large values, e.g. 1000000",
  typed_variable_float_label: "Decimal number",
  typed_variable_float_example: "For measurements, e.g. 21.5",
  typed_variable_String_label: "Text",
  typed_variable_String_example: "For words and sentences, e.g. Hello",
  typed_variable_char_label: "Single character",
  typed_variable_char_example: "One letter or symbol, e.g. A",
  typed_variable_boolean_label: "True or false",
  typed_variable_boolean_example: "For states, e.g. light on or off",
  typed_variable_bitmap_label: "Image",
  typed_variable_bitmap_example: "For a pixel image on the display",

  /**
   * Toolbox
   */
  toolbox_sensors: "Sensors",
  toolbox_search: "Search",
  toolbox_search_placeholder: "Search blocks",
  toolbox_search_hint: "Type at least 3 characters to search for blocks",
  toolbox_search_no_results: "No matching blocks found",
  toolbox_logic: "Logic",
  toolbox_loops: "Loops",
  toolbox_math: "Math",
  toolbox_io: "Input/Output",
  toolbox_time: "Time",
  toolbox_time_control: "Time control",
  toolbox_rtc: "RTC",
  toolbox_ntp: "NTP",
  toolbox_functions: "Functions",
  my_toolbox_functions: "My functions",
  toolbox_variables: "Variables",
  toolbox_serial: "Serial",
  toolbox_advanced: "Advanced",
  toolbox_motors: "Motors",
  toolbox_label_externalRTC: "External RTC",
  toolbox_label_internalRTC: "Internal RTC",
  toolbox_label_led_matrix: "LED-Matrix",
  toolbox_label_led_ws2812: "RGB-LED",
  toolbox_label_edu_s2_sensors: "✓ Included in senseBox:edu S2",
  toolbox_label_edu_sensors: "✓ Included in senseBox:edu",
  toolbox_label_other_sensors: "Other sensors",
  variable_NUMBER: "Number (int)",
  variable_SHORT_NUMBER: "char",
  variable_LONG: "Big number (long)",
  variable_DECIMAL: "Decimal (float)",
  variable_BITMAP: "Bitmap (LED-Matrix)",
  variables_TEXT: "Text (string)",
  variables_ARRAY: "Array (array)",
  variables_CHARACTER: "Character (char)",
  variables_BOOLEAN: "Boolean (boolean)",
  variables_NULL: "void (void)",
  variables_UNDEF: "undefined",
  variables_set: "set",
  variables_to: "to",
  toolbox_internet_and_comms: "Data transmission",
  toolbox_ai: "AI",
  ai_upload_model: "Upload Trained Model",
  ai_classify: "Classify",
  ai_no_model_uploaded: "No model uploaded",
  ai_model_uploaded: "Model loaded",

  /**
   * Tooltips
   *
   */

  tooltip_compile_code: "Compile code",
  tooltip_save_blocks: "Save blocks",
  tooltip_open_blocks: "Open blocks",
  tooltip_screenshot: "Download screenshot",
  tooltip_clear_workspace: "Reset workspace",
  tooltip_share_blocks: "Share blocks",
  tooltip_show_code: "Show code",
  tooltip_hide_code: "Hide code",
  tooltip_resize_code: "Drag to change the width. Double-click to reset.",
  tooltip_delete_project: "Delete project",
  tooltip_project_name: "Project name",
  tooltip_download_project: "Download project",
  tooltip_open_project: "Open project",
  tooltip_update_project: "Update project",
  tooltip_save_project: "Save project",
  tooltip_create_project: "Create project",
  tooltip_share_project: "Share project",
  tooltip_reset_workspace: "Reset workspace",
  tooltip_copy_link: "Cooy link",
  tooltip_trashcan_hide: "hide deleted blocks",
  tooltip_trashcan_delete: "empty trashcan",
  tooltip_project_title: "Project title",
  tooltip_check_solution: "Check solution",
  tooltip_undo: "Undo (Ctrl+Z)",
  tooltip_copy_code: "Copy Code to clipboard",
  tooltip_statistics_current: "Number of current blocks",
  tooltip_statistics_new: "Number of new blocks",
  tooltip_statistics_changed: "Number of changed blocks",
  tooltip_statistics_moved: "Number of moved blocks",
  tooltip_statistics_deleted: "Number of deleted blocks",
  tooltip_statistics_remaining: "Remaining blocks",
  tooltip_statistics_show: "Show statistics",
  tooltip_start_tour: "start Tour",

  /**
   * Messages
   *
   */

  messages_delete_project_failed: "Error deleting the project. Try again.",
  messages_reset_workspace_success: "The project has been successfully reset.",
  messages_PROJECT_UPDATE_SUCCESS: "The project was successfully updated.",
  messages_GALLERY_UPDATE_SUCCESS:
    "The gallery project was successfully updated.",
  messages_PROJECT_UPDATE_FAIL: "Error updating the project. Try again.",
  messages_GALLERY_UPDATE_FAIL:
    "Error updating the gallery project. Try again.",
  messages_PROJECT_SAVE_SUCCESS: "The project was successfully saved.",
  messages_gallery_save_fail_1: "Error saving the ",
  messages_gallery_save_fail_2: "Project. Try again.",
  messages_SHARE_SUCCESS: "Share program",
  messages_SHARE_FAIL:
    "Error creating a link to share your program. Try again.",
  messages_copylink_success: "Link successfully saved to clipboard.",
  messages_rename_success_01: "The project was successfully saved to ",
  messages_rename_success_02: "renamed.",
  messages_newblockly_head:
    "Welcome to the new version Blockly for the senseBox",
  messages_newblockly_text:
    "The new Blockly version is currently in testing. If you find any errors please report them in our [forum](https://forum.sensebox.de/t/neue-blockly-version-beta-test-und-feedback/1176). You can find an overview of all new features [here](/news)",
  messages_GET_TUTORIAL_FAIL: "Back to tutorials overview",
  messages_LOGIN_FAIL: "The username or password is incorrect.",
  messages_login_error: "Enter both a username and a password.",
  messages_copy_code: "Copy code to clipboard succesfull",
  messages_reserve_word:
    "is a reserved word and cannot be used as a variable name.",
  messages_invalid_variable_name:
    "Invalid variable name, only letters, numbers and underscores are allowed.",

  /**
   * Custom Functions Messages
   */
  custom_function_define_tooltip: "Define your own function with parameters",
  custom_function_empty_name_warning: "Function name cannot be empty",
  custom_function_invalid_name_warning:
    "Function name must start with a letter and can only contain letters, numbers, and underscore",
  custom_function_not_found_warning: "Function not found",
  custom_function_call_tooltip: "Call a defined function",
  custom_function_call_expression_tooltip: "Use the return value of a function",
  custom_function_no_return_warning:
    "has no return value! Use the normal function call block.",
  custom_function_parameter_get_tooltip: "Use a function parameter",

  /**
   * Tablet Dialog
   */
  tabletDialog_headline: "Tablet mode is enabled!",
  tabletDialog_text:
    "Tablet mode has been activated. You can now copy program codes to your senseBox via the senseBox Connect app. Tablet mode can be deactivated in the settings",
  tabletDialog_more:
    "For more information and the link to download the app, please visit: ",

  /**
   * Reset Dialog
   */

  resetDialog_headline: "Reset workspace?",
  resetDialog_text:
    "Do you really want to reset the workspace? All blocks will be deleted!",
  reset_text: "Reset",

  /**
   * Share Dialog
   */

  sharedialog_headline: "Your link has been created.",
  sharedialog_text: "You can share your program using the following link.",

  /**
   * Project rename Dialog
   */

  renamedialog_headline: "Rename project",
  renamedialog_text:
    "Please enter a name for the project and confirm it by clicking 'Confirm'.",
  /**
   * Compile Dialog
   *
   */

  compiledialog_headline: "Error",
  compiledialog_text:
    "While compiling an error occured. Please check your blocks and try again",
  compile_animation_downloads: "Downloads",
  compile_animation_downloading: "Downloading...",
  compile_animation_downloadComplete: "Download complete",
  compile_animation_fileName: "sketch.bin",
  dragdrop_icon_quickAccess: "Quick Access",
  dragdrop_icon_desktop: "Desktop",
  dragdrop_icon_downloads: "Downloads",
  dragdrop_icon_documents: "Documents",
  dragdrop_icon_pictures: "Pictures",
  dragdrop_icon_sensebox: "SENSEBOX (E:)",
  dragdrop_icon_fileName: "sketch.bin",

  /**
   * File Upload Dialog
   */
  warning_file_board:
    "The selected board type differs from the board type of the loaded project. The project may not work as expected.",
  dialog_confirm:
    "Do you really want to insert the project from the XML file? All current blocks will be deleted.",
  warning_old_xml_file:
    "The XML file is from an older version of Blockly. The board will be defaulted to 'senseBox MCU.",

  /** Open Project */
  dialog_title: "Load blocks from XML file",
  no_blocks_found_title: "No Blocks Found",
  no_blocks_found_text:
    "No blocks were detected. Please check the XML code and try again.",
  xml_loaded: "The project from the XML file has been successfully inserted.",
  no_valid_data_type_title: "Invalid File Type",
  no_valid_data_type_text:
    "The provided file did not match the required format. Only XML files are allowed.",
  no_valid_xml_title: "Invalid XML",
  no_valid_xml_text:
    "The XML file could not be parsed into blocks. Please check the XML code and try again.",

  /**
   * Buttons
   *
   */

  button_cancel: "Cancel",

  /**
   * Workspace Tabs
   */
  tabs_label: "Workspaces",
  tabs_new: "New workspace",
  tabs_close: "Close workspace",
  tabs_close_headline: "Close workspace?",
  tabs_close_confirm:
    "The workspace will be closed and its program deleted. Save or download it first if you want to keep it.",
  tabs_close_button: "Close",
  tabs_rename: "Double-click or press F2 to rename, drag to move",
  tabs_rename_button: "Rename",
  tabs_rename_input: "Workspace name",
  tabs_duplicate: "Duplicate",
  tabs_copy_suffix: "(copy)",
  tabs_close_all: "Close all",
  tabs_close_all_headline: "Close all workspaces?",
  tabs_close_all_confirm:
    "All workspaces will be closed and their programs deleted. A new, empty workspace will be opened. Save or download programs first if you want to keep them.",
  tabs_limit_reached: "You can open at most 10 workspaces at the same time.",
  button_close: "Close",
  button_accept: "Ok",
  button_compile: "Compile",
  button_create_variableCreate: "Create Variable",
  button_back: "Back",
  button_next: "Next step",
  button_tutorial_overview: "Tutorial overview",
  tutorial_reset_answers: "Reset tutorial progress",
  button_login: "Login",
  button_createVariable: "Create variable",

  /**
   *
   */

  filename: "Filename",
  projectname: "Projectname",
  /**
   * Settings
   */
  settings_head: "Settings",
  settings_language: "Language",
  settings_language_text:
    "Selection of the language applies to the entire application. A distinction can be made between German and English.",
  settings_language_de: "German",
  settings_language_en: "English",
  settings_renderer: "Renderer",
  settings_renderer_text:
    "The selected renderer determines the appearance of the blocks. You can choose between 'Thrasos' and 'Zelos', whereby 'Zelos' is particularly suitable for a touch application.",
  settings_statistics: "Statistics",
  settings_statistics_text:
    "The display of statistics on the usage of the blocks above the workspace can be shown or hidden.",
  settings_statistics_on: "On",
  settings_statistics_off: "Off",
  settings_ota_head: "Tablet mode",
  settings_ota_text:
    "Tablet mode disables the code display and enables the possibility to transfer the program code via the senseBox Connect app. You can find more information on: ",
  settings_ota_on: "Activated",
  settings_ota_off: "Deactivated",
  settings_sounds: "Sound",
  settings_sounds_text:
    "Enable or disable sounds when adding and deleting blocks. Disabled by default",
  settings_board: "Board",
  settings_board_text: "Choose your board",
  settings_compiler: "Compiler URL",
  settings_compiler_text:
    "Enter the URL of the compiler you want to use. The default compiler is: https://compiler.sensebox.de",
  settings_compiler_helperText: "Die URL must start https:// or http://",
  settings_compiler_readOnly: "Change compiler URL",

  /**
   * 404
   */

  notfound_head: "The page you requested cannot be found.",
  notfound_text:
    "The page you are looking for may have been removed, its name changed, or it may be temporarily unavailable.",

  /**
   * Labels
   */
  labels_donotshowagain: "Do not show dialog again",
  labels_here: "here",
  labels_username: "Email or username",
  labels_password: "Password",

  /**
   * Tutorials
   */
  tutorials_home_head: "Tutorials",
  tutorials_assessment_task: "Task",
  tutorials_hardware_head:
    "For the implementation you need the following hardware:",
  tutorials_hardware_moreInformation:
    "You can find more information about the hardware component.",
  tutorials_hardware_here: "here",
  tutorials_requirements:
    "Before continuing with this tutorial, you should have successfully completed the following tutorials:",
  tutorials_solution_submit: "Submit solution",
  tutorials_solution_no_code: "No Blockly code could be loaded.",
  tutorials_solution_success_title: "Well done!",
  tutorials_solution_error_title: "Something is still missing…",
  tutorials_solution_show_help: "Show help",
  tutorials_solution_analysis: "Analysis:",
  tutorials_solution_compile_hint:
    "You can now compile the program code and test it live on your senseBox!",
  tutorials_criteria_default_title: "Your evaluation criteria",
  tutorials_criteria_subtitle_exact: "Define %1 criteria.",
  tutorials_criteria_subtitle_range: "Define between %1 and %2 criteria.",
  tutorials_criteria_label: "Criterion %1",
  tutorials_criteria_delete: "Delete criterion",
  tutorials_criteria_add: "Add criterion",
  tutorials_evaluation_default_title: "Evaluation",
  tutorials_evaluation_no_source:
    "No step with evaluation criteria was found for this evaluation.",
  tutorials_evaluation_criteria_first: "Define your evaluation criteria first.",
  tutorials_evaluation_to_criteria: "Go to criteria",
  tutorials_evaluation_title_label: "Evaluation title",
  tutorials_evaluation_delete: "Delete evaluation",
  tutorials_evaluation_add: "Add evaluation",

  /**
   * Tutorial Builder
   */
  uilder_createNew: "create new Tutorial",
  builder_changeExisting: "change existing Tutorial",
  builder_deleteExisting: "remove existing Tutorial",
  builder_solution: "Solution",
  builder_solution_submit: "Submit Solution",
  builder_example_submit: "Submit example",
  builder_comment:
    "Note: You can delete the initial setup() or infinite loop() block. Additionally, it is possible to select only any block, among others, without displaying it as disabled.",
  builder_hardware_order: "Note that the order of selection is authoritative.",
  builder_hardware_helper: "Select at least one hardware component.",
  builder_requirements_head: "Requirements.",
  builder_requirements_order:
    "Note that the order of ticking is authoritative.",
  builder_difficulty: "Difficulty level",
  builder_public_head: "Publish tutorial",
  builder_public_label: "Publish tutorial for all users",
  builder_review_head: "Publish tutorial",
  builder_review_text:
    "You can share your tutorial with other people directly from the link. If you want to publish your tutorial for all users in the overview you can activate it here. An administrator will view your tutorial and then activate it.",

  /**
   * SaveStatusDialog / Tutorial Builder Dialog
   */
  save_status_saving: "Please wait, the tutorial is being saved...",
  save_status_success: "Tutorial saved successfully!",
  save_status_to_overview: "Back to overview",
  save_status_to_tutorial: "To tutorial",
  save_status_keep_editing: "Keep editing",
  save_status_missing_fields: "The following required fields are missing:",
  save_status_missing_title: "Title",
  save_status_missing_subtitle: "Subtitle",
  save_status_missing_understood: "Got it",
  save_status_invalid_evaluation:
    'Step %1 (evaluation) needs a "define evaluation criteria" step before it.',
  save_status_error: "An error occurred while saving.",
  builder_autosave_paused_hint:
    'Changes are currently not being saved. Evaluation steps need a "define evaluation criteria" step before them (affected steps: %1).',
  save_status_error_hint: "Possible reasons:",
  save_status_error_network: "Check network connection",
  save_status_error_validation: "Validate data and try again",
  save_status_error_server: "Server issue - please try again later",
  save_status_close: "Close",
  save_status_dialog_loading: "Tutorial is being saved...",
  save_status_dialog_success: "Saved!",
  save_status_dialog_missing: "Information incomplete",
  save_status_dialog_error: "Error saving",

  // Gallery

  gallery_home_head: "Gallery",
  show_in_blockly: "Show",
  searchQuery_placeholder: "Search for project title",
  my_projects: "Show only my projects",
  no_projects_found: "No projects found.",
  gallery_filter_board: "Board",
  gallery_filter_all_boards: "All boards",
  gallery_boards_hint: "Which boards does this project work with?",
  gallery_ribbon_all_boards: "All boards",
  delete_project: "Are you sure you want to delete this project?",
  delete: "Delete",
  edit_project: "Edit project",
  confirm: "Confirm",
  /**
   * Login
   */

  login_head: "Login",
  login_osem_account_01: "You need to have an ",
  login_osem_account_02: "Account to login",
  login_lostpassword: "Lost your password?",
  login_createaccount:
    "If you don't have an openSenseMap account please register on ",
  login_remember: "Remember me",
  login_nativeaccount: "Native login",
  login_with: "Login with",
  login_lostpassword: "Forgot your password?",

  /**
   * Navbar
   */
  navbar_blockly: "Blockly",
  navbar_tutorials: "Tutorials",
  navbar_tutorialbuilder: "Create tutorial",
  navbar_gallery: "Gallery",
  navbar_projects: "Projects",
  navbar_teachablesensebox: "Machine Learning",

  navbar_menu: "Menu",
  navbar_login: "Login",
  navbar_account: "Account",
  navbar_logout: "Logout",
  navbar_settings: "Settings",
  navbar_group_code: "Programming",
  navbar_group_learn: "Learn & explore",
  navbar_impressum: "Legal notice",
  navbar_privacy: "Privacy",
  navbar_sensebox_website: "sensebox.de",

  navbar_connect_device: "Connect device",
  navbar_connecting_device: "Connecting …",
  navbar_device_connected: "Device connected",
  navbar_select_bootloader: "Select bootloader port",
  navbar_disconnect_device: "Disconnect device",
  upload_dialog_title: "Upload to senseBox",
  connect_dialog_title: "Connect device",
  connect_dialog_intro:
    "“Connect device” lets the browser obtain the required permissions and prepares your board so you can upload directly from Blockly afterwards.",
  connect_dialog_pick_device: "In the picker, select “%1”.",
  connect_dialog_pick_bootloader: "At the bootloader step, then select “%1”.",
  connect_dialog_button: "Connect",
  connect_dialog_working: "Connecting and preparing board …",
  connect_dialog_grant_title: "Bootloader permission",
  connect_dialog_grant_text:
    "The board is now in download mode and appears as a new USB device. Please select “%1” once to grant the permission.",
  connect_dialog_grant_button: "Select %1",
  connect_dialog_done_title: "Device connected!",
  connect_dialog_done_text:
    "Just press the compile button now to upload directly from Blockly.",
  connect_dialog_error_title: "Connection failed",
  connect_dialog_retry: "Try again",
  connect_dialog_close: "Close",

  /**
   * Codeviewer
   */

  codeviewer_arduino: "Arduino Source Code",
  codeviewer_xml: "XML Blocks",
  codeviewer_simulator: "Simulator",

  /**
   * Overlay
   */

  compile_overlay_head: "Your program is now compiled and downloaded",
  compile_overlay_text: "Then copy it to your senseBox MCU",
  compile_overlay_text_esp32:
    "Then you can transfer it to your MCU-S2 but please be patient for a moment.\n As soon as the program code has been successfully transferred, the RGB LED lights up green.\n This process can take up to 60 seconds.",
  compile_overlay_help: "You need help? Have a look here: ",

  /**
   * Tooltip Viewer
   */

  tooltip_viewer: "Help",
  tooltip_moreInformation: "More information",
  tooltip_moreInformation_02: "Information about the Block",
  tooltip_hint: "Select a Block to show the hint",

  // path: src/components/Blockly/msg/en/ui.js
  /**
   * IDEDrawer
   */
  drawer_ideerror_head: "Oops something went wrong",
  drawer_ideerror_text: "An error occurred while compiling, check your blocks",

  /**
   * Code Editor
   * */
  codeeditor_libraries_head: "Installed Arduino Libraries",
  codeeditor_libraries_text:
    "Below are all arduino libraries which are installed on the compiler. You can use them in your code. For more information click on the library.",
  codeeditor_compile_code: "Compile code",
  codeeditor_save_code: "Download code",
  codeeditor_open_code: "Open code",
  codeeditor_reset_code: "Reset code",
  codeeditor_blockly_code: "Load blockly code",
  codeeditor_compile_progress:
    "Your code will now be compiled and then downloaded to your computer",

  /**
   * Error view
   */

  suggestion_pre_text: "Maybe you should try:",
  display_not_declared: "Initialise the display in the setup() function",
  variable_redeclared:
    "Make sure that you do not use any special characters in your variable names. This includes spaces, asterisks or quotation marks.",
  /**
   * Device Selection
   * */

  deviceselection_head: "Which board are you using?",
  deviceselection_keep_selection:
    "Save my choice (You can change the board later in the settings)",
  deviceselection_footnote:
    "Here you can access the old blockly Version for the",
  deviceselection_footnote_02: "or the",

  /**
   * Sensor Markdown Information
   * */
  sensorinfo_info: "Informationen regarding the Sensor",
  sensorinfo_description: "Description",
  sensorinfo_measurable_phenos: "Measurable Phenomena",
  sensorinfo_manufacturer: "Manufacturer",
  sensorinfo_lifetime: "Lifetime",
  sensorinfo_explanation:
    "This information was fetched from [sensors.wiki](https://sensors.wiki). For more information visit the section on this sensor ",

  /**
   * Compile Dialog
   */
  compile_overlay_compile: "Compilation in progress...",
  compile_overlay_download: "Preparing download...",
  compile_overlay_transfer: "Transfer the file to your senseBox",
  compile_overlay_error: "An error has occurred",
  compile_overlay_app_transfer: "Preparing app transfer...",
  compile_overlay_code_compiled: "Code successfully compiled!",
  compile_overlay_start_transfer: "Start transfer",
  compile_overlay_close: "Close",
  compile_overlay_cancel: "Cancel compilation",
  compile_overlay_head: "Your program is now compiled and downloaded",
  compile_overlay_text: "Then copy it to your senseBox MCU",
  compile_overlay_help: "You need help? Have a look here: ",
  compile: "Compile",
  download: "Download",
  transfer: "Transfer",
  dialog_close: "Back to Blockly",
  goToApp: "Go to the Connect App",
  goToApp_text:
    "The code has been compiled successfully. Start with the transfer by clicking on the button below, redirecting you to the senseBox:connect App ! ",
  goToApp_title: "Over-The-Air Transfer",
  goToApp_embedded: "Go to Transfer Tab",
  goToApp_text_embedded:
    "The code has been compiled successfully. Click the button below to go to the transfer tab and complete the sketch transfer!",

  transfer_headline: "Transfer file",
  transfer_subline: "Drag the file from your downloads folder to the senseBox",
  steps_to_transfer: "Steps for transfer:",

  step_1: "1. Open the Downloads folder",
  file: "2. Find the file ",
  step_2: "",
  mcu_to_learnmode:
    "3. Set the MCU to learning mode (press the red reset button twice quickly)",
  step_3_mcu: "4. Drag and drop {filename}.bin onto the senseBox",
  step_3_esp32: "3. Drag and drop {filename}.bin onto the senseBox",

  // Labels for the icons below (Steps row)
  transfer_label_downloads: "Downloads",
  transfer_label_file: "{filename}.bin",
  transfer_label_sensebox: "senseBox",

  // Help link
  need_help: "Need help?",
  compile_overlay_help_2: "Check out our documentation!",

  button_register: "Register now",
  register_head: "Create your account",
  labels_confirm_password: "Confirm password",
  messages_password_mismatch: "Passwords do not match.",
  messages_password_too_short: "Password must be at least 6 characters.",
  messages_register_error: "Please fill in all fields.",
  already_have_account: "Already have an account?",
  no_account: "If you don't have an account ",
  register_success_head: "Account created!",
  register_success_message: "Your account has been successfully created.",
  register_success_login_prompt: "You can now log in with your credentials.",

  /**
   * UI refresh
   */
  settings_subtitle: "Adjust language, editor and board to your needs.",
  settings_group_general: "General",
  settings_group_editor: "Editor",
  settings_group_board: "Board & compiling",
  settings_language_changed: "Language changed",
  settings_board_changed: "Board changed",
  settings_compiler_changed: "Compiler changed successfully",
  deviceselection_subtitle:
    "You can change the board at any time in the navigation bar or in the settings.",
  deviceselection_desc_esp: "With WiFi – the current senseBox board",
  deviceselection_desc_eye: "Your introduction to camera and AI",
  deviceselection_desc_mcu: "The first-generation senseBox",
  rename_title_gallery: "Change project details",
  rename_title_project: "Rename project",
  rename_title_new: "Name project",
  rename_text_gallery:
    "Enter a title and a description for the gallery project.",
  rename_text: "Enter a name for your project.",
  rename_label_title: "Project title",
  rename_label_description: "Project description",
  deleteProjectDialog_headline: "Delete project?",
  deleteProjectDialog_text:
    "The project will be deleted permanently. This cannot be undone.",
  save_gallery_prefix: "gallery ",
  save_gallery_update: "Update gallery project",
  save_gallery_create: "Create gallery project",
  save_gallery_title: "Add a project description",
  save_gallery_text:
    "Briefly describe what your project does. The description is shown in the gallery.",
  save_own_title: "Save as your own project?",
  save_own_text:
    "You are not the creator of this project. Do you want to save it as your own project?",
  save_own_button: "Save as own project",
  share_link_text: "You can share your program using the following link:",
  share_link_text_embedded:
    "You can open your program in the senseBox Connect app using the following link:",
  share_download_qr: "Download QR code",
  share_unit_days: "days",
  share_unit_hours: "hours",
  share_unit_minutes: "minutes",
  share_valid_remaining_1:
    "The project has already been shared. The link is valid for at least",
  share_valid_remaining_2: "more.",
  share_valid_new_1: "The link is now valid for",
  share_valid_new_2: "days.",
  auth_toggle_password: "Show or hide password",
  reset_request_text:
    "Enter your email address to receive a link to reset your password.",
  reset_request_email: "Email address",
  reset_request_button: "Send link",
  reset_request_success: "If the email exists, a link has been sent.",
  reset_request_fail: "Error sending the email.",
  reset_request_missing: "Please enter your email address.",
  reset_title: "Set a new password",
  reset_subtitle: "Enter your new password.",
  reset_new_password: "New password",
  reset_confirm_password: "Confirm new password",
  reset_button: "Set password",
  reset_success: "Password reset successfully!",
  reset_success_snackbar: "Password reset successfully. You can log in now.",
  reset_fail: "Error resetting the password.",
  reset_fail_unknown: "An unknown error occurred.",
  reset_invalid_link: "Invalid reset link. Please request a new link.",
  register_breadcrumb: "Register",
  register_title: "Create account",
  register_subtitle: "Save and share your projects with an account.",
  register_email: "Email",
  register_button: "Register",
  register_error_missing: "Please enter email and password.",
  register_error_failed: "Registration failed.",
  register_error_server: "Server error during registration.",
  register_success_title: "Account created successfully!",
  register_success_to_login: "Go to login",
  account_head: "Account",
  account_name: "Username",
  account_email: "Email",
  account_boxes: "Your senseBoxes",
  account_osem_info_1: "All information comes from",
  account_osem_info_2: "and can be managed there.",
  account_no_boxes_1: "You have not registered a senseBox yet. Visit",
  account_no_boxes_2: "to register a senseBox.",
  account_model: "Model",
  account_location: "Location",
  account_sensors: "Sensors",
  projects_head: "Projects",
  projects_subtitle: "All your saved projects in one place.",
  projects_new: "New project",
  projects_empty_title: "There are no projects yet.",
  projects_empty_text:
    "Create your own project now or get inspired by examples in the gallery.",
  projects_delete_success: "Your project was deleted successfully.",
  projects_gallery_delete_success:
    "Your gallery project was deleted successfully.",
  projects_not_found: "The requested project could not be found.",
  gallery_head: "Gallery",
  notfound_breadcrumb: "Error",
  notfound_button_home: "Go to start page",
  faq_subtitle: "Answers to frequently asked questions.",
  codeeditor_format_code: "Format code",
  codeeditor_osem_codes: "Your openSenseMap codes",
  navbar_tour: "Start tour",
  errorboundary_head: "Something went wrong.",
  errorboundary_text:
    "Resetting the local storage usually fixes this. Your cached workspace will be removed.",
  errorboundary_button: "Reset local storage",
  cookies_text: "This website uses cookies to enhance the user experience.",
  cookies_button: "Okay!",
  button_save: "Save",
  settings_renderer_thrasos_hint: "Classic Blockly look",
  settings_renderer_zelos_hint: "Larger blocks, ideal for touch",
  codeeditor_board_select: "Select board",
  codeeditor_serial_monitor: "Serial monitor",
  codeeditor_libraries_tab: "Libraries",
  codeeditor_libraries_search: "Search library",
  codeeditor_libraries_empty: "No libraries found.",
  codeeditor_libraries_author: "Author",
  codeeditor_osem_text:
    "Load the code of one of your senseBoxes from openSenseMap into the editor.",
  codeeditor_close_panel: "Close panel",
  codeeditor_saved: "Saved automatically",
  codeeditor_saving: "Saving …",
  codeeditor_line: "Ln",
  codeeditor_column: "Col",
  serial_connect: "Connect",
  serial_disconnect: "Disconnect",
  serial_baudrate: "Baud rate",
  serial_timestamps: "Timestamps",
  serial_clear: "Clear",
  serial_empty: "No output yet. Connect your senseBox to see its data here.",
  serial_unsupported:
    "Your browser does not support the serial monitor. Please use Chrome or Edge.",
  codeeditor_upload_code: "Compile and upload",
  codeeditor_connected_to: "Connected to",
  codeeditor_not_connected: "No device connected",
  serial_upload_paused: "Disconnected for the upload",
  serial_reconnecting: "Reconnecting …",
  serial_reconnected: "Reconnected",
  serial_reconnect_failed: "Automatic reconnect failed. Please connect again.",
  codeeditor_no_blockly_code:
    "There is no Blockly code yet. Create a program in the Blockly editor first.",
  codeviewer_switch: "Switch view",
  codeviewer_copy: "Copy code",
  codeviewer_copied: "Copied!",
  tooltip_documentation: "Open documentation",
  tooltip_select_block: "Click on a block to learn more about it here.",
  // classroom mode
  navbar_classrooms: "Classrooms",
  navbar_classroom_my: "My classroom",
  navbar_classroom_join: "Join classroom",
  navbar_classroom_leave: "Leave classroom",
  classroom_list_subtitle:
    "Create classrooms so your students can save projects without an account.",
  classroom_new: "New classroom",
  classroom_empty_title: "You don't have a classroom yet.",
  classroom_empty_text:
    "Create a classroom, add nicknames and share the join code with your class.",
  classroom_create_text:
    "Enter a name and the nicknames of your students. You will then get a join code.",
  classroom_label_name: "Classroom name",
  classroom_label_nicknames: "Nicknames (one per line)",
  classroom_nicknames_helper:
    "Don't use real names. Each nickname may only be used once per classroom.",
  classroom_button_create: "Create",
  classroom_button_add: "Add",
  classroom_students_count: "nicknames",
  classroom_projects_count: "projects",
  classroom_closed: "Closed",
  classroom_last_activity: "Last change",
  classroom_no_activity: "No changes yet",
  classroom_student_active: "Active right now (change in the last 5 minutes)",
  classroom_tour: "Tour",
  classroom_code: "Join code",
  classroom_code_text:
    "Students join via “Join classroom” in the sidebar with this code and their nickname.",
  classroom_code_copy: "Copy code",
  classroom_code_copied: "Code copied",
  classroom_code_regenerate: "Generate new code",
  classroom_code_regenerate_text:
    "The old code will stop working. Students who already joined stay logged in.",
  classroom_open_switch: "Classroom open",
  classroom_open_switch_text:
    "New students can't join a closed classroom. Students who already joined can keep working and saving.",
  classroom_delete: "Delete classroom",
  classroom_delete_text:
    "The classroom will be deleted permanently, including all nicknames and projects.",
  classroom_delete_success: "The classroom was deleted.",
  classroom_refresh: "Refresh",
  classroom_students: "Students",
  classroom_students_add: "Add nicknames",
  classroom_student_remove: "Remove nickname",
  classroom_student_remove_text:
    "The nickname and all of its projects will be deleted. The student will be logged out.",
  classroom_students_empty: "No nicknames added yet.",
  classroom_nickname: "Nickname",
  classroom_projects: "Projects",
  classroom_project_view: "View",
  classroom_project_readonly: "View only",
  classroom_project_readonly_hint:
    "You can't change this project. Use save to create your own copy.",
  classroom_error_duplicates: "These nicknames already exist:",
  classroom_error_generic: "That didn't work. Please try again.",
  classroom_not_found: "The classroom could not be found.",
  classroom_retry: "Try again",
  classroom_join_subtitle:
    "Log in with the code from your teacher and your nickname.",
  classroom_join_button: "Join",
  classroom_join_invalid: "Code or nickname is not correct.",
  classroom_join_closed: "This classroom is closed.",
  classroom_join_logged_in:
    "You are currently logged in. Log out to join a classroom as a student.",
  classroom_session_ended:
    "You were logged out of the classroom because it was deleted or your nickname was removed.",
  classroom_my_subtitle: "Logged in as",
  classroom_my_empty_title: "You haven't saved any projects yet.",
  classroom_my_empty_text:
    "Build a program and click save in the toolbar – it will show up here.",
  classroom_project_rename: "Rename",
  classroom_project_delete: "Delete project",
  classroom_project_delete_text:
    "Do you really want to delete this project? Your teacher won't be able to see it anymore either.",
  classroom_project_default_title: "My project",
  classroom_leave_dialog_title: "Leave classroom?",
  classroom_leave_dialog_text:
    "Your projects stay in the classroom. You can rejoin at any time with the code and your nickname.",
  classroom_save_tooltip: "Save to classroom (also saved automatically)",
  classroom_save_success: "Saved to classroom.",
  classroom_save_dialog_title: "Save to classroom",
  classroom_save_dialog_where:
    "Your project will be saved in the classroom %1 under the nickname %2.",
  classroom_save_status_new: "Not saved yet",
  classroom_save_status_unsaved: "Unsaved changes",
  classroom_save_status_just: "Just saved",
  classroom_save_status_saved: "Saved",
  classroom_save_fail: "Saving to the classroom failed.",
};
