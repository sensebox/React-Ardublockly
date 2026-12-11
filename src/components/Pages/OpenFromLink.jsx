import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import * as Blockly from "blockly";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";

import EmptyState from "../ui/EmptyState";
import { openXmlInNewTab } from "@/actions/tabActions";
import { readXmlFromLink } from "@/helpers/xmlLink";
import { getXmlBoard } from "@/helpers/docsEmbed";

/**
 * /open#xml=… (see helpers/xmlLink.js): opens the program from the link in a
 * new workspace tab and then shows the editor.
 */
export default function OpenFromLink() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const open = async () => {
      let xml;
      let board;
      try {
        xml = await readXmlFromLink(location.hash);
        board = getXmlBoard(xml);
      } catch (e) {
        xml = null;
      }
      if (cancelled) return;
      if (!xml) {
        setError(Blockly.Msg.open_link_invalid);
      } else if (!dispatch(openXmlInNewTab(xml, board))) {
        setError(Blockly.Msg.tabs_limit_reached);
      } else {
        navigate("/", { replace: true });
      }
    };
    open();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!error) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <EmptyState
      icon={<ErrorOutlineRoundedIcon />}
      title={Blockly.Msg.docs_open_in_blockly}
      text={error}
      sx={{ py: { xs: 6, md: 10 } }}
      action={
        <Button
          variant="contained"
          disableElevation
          size="large"
          startIcon={<HomeRoundedIcon />}
          onClick={() => navigate("/", { replace: true })}
          sx={{
            mt: 1,
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 2,
          }}
        >
          {Blockly.Msg.open_link_to_editor}
        </Button>
      }
    />
  );
}
