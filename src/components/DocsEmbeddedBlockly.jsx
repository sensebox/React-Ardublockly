import React, { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import * as Blockly from "blockly/core";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { De } from "./Blockly/msg/de";
import { En } from "./Blockly/msg/en";
import { setBoard } from "@/actions/boardAction";
import {
  DOCS_EMBED_DEFAULT_BOARD,
  getXmlBoard,
  getXmlFromMessage,
  parseDocsBoard,
  parseDocsLanguage,
  postToParent,
} from "@/helpers/docsEmbed";
import { createOpenLink } from "@/helpers/xmlLink";
import BlocklyPreviewGenerator from "./Gallery/BlocklyPreviewGenerator";

/**
 * Read-only blocks for documentation pages, embedded as an iframe:
 *   /embedded/docs?lang=en&board=MCU-S2[&openButton=true]
 * The example is sent by the embedding page with postMessage (see
 * helpers/docsEmbed.js). The board attribute of the XML overrides the board
 * parameter. With openButton a button below the blocks opens the example in
 * Blockly (new browser tab, new workspace tab).
 */
const DocsEmbeddedBlockly = () => {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const language = parseDocsLanguage(searchParams.get("lang"));
  const paramBoard =
    parseDocsBoard(searchParams.get("board")) || DOCS_EMBED_DEFAULT_BOARD;
  const openButton = ["true", "1"].includes(searchParams.get("openButton"));

  const [xml, setXml] = useState(null);
  const [openLink, setOpenLink] = useState(null);

  // Texts of the blocks and the button. The user's saved language setting
  // stays untouched.
  useMemo(() => {
    Blockly.setLocale(language === "en_US" ? En : De);
  }, [language]);

  // Receive examples from the embedding page
  useEffect(() => {
    const onMessage = (event) => {
      if (event.source !== window.parent) return;
      const messageXml = getXmlFromMessage(event.data);
      if (!messageXml) return;
      let board;
      try {
        board = getXmlBoard(messageXml);
      } catch (e) {
        postToParent("error", { message: "Invalid XML" });
        return;
      }
      // before the blocks are created, they depend on the board
      dispatch(setBoard(board || paramBoard));
      setXml(messageXml);
      postToParent("xml-loaded");
    };
    window.addEventListener("message", onMessage);
    postToParent("ready");
    return () => window.removeEventListener("message", onMessage);
  }, [dispatch, paramBoard]);

  useEffect(() => {
    let cancelled = false;
    setOpenLink(null);
    if (openButton && xml) {
      createOpenLink(window.location.origin, xml)
        .then((link) => !cancelled && setOpenLink(link))
        .catch((e) => console.warn("Could not create the open link:", e));
    }
    return () => {
      cancelled = true;
    };
  }, [openButton, xml]);

  return (
    <Box
      data-testid="docs-embed"
      sx={{ height: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {xml && (
          <BlocklyPreviewGenerator
            xml={xml}
            maxWidth={null}
            maxHeight={null}
            upscale={false}
          />
        )}
      </Box>
      {openButton && (
        <Box sx={{ display: "flex", justifyContent: "flex-end", p: 1 }}>
          <Button
            component="a"
            href={openLink || undefined}
            target="_blank"
            rel="noopener"
            variant="contained"
            size="small"
            disableElevation
            disabled={!openLink}
            data-testid="docs-open-in-blockly"
            startIcon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} />}
            sx={{ textTransform: "none" }}
          >
            {Blockly.Msg.docs_open_in_blockly}
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default DocsEmbeddedBlockly;
