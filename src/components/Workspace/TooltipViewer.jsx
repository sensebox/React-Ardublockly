import React from "react";
import { useSelector } from "react-redux";
import { Box, Button, Card, Typography } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import TouchAppOutlinedIcon from "@mui/icons-material/TouchAppOutlined";
import * as Blockly from "blockly";
import ReactMarkdown from "react-markdown";
import { withBoardParam } from "@/components/Blockly/helpers/helpUrlBuilder";

/**
 * Information about the selected block (tooltip text + link to the docs),
 * shown below the code viewer.
 */
const TooltipViewer = () => {
  const tooltip = useSelector((s) => s.workspace.code.tooltip);
  const helpurl = useSelector((s) => s.workspace.code.helpurl);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  // Wrap the helpurl with board parameter if it exists
  const helpUrlWithBoard = helpurl ? withBoardParam(helpurl) : null;
  const hasInfo = Boolean(tooltip && tooltip.trim());

  return (
    <Card
      className="helpSection"
      sx={{
        flex: "0 0 auto",
        maxHeight: "35%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        boxShadow: 3,
        border: 1,
        borderColor: "divider",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 1,
          bgcolor: "background.grey",
          borderBottom: 1,
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "senseboxColors.blue",
            color: "common.white",
            flexShrink: 0,
          }}
        >
          <InfoOutlinedIcon fontSize="small" />
        </Box>
        <Typography variant="subtitle1" fontWeight={600} noWrap>
          {Blockly.Msg.tooltip_moreInformation_02}
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ overflowY: "auto", px: 2, py: 1.5 }}>
        {hasInfo ? (
          <>
            <Box
              sx={{
                typography: "body2",
                color: "text.primary",
                lineHeight: 1.6,
                "& p": { my: 0.75 },
                "& p:first-of-type": { mt: 0 },
                "& p:last-of-type": { mb: 0 },
                "& code": {
                  fontFamily:
                    "'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace",
                  fontSize: 12,
                  px: 0.5,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: "background.grey",
                  border: 1,
                  borderColor: "divider",
                },
                "& a": { color: "primary.main" },
                "& ul, & ol": { pl: 2.5, my: 0.75 },
              }}
            >
              <ReactMarkdown>{tooltip}</ReactMarkdown>
            </Box>

            {helpUrlWithBoard && (
              <Button
                variant="outlined"
                size="small"
                href={helpUrlWithBoard}
                target="_blank"
                rel="noreferrer"
                startIcon={<MenuBookOutlinedIcon />}
                endIcon={<OpenInNewIcon sx={{ fontSize: "14px !important" }} />}
                sx={{
                  mt: 1.5,
                  textTransform: "none",
                  fontWeight: 600,
                  borderRadius: 2,
                }}
              >
                {Blockly.Msg.tooltip_documentation}
              </Button>
            )}
          </>
        ) : (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              color: "text.secondary",
              py: 0.5,
            }}
          >
            <TouchAppOutlinedIcon sx={{ color: "text.disabled" }} />
            <Typography variant="body2">
              {Blockly.Msg.tooltip_select_block}
            </Typography>
          </Box>
        )}
      </Box>
    </Card>
  );
};

export default TooltipViewer;
