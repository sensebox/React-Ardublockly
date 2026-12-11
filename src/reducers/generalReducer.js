import {
  VISIT,
  LANGUAGE,
  RENDERER,
  SOUNDS,
  STATISTICS,
  PLATFORM,
  COMPILER,
  EMBEDDED_MODE,
  AI_MODEL_UPLOAD,
  AI_MODEL_CLEAR,
} from "../actions/types";
import { initialDocMode } from "@/components/Blockly/helpers/docMode";

const initialLanguage = () => {
  if (window.localStorage.getItem("locale")) {
    return window.localStorage.getItem("locale");
  }
  if (navigator.language === "de-DE") {
    return "de_DE";
  }
  return "de_DE";
};

const initialPlatform = () => {
  return getPlatform();
};

const initialCompiler = () => {
  return (
    import.meta.env.VITE_INITIAL_COMPILER_URL || "https://compile.sensebox.de"
  );
};

const initialSounds = () => {
  if (window.localStorage.getItem("sounds")) {
    return window.localStorage.getItem("sounds");
  } else {
    return false;
  }
};

export const getPlatform = () => {
  if (window.localStorage.getItem("platform")) {
    return JSON.parse(window.localStorage.getItem("platform"));
  }
  var userAgent = window.navigator.userAgent,
    platform = window.navigator.platform,
    macosPlatforms = ["Macintosh", "MacIntel", "MacPPC", "Mac68K"],
    windowsPlatforms = ["Win32", "Win64", "Windows", "WinCE"],
    iosPlatforms = ["iPhone", "iPad", "iPod"],
    os = null;
  if (macosPlatforms.indexOf(platform) !== -1) {
    os = false;
  } else if (iosPlatforms.indexOf(platform) !== -1) {
    os = true;
  } else if (windowsPlatforms.indexOf(userAgent) !== -1) {
    os = false;
  } else if (/Android/.test(userAgent)) {
    os = true;
  } else if (!os && /Linux/.test(platform)) {
    os = false;
  }
  return os;
};

const initialSessionId = () => {
  const key = "sessionId";
  const existing = window.sessionStorage.getItem(key);
  if (existing) return existing;
  const id =
    Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  window.sessionStorage.setItem(key, id);
  return id;
};

// Geras was removed as an option – a stored "geras" falls back to Thrasos
const RENDERERS = ["thrasos", "zelos"];
const initialRenderer = () => {
  const stored = window.localStorage.getItem("renderer");
  return RENDERERS.includes(stored) ? stored : "thrasos";
};

const initialStatistics = () => {
  if (window.localStorage.getItem("statistics")) {
    return JSON.parse(window.localStorage.getItem("statistics"));
  }
  return false;
};

const parseCategoryLabels = (code) => {
  if (!code) return [];
  const match = code.match(
    /const\s+char\s*\*\s*kCategoryLabels\s*\[.*?\]\s*=\s*\{([^}]+)\}/,
  );
  if (!match) return [];
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
};

const initialAiModel = () => {
  const stored = window.localStorage.getItem("aiModelCode");
  if (!stored) return { code: null, filename: null, labels: [] };
  const parsed = JSON.parse(stored);
  // Re-parse labels in case they were not stored (e.g. uploaded before this change)
  if (!parsed.labels || !parsed.labels.length) {
    parsed.labels = parseCategoryLabels(parsed.code);
  }
  return parsed;
};

const initialState = {
  pageVisits: 0, // detect if previous URL was
  language: initialLanguage(),
  renderer: initialRenderer(),
  sounds: initialSounds(),
  aiModel: initialAiModel(),
  statistics: initialStatistics(),
  platform: initialPlatform(),
  compiler: initialCompiler(),
  embeddedMode: false,
  // ?docMode=true: for creating documentation examples (see helpers/docMode)
  docMode: initialDocMode(),
  sessionId: initialSessionId(),
};

export default function foo(state = initialState, action) {
  switch (action.type) {
    case VISIT:
      return {
        ...state,
        pageVisits: (state.pageVisits += 1),
      };
    case LANGUAGE:
      return {
        ...state,
        language: action.payload,
      };
    case PLATFORM:
      window.localStorage.setItem("platform", action.payload);
      return {
        ...state,
        platform: action.payload,
      };
    case RENDERER:
      window.localStorage.setItem("renderer", action.payload);
      return {
        ...state,
        renderer: action.payload,
      };
    case SOUNDS:
      window.localStorage.setItem("sounds", action.payload);
      return {
        ...state,
        sounds: action.payload,
      };
    case STATISTICS:
      window.localStorage.setItem("statistics", action.payload);
      return {
        ...state,
        statistics: action.payload,
      };
    case COMPILER:
      return {
        ...state,
        compiler: action.payload,
      };
    case EMBEDDED_MODE:
      return {
        ...state,
        embeddedMode: action.payload,
      };
    case AI_MODEL_UPLOAD:
      window.localStorage.setItem(
        "aiModelCode",
        JSON.stringify(action.payload),
      );
      return {
        ...state,
        aiModel: action.payload,
      };
    case AI_MODEL_CLEAR:
      window.localStorage.removeItem("aiModelCode");
      return {
        ...state,
        aiModel: { code: null, filename: null },
      };
    default:
      return state;
  }
}
