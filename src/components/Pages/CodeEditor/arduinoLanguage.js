/**
 * Arduino (C++) language + light theme for Monaco, modelled after the
 * colours of the Arduino IDE: control keywords olive, types and constants
 * teal, Arduino functions orange, comments grey.
 */

import theme from "@/theme";

export const ARDUINO_LANGUAGE = "arduino";
export const ARDUINO_THEME = "arduino-light";

// Text and comment colours, shared with the serial monitor via the MUI theme.
const FOREGROUND = theme.palette.code.foreground;
const MUTED = theme.palette.code.muted;

const keywords = [
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "return",
  "goto",
  "sizeof",
  "new",
  "delete",
  "class",
  "struct",
  "enum",
  "union",
  "public",
  "private",
  "protected",
  "typedef",
  "namespace",
  "using",
  "template",
  "typename",
  "virtual",
  "static",
  "const",
  "volatile",
  "extern",
  "inline",
  "auto",
  "register",
  "this",
  "operator",
  "friend",
  "try",
  "catch",
  "throw",
  "constexpr",
  "nullptr",
  "PROGMEM",
];

const typeKeywords = [
  "void",
  "bool",
  "boolean",
  "char",
  "unsigned",
  "signed",
  "short",
  "int",
  "long",
  "float",
  "double",
  "byte",
  "word",
  "String",
  "size_t",
  "uint8_t",
  "uint16_t",
  "uint32_t",
  "uint64_t",
  "int8_t",
  "int16_t",
  "int32_t",
  "int64_t",
];

const constants = [
  "HIGH",
  "LOW",
  "INPUT",
  "OUTPUT",
  "INPUT_PULLUP",
  "INPUT_PULLDOWN",
  "LED_BUILTIN",
  "true",
  "false",
  "PI",
  "HALF_PI",
  "TWO_PI",
  "DEG_TO_RAD",
  "RAD_TO_DEG",
  "DEC",
  "HEX",
  "OCT",
  "BIN",
  "CHANGE",
  "RISING",
  "FALLING",
  "LSBFIRST",
  "MSBFIRST",
  "NULL",
];

const builtins = [
  // structure
  "setup",
  "loop",
  // digital / analog I/O
  "pinMode",
  "digitalWrite",
  "digitalRead",
  "analogRead",
  "analogWrite",
  "analogReference",
  "analogReadResolution",
  "analogWriteResolution",
  // time
  "delay",
  "delayMicroseconds",
  "millis",
  "micros",
  // advanced I/O
  "tone",
  "noTone",
  "pulseIn",
  "pulseInLong",
  "shiftOut",
  "shiftIn",
  // interrupts
  "attachInterrupt",
  "detachInterrupt",
  "interrupts",
  "noInterrupts",
  "digitalPinToInterrupt",
  // math
  "map",
  "constrain",
  "min",
  "max",
  "abs",
  "pow",
  "sqrt",
  "sq",
  "sin",
  "cos",
  "tan",
  "random",
  "randomSeed",
  "round",
  "floor",
  "ceil",
  // bits and bytes
  "bitRead",
  "bitWrite",
  "bitSet",
  "bitClear",
  "bit",
  "lowByte",
  "highByte",
  // communication objects
  "Serial",
  "Serial1",
  "Serial2",
  "Wire",
  "SPI",
  "WiFi",
  "SD",
  // common methods
  "begin",
  "end",
  "print",
  "println",
  "printf",
  "write",
  "read",
  "available",
  "peek",
  "flush",
  "parseInt",
  "parseFloat",
  "readString",
  "readStringUntil",
  "setTimeout",
  "beginTransmission",
  "endTransmission",
  "requestFrom",
  "setCursor",
  "clearDisplay",
  "display",
  "setTextSize",
  "setTextColor",
];

