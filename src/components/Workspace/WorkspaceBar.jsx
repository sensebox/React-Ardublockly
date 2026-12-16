import React from "react";
import PropTypes from "prop-types";

import { Box, Divider } from "@mui/material";

/**
 * Tinted bar above the workspace: `children` on the left (tabs, breadcrumbs),
 * `actions` (statistics, toolbar) on the right. Once both don't fit in one
 * row, the actions wrap below the left part inside the bar.
 */
function WorkspaceBar({ children, actions }) {
  const hasLeading = React.Children.toArray(children).length > 0;

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1,
        p: 0.5,
        borderRadius: 2.5,
        bgcolor: "action.hover",
        border: 1,
        borderColor: "divider",
      }}
    >
      {hasLeading && (
        // flex-basis 0: the left part shrinks/scrolls instead of pushing the
        // actions away
        <Box
          sx={{
            flex: "1 1 0",
            minWidth: 260,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          {children}
        </Box>
      )}

      {actions && (
        <Box
          sx={{
            ml: "auto",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          {hasLeading && (
            <Divider orientation="vertical" flexItem sx={{ my: 0.5 }} />
          )}
          {actions}
        </Box>
      )}
    </Box>
  );
}

WorkspaceBar.propTypes = {
  children: PropTypes.node,
  actions: PropTypes.node,
};

export default WorkspaceBar;
