import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import DOMPurify from "dompurify";
import * as Blockly from "blockly/core";
import "@/components/Blockly/blocks/index";
import "@/components/Blockly/generator/basic/index";
import "@/components/Blockly/generator/arduino/index";

// Styles that Blockly sets with CSS and that the SVG needs inline
const INLINE_STYLE_PROPERTIES = [
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "opacity",
  "display",
  "font-family",
  "font-size",
  "font-weight",
  "dominant-baseline",
  "text-anchor",
  "white-space",
];

/**
 * Copies the computed styles of all elements of `source` onto the same
 * elements of its clone `target`.
 * @param {Element} source rendered element
 * @param {Element} target clone of source
 */
const inlineStyles = (source, target) => {
  const sources = [source, ...source.querySelectorAll("*")];
  const targets = [target, ...target.querySelectorAll("*")];
  sources.forEach((element, i) => {
    const computed = window.getComputedStyle(element);
    const style = INLINE_STYLE_PROPERTIES.map(
      (property) => `${property}:${computed.getPropertyValue(property)}`,
    ).join(";");
    targets[i].setAttribute("style", style);
  });
};

// Previews are generated one after another: while a preview waits for
// Blockly's events it is the main workspace, which some blocks use in onchange
let previewQueue = Promise.resolve();
const enqueuePreview = (task) => {
  const run = previewQueue.then(task, task);
  previewQueue = run.catch(() => {});
  return run;
};

/**
 * BlocklyPreviewGenerator
 * Erstellt ein SVG-Preview eines Blockly-Programms aus XML
 * Skaliert automatisch um in den Parent-Container zu passen (zoom to fit)
 *
 * @param {string} xml - Blockly XML String
 * @param {string} title - Titel des Projekts (wird bei Fehler angezeigt)
 * @param {function} onSvgGenerated - Callback mit dem generierten SVG (optional)
 * @param {?number} maxWidth - Maximale Breite des Containers (optional, null = keine)
 * @param {?number} maxHeight - Maximale Höhe des Containers (optional, null = keine)
 * @param {boolean} upscale - Kleine Programme vergrößern (optional, sonst nur verkleinern)
 * @returns {React.ReactElement}
 */
const BlocklyPreviewGenerator = ({
  xml,
  title,
  onSvgGenerated,
  maxWidth = 400,
  maxHeight = 300,
  upscale = true,
}) => {
  const containerRef = useRef(null);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!xml) {
      setError("XML string is required");
      return;
    }

    let cancelled = false;
    enqueuePreview(() => generatePreview(() => cancelled)).catch((err) => {
      console.error("Error generating preview:", err);
      if (!cancelled) setError(err.message);
    });
    return () => {
      cancelled = true;
    };
  }, [xml]);

  // isCancelled: true if the xml changed or the preview was removed meanwhile
  const generatePreview = async (isCancelled) => {
    if (isCancelled()) return;
    // Render off-screen but not with display: none, so Blockly can measure
    // the texts and the browser computes the styles of the blocks
    const container = document.createElement("div");
    Object.assign(container.style, {
      position: "fixed",
      left: "-10000px",
      top: "0",
      width: "1000px",
      height: "1000px",
      visibility: "hidden",
    });
    document.body.appendChild(container);

    // inject() makes the preview the main workspace, restore it afterwards
    const mainWorkspace = Blockly.getMainWorkspace();
    let workspace;
    try {
      workspace = Blockly.inject(container, {
        media: __BLOCKLY_MEDIA_PATH__,
        renderer: "thrasos",
        readOnly: true,
        sounds: false,
      });

      try {
        Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(xml), workspace);
      } catch (xmlError) {
        throw new Error("Ungültiges XML-Format");
      }
      // Wait for the change events (some blocks fill in fields in onchange,
      // e.g. the variable type) and the re-rendering they cause
      // (Blockly fires events in requestAnimationFrame + setTimeout)
      await new Promise((resolve) =>
        requestAnimationFrame(() => setTimeout(resolve, 0)),
      );
      await Blockly.renderManagement.finishQueuedRenders();
      if (isCancelled()) return;

      const canvas = workspace.getCanvas();
      // Bounds in the coordinates of the canvas, without its transform
      const bbox = canvas.getBBox();
      if (!bbox.width || !bbox.height) {
        throw new Error("Keine Blöcke gefunden");
      }

      // Copy the computed styles onto the clone, so the SVG looks like the
      // blocks in the workspace without Blockly's stylesheets
      const clonedCanvas = canvas.cloneNode(true);
      clonedCanvas.removeAttribute("transform");
      inlineStyles(canvas, clonedCanvas);

      const padding = 5;
      const width = bbox.width + padding * 2;
      const height = bbox.height + padding * 2;
      const viewBox = [bbox.x - padding, bbox.y - padding, width, height].join(
        " ",
      );
      // Without upscale the SVG keeps its natural size and only shrinks
      const size = upscale
        ? 'style="width: 100%; height: 100%;"'
        : `width="${width}" height="${height}" style="max-width: 100%; max-height: 100%;"`;
      const content = new XMLSerializer().serializeToString(clonedCanvas);

      // Responsive SVG
      const svgString = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
        viewBox="${viewBox}"
        preserveAspectRatio="xMidYMid meet"
        ${size}>
        ${content}
      </svg>`;

      setSvg(svgString);
      setError(null);

      // Callback mit generiertem SVG
      if (onSvgGenerated) {
        onSvgGenerated(svgString);
      }
    } finally {
      workspace?.dispose();
      if (mainWorkspace) Blockly.common.setMainWorkspace(mainWorkspace);
      document.body.removeChild(container);
    }
  };

  /**
   * Exportiert das SVG als PNG-Datei
   */
  const exportAsPng = async (filename = "blockly-preview.png") => {
    if (!svg) return;

    const canvas = document.createElement("canvas");
    const img = new Image();
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = filename;
      link.click();

      URL.revokeObjectURL(url);
    };

    img.src = url;
  };

  /**
   * Exportiert das SVG als SVG-Datei
   */
  const exportAsSvg = (filename = "blockly-preview.svg") => {
    if (!svg) return;

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  /**
   * Gibt das SVG als Blob zurück (für API-Upload)
   */
  const getSvgBlob = () => {
    if (!svg) return null;
    return new Blob([svg], { type: "image/svg+xml" });
  };

  /**
   * Gibt das SVG als Data-URL zurück
   */
  const getSvgDataUrl = () => {
    if (!svg) return null;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    return URL.createObjectURL(blob);
  };

  // Exponiere Methoden über ref
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.exportAsPng = exportAsPng;
      containerRef.current.exportAsSvg = exportAsSvg;
      containerRef.current.getSvgBlob = getSvgBlob;
      containerRef.current.getSvgDataUrl = getSvgDataUrl;
    }
  }, [svg]);

  if (error) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          padding: "20px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            margin: 0,
            color: "#666",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          {title || "Projekt"}
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        maxWidth: maxWidth ? `${maxWidth}px` : undefined,
        maxHeight: maxHeight ? `${maxHeight}px` : undefined,
        overflow: "hidden",
      }}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(svg) }}
    />
  );
};

BlocklyPreviewGenerator.propTypes = {
  xml: PropTypes.string.isRequired,
  title: PropTypes.string,
  onSvgGenerated: PropTypes.func,
  maxWidth: PropTypes.number,
  maxHeight: PropTypes.number,
  upscale: PropTypes.bool,
};

export default BlocklyPreviewGenerator;
