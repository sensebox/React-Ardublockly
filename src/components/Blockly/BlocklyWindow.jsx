import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import PropTypes from "prop-types";

import * as Blockly from "blockly/core";
import "./blocks/index";
import "@/components/Blockly/generator/arduino/index";
import "@/components/Blockly/generator/basic/index";

import { onChangeWorkspace, clearStats } from "../../actions/workspaceActions";
import { ZoomToFitControl } from "@blockly/zoom-to-fit";
import { BackpackWithFeedback } from "./helpers/BackpackWithFeedback";
import Snackbar from "../Snackbar";
import { initialXml } from "./initialXml.js";
import { getMaxInstances } from "./helpers/maxInstances";
import { ensureStartBlock } from "./helpers/ensureStartBlock";
import { withoutUndo } from "./helpers/withoutUndo";
import {
  DOC_XML_MENU_ID,
  DOC_SVG_MENU_ID,
  DOC_PNG_MENU_ID,
  blockToDocXml,
  applyDocMode,
} from "./helpers/docMode";
import { blockToSvg, imageToBlob } from "./helpers/exportImage";
import { saveAs } from "file-saver";
import {
  EMBEDDED_BLOCKLY_CONFIG,
  DEFAULT_BLOCKLY_CONFIG,
} from "../../config/embeddedConfig";

import BlocklySvg from "./BlocklySvg";

import "blockly/blocks";
import { BlocklyComponent } from "./BlocklyComponent";