export function registerArduino(monaco) {
  const alreadyRegistered = monaco.languages
    .getLanguages()
    .some((lang) => lang.id === ARDUINO_LANGUAGE);

  if (!alreadyRegistered) {
    monaco.languages.register({
      id: ARDUINO_LANGUAGE,
      extensions: [".ino"],
      aliases: ["Arduino", "arduino"],
    });

    monaco.languages.setLanguageConfiguration(ARDUINO_LANGUAGE, {
      comments: { lineComment: "//", blockComment: ["/*", "*/"] },
      brackets: [
        ["{", "}"],
        ["[", "]"],
        ["(", ")"],
      ],
      autoClosingPairs: [
        { open: "{", close: "}" },
        { open: "[", close: "]" },
        { open: "(", close: ")" },
        { open: '"', close: '"', notIn: ["string"] },
        { open: "'", close: "'", notIn: ["string", "comment"] },
        { open: "/*", close: " */", notIn: ["string"] },
      ],
      surroundingPairs: [
        { open: "{", close: "}" },
        { open: "[", close: "]" },
        { open: "(", close: ")" },
        { open: '"', close: '"' },
        { open: "'", close: "'" },
      ],
      indentationRules: {
        increaseIndentPattern: /^.*\{[^}"']*$/,
        decreaseIndentPattern: /^\s*\}/,
      },
    });

    monaco.languages.setMonarchTokensProvider(ARDUINO_LANGUAGE, {
      defaultToken: "",
      keywords,
      typeKeywords,
      constants,
      builtins,
      symbols: /[=><!~?:&|+\-*/^%]+/,
      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|[0-7]{1,3})/,

      tokenizer: {
        root: [
          // #include <Library.h>
          [
            /(#\s*include)(\s*)(<[^>]*>|"[^"]*")/,
            ["keyword.directive", "", "string.include"],
          ],
          // other preprocessor directives
          [/#\s*[a-zA-Z_]\w*/, "keyword.directive"],

          // function calls
          [
            /[a-zA-Z_]\w*(?=\s*\()/,
            {
              cases: {
                "@builtins": "predefined.function",
                "@keywords": "keyword",
                "@typeKeywords": "type",
                "@default": "function",
              },
            },
          ],
          // identifiers and keywords
          [
            /[a-zA-Z_]\w*/,
            {
              cases: {
                "@typeKeywords": "type",
                "@keywords": "keyword",
                "@constants": "constant",
                "@builtins": "predefined",
                "@default": "identifier",
              },
            },
          ],

          { include: "@whitespace" },

          [/[{}()[\]]/, "@brackets"],
          [/@symbols/, "operator"],

          // numbers
          [/\d*\.\d+([eE][-+]?\d+)?[fF]?/, "number.float"],
          [/0[xX][0-9a-fA-F]+[uUlL]*/, "number.hex"],
          [/0[bB][01]+[uUlL]*/, "number.binary"],
          [/\d+[uUlL]*/, "number"],

          [/[;,.]/, "delimiter"],

          // strings and chars
          [/"([^"\\]|\\.)*$/, "string.invalid"],
          [/"/, "string", "@string"],
          [/'[^\\']'/, "string.char"],
          [/'@escapes'/, "string.char"],
        ],

        whitespace: [
          [/[ \t\r\n]+/, ""],
          [/\/\*/, "comment", "@comment"],
          [/\/\/.*$/, "comment"],
        ],

        comment: [
          [/[^/*]+/, "comment"],
          [/\*\//, "comment", "@pop"],
          [/[/*]/, "comment"],
        ],

        string: [
          [/[^\\"]+/, "string"],
          [/@escapes/, "string.escape"],
          [/\\./, "string.escape.invalid"],
          [/"/, "string", "@pop"],
        ],
      },
    });
  }

  monaco.editor.defineTheme(ARDUINO_THEME, {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "728E00", fontStyle: "bold" },
      { token: "keyword.directive", foreground: "5E6D03" },
      { token: "type", foreground: "00979D" },
      { token: "constant", foreground: "00979D" },
      { token: "predefined", foreground: "D35400" },
      { token: "predefined.function", foreground: "D35400" },
      { token: "function", foreground: FOREGROUND.slice(1) },
      { token: "identifier", foreground: FOREGROUND.slice(1) },
      { token: "comment", foreground: MUTED.slice(1), fontStyle: "italic" },
      { token: "string", foreground: "005C5F" },
      { token: "string.include", foreground: "005C5F" },
      { token: "string.char", foreground: "005C5F" },
      { token: "string.escape", foreground: "00979D" },
      { token: "number", foreground: "8A7B52" },
      { token: "operator", foreground: FOREGROUND.slice(1) },
      { token: "delimiter", foreground: FOREGROUND.slice(1) },
    ],
    colors: {
      "editor.background": "#FFFFFF",
      "editor.foreground": FOREGROUND,
      "editor.lineHighlightBackground": "#F2F7F7",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#7FCBCD66",
      "editor.inactiveSelectionBackground": "#7FCBCD33",
      "editorCursor.foreground": FOREGROUND,
      "editorLineNumber.foreground": "#B8C2C4",
      "editorLineNumber.activeForeground": FOREGROUND,
      "editorIndentGuide.background": "#ECF1F1",
      "editorIndentGuide.activeBackground": "#C9D2D2",
      "editorBracketMatch.background": "#7FCBCD40",
      "editorBracketMatch.border": "#00979D",
      "editorGutter.background": "#FAFBFB",
    },
  });
}
