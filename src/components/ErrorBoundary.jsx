import React from "react";
import * as Blockly from "blockly/core";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import EmptyState from "./ui/EmptyState";

// Must stay a class component: error boundaries require lifecycle methods.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.log(error, errorInfo);
  }

  handleReset = () => {
    localStorage.clear();
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ minHeight: "60vh", display: "flex", alignItems: "center" }}>
          <EmptyState
            icon={<ErrorOutlineIcon sx={{ color: "error.main" }} />}
            title={Blockly.Msg.errorboundary_head || "Something went wrong."}
            text={
              Blockly.Msg.errorboundary_text ||
              "Resetting the local storage usually fixes this. Your saved workspace will be removed."
            }
            sx={{ width: "100%" }}
            action={
              <Button
                variant="contained"
                disableElevation
                startIcon={<RestartAltIcon />}
                onClick={this.handleReset}
                sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
              >
                {Blockly.Msg.errorboundary_button || "Reset local storage"}
              </Button>
            }
          />
        </Box>
      );
    }

    return this.props.children;
  }
}