export default function BlocklyWindow(props) {
  const dispatch = useDispatch();
  const store = useStore();
  const wrapperRef = useRef(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
    key: 0,
  });

  const showBackpackFeedback = useCallback(() => {
    console.log("Block added to backpack, showing feedback");
    setSnackbar({
      open: true,
      message:
        Blockly.Msg.backpack_add_success || "Block im Rucksack gespeichert!",
      type: "success",
      key: Date.now(),
    });
  }, []);
  const renderer = useSelector((state) => state.general.renderer);
  const sounds = useSelector((state) => state.general.sounds);
  const language = useSelector((state) => state.general.language);
  const selectedBoard = useSelector((state) => state.board.board);
  const isEmbedded = useSelector((state) => state.general.embeddedMode);
  const docMode = useSelector((state) => state.general.docMode);

  const {
    svg,
    blockDisabled,
    blocklyCSS,
    initialXml: initialXmlProp,
    zoomControls,
    zoom,
    grid,
    move,
    readOnly,
    tutorial,
    onWorkspaceChanged,
    preserveWorkspaceOnBoardChange,
  } = props;

  // One-time workspace setup
  useEffect(() => {
    const ws = Blockly.getMainWorkspace();
    if (!ws) return;

    dispatch(onChangeWorkspace({}));
    dispatch(clearStats());

    // In doc mode single blocks stay enabled and the start block can be
    // deleted (documentation examples)
    const orphanDisabler = (event) => {
      if (!docMode) {
        Blockly.Events.disableOrphans(event);
      } else if (
        event.type === Blockly.Events.BLOCK_CREATE ||
        event.type === Blockly.Events.BLOCK_MOVE
      ) {
        applyDocMode(ws);
      }
    };
    ws.addChangeListener(orphanDisabler);
    if (docMode) applyDocMode(ws);

    const onAnyChange = (event) => {
      dispatch(onChangeWorkspace(event));
      if (blockDisabled && !docMode) {
        Blockly.Events.disableOrphans(event);
      }
    };
    ws.addChangeListener(onAnyChange);

    // 🔥 NEU: Listener für Workspace-Änderungen, die ein Speichern auslösen
    const onWorkspaceChangedListener = (event) => {
      // 🔥 Reagiere nur auf Events, die eine *beendete* Änderung anzeigen
      if (
        // Ziehen beendet
        // Block erstellt/gelöscht
        event.type === Blockly.Events.BLOCK_CREATE ||
        event.type === Blockly.Events.BLOCK_DELETE
      ) {
        // 🔥 Rufe das Callback auf
        if (onWorkspaceChanged) {
          // Kein setTimeout 0 nötig, da END_DRAG nur einmal am Ende kommt
          onWorkspaceChanged();
        }
      }
      // Alles andere (z.B. BLOCK_MOVE, SELECT, UI) wird ignoriert
    };
    ws.addChangeListener(onWorkspaceChangedListener);

    // UI helpers
    Blockly.svgResize(ws);

    const componentManager = ws.getComponentManager();

    let zoomToFit = null;
    if (!isEmbedded && !componentManager.getComponent("zoomToFit")) {
      zoomToFit = new ZoomToFitControl(ws);
      zoomToFit.init();
    }

    // Only initialize backpack if not already present
    let backpack = null;
    const existingBackpack = componentManager.getComponent("backpack");
    if (!existingBackpack) {
      backpack = new BackpackWithFeedback(ws, {
        onAdd: () => {
          showBackpackFeedback();
        },
      });
      backpack.init();
    }

    // Doc mode: copy a single block as XML for documentation pages
    const menu = Blockly.ContextMenuRegistry.registry;
    if (docMode && !menu.getItem(DOC_XML_MENU_ID)) {
      menu.register({
        id: DOC_XML_MENU_ID,
        scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
        weight: 0,
        displayText: () => Blockly.Msg.docs_copy_xml,
        preconditionFn: () => "enabled",
        callback: ({ block }) => {
          navigator.clipboard
            .writeText(blockToDocXml(block, store.getState().board.board))
            .then(() =>
              setSnackbar({
                open: true,
                message: Blockly.Msg.codeviewer_copied,
                type: "success",
                key: Date.now(),
              }),
            );
        },
      });
    }
    // Doc mode: download a single block (without the blocks below it) as
    // image for printed documentation
    const docImageMenuItems = [
      [DOC_SVG_MENU_ID, "svg", () => Blockly.Msg.docs_save_svg],
      [DOC_PNG_MENU_ID, "png", () => Blockly.Msg.docs_save_png],
    ];
    if (docMode) {
      docImageMenuItems.forEach(([id, format, displayText], i) => {
        if (menu.getItem(id)) return;
        menu.register({
          id,
          scopeType: Blockly.ContextMenuRegistry.ScopeType.BLOCK,
          weight: 0.1 + i * 0.1,
          displayText,
          preconditionFn: () => "enabled",
          callback: async ({ block }) => {
            const image = await blockToSvg(block);
            if (!image) return;
            saveAs(await imageToBlob(image, format), `${block.type}.${format}`);
          },
        });
      });
    }

    // Cleanup: remove listeners and dispose plugins
    return () => {
      if (ws && onAnyChange) ws.removeChangeListener(onAnyChange);
      if (ws && orphanDisabler) ws.removeChangeListener(orphanDisabler);
      if (ws && onWorkspaceChangedListener)
        ws.removeChangeListener(onWorkspaceChangedListener);
      if (zoomToFit) zoomToFit.dispose();
      if (backpack) backpack.dispose();
      [DOC_XML_MENU_ID, DOC_SVG_MENU_ID, DOC_PNG_MENU_ID].forEach((id) => {
        if (menu.getItem(id)) menu.unregister(id);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEmbedded]);

  // Handle board change → reload XML (from localStorage or fallback).
  // With preserveWorkspaceOnBoardChange the current blocks are re-created
  // instead, so board-dependent dropdowns update without losing the content.
  useEffect(() => {
    const ws = Blockly.getMainWorkspace();
    if (!ws) return;
    let xml = null;
    if (preserveWorkspaceOnBoardChange) {
      xml = Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(ws));
    }
    if (!xml) xml = localStorage.getItem("autoSaveXML");
    if (!xml) xml = initialXml;
    withoutUndo(ws, () => {
      try {
        const xmlDom = Blockly.utils.xml.textToDom(xml);
        Blockly.Xml.clearWorkspaceAndLoadFromXml(xmlDom, ws);
      } catch (e) {
        console.warn("Failed to load XML on board change:", e);
        ws.clear();
        ensureStartBlock(ws);
      }
    });
    Blockly.svgResize(ws);
  }, [selectedBoard]);

  // Ensure current XML is rendered when initialXml changes and SVG mode is off
  useEffect(() => {
    if (svg) return; // in SVG mode, BlocklySvg übernimmt Render-Update
    const ws = Blockly.getMainWorkspace();
    if (!ws) return;
    const xml = initialXmlProp || initialXml;
    withoutUndo(ws, () => {
      try {
        ws.clear();
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), ws);
      } catch (e) {
        console.warn("Failed to apply initialXml:", e);
        ensureStartBlock(ws);
      }
      ensureStartBlock(ws);
    });
    Blockly.svgResize(ws);
  }, [initialXmlProp, svg]);

  // Language change → rehydrate XML (preserve current or autosave)
  useEffect(() => {
    const ws = Blockly.getMainWorkspace();
    if (!ws) return;
    let xml = localStorage.getItem("autoSaveXML");
    if (!xml) xml = initialXml;
    withoutUndo(ws, () => {
      try {
        const xmlDom = Blockly.utils.xml.textToDom(xml);
        Blockly.Xml.clearWorkspaceAndLoadFromXml(xmlDom, ws);
      } catch (e) {
        console.warn("Failed to reload on language change:", e);
        ws.clear();
        ensureStartBlock(ws);
      }
    });
    Blockly.svgResize(ws);
  }, [language]);

  // Debounced window resize → svgResize
  useEffect(() => {
    const ws = Blockly.getMainWorkspace();
    if (!ws) return;
    let t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => Blockly.svgResize(ws), 150);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // resize alongside container
  useEffect(() => {
    const container = wrapperRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    let t;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        const ws = Blockly.getMainWorkspace();
        if (ws) Blockly.svgResize(ws);
      }, 50);
    });
    ro.observe(container);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  // Compute zoom/grid/move config with sensible defaults
  const zoomConfig = useMemo(() => {
    if (zoom !== undefined) return zoom;

    // Use embedded config for embedded mode, default config otherwise
    const baseConfig = isEmbedded
      ? EMBEDDED_BLOCKLY_CONFIG.zoom
      : DEFAULT_BLOCKLY_CONFIG.zoom;

    return {
      ...baseConfig,
      controls: zoomControls !== undefined ? zoomControls : baseConfig.controls,
    };
  }, [zoom, zoomControls, isEmbedded]);

  const gridConfig = useMemo(() => {
    if (grid === undefined || grid === false) return {};

    if (typeof grid === "object") return grid;

    return isEmbedded
      ? EMBEDDED_BLOCKLY_CONFIG.grid
      : DEFAULT_BLOCKLY_CONFIG.grid;
  }, [grid, isEmbedded]);

  const moveConfig = useMemo(() => {
    if (move === undefined || move === false) return {};

    if (typeof move === "object") return move;

    return isEmbedded
      ? EMBEDDED_BLOCKLY_CONFIG.move
      : DEFAULT_BLOCKLY_CONFIG.move;
  }, [move, isEmbedded]);

  const containerStyles = isEmbedded
    ? {
        height: "100%",
        width: "100%",
      }
    : {};

  return (
    <>
      <div
        ref={wrapperRef}
        style={
          tutorial
            ? {
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                height: "100%",
              }
            : { containerStyles }
        }
      >
        <BlocklyComponent
          style={svg ? { height: 0 } : blocklyCSS}
          readOnly={readOnly !== undefined ? readOnly : false}
          renderer={renderer}
          sounds={sounds}
          maxInstances={getMaxInstances()}
          zoom={zoomConfig}
          grid={gridConfig}
          media={__BLOCKLY_MEDIA_PATH__}
          move={moveConfig}
          initialXml={initialXmlProp ? initialXmlProp : initialXml}
        />
        {svg && initialXmlProp ? (
          <BlocklySvg initialXml={initialXmlProp} />
        ) : null}
      </div>
      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
    </>
  );
}

BlocklyWindow.propTypes = {
  svg: PropTypes.bool,
  blockDisabled: PropTypes.bool,
  blocklyCSS: PropTypes.object,
  initialXml: PropTypes.string,
  zoomControls: PropTypes.bool,
  zoom: PropTypes.object,
  grid: PropTypes.oneOfType([PropTypes.bool, PropTypes.object]),
  move: PropTypes.oneOfType([PropTypes.bool, PropTypes.object]),
  readOnly: PropTypes.bool,
  preserveWorkspaceOnBoardChange: PropTypes.bool,
};
