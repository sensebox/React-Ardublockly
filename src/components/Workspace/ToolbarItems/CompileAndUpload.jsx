import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Button } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpload } from "@fortawesome/free-solid-svg-icons";
import CompileAndUploadDialog from "./CompileAndUploadDialog/CompileAndUploadDialog";
import { FlashProvider } from "./CompileAndUploadDialog/useFlash";
import compileAndUploadSteps from "./CompileAndUploadDialog/steps";
import * as Blockly from "blockly/core";
import ToolbarIconButton from "./ToolbarIconButton";

const CompileAndUpload = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const isEmbedded = useSelector((state) => state.general.embeddedMode);

  return (
    <div>
      {isEmbedded ? (
        <Button
          className="compileAndUpload embedded-button"
          onClick={() => setDialogOpen(true)}
          variant="contained"
          startIcon={<FontAwesomeIcon icon={faUpload} size="sm" />}
        >
          {Blockly.Msg.tooltip_compile_and_upload_code}
        </Button>
      ) : (
        <ToolbarIconButton
          title={Blockly.Msg.tooltip_compile_and_upload_code}
          className="compileAndUpload"
          color="button.compile"
          onClick={() => setDialogOpen(true)}
          aria-label="Compile and Upload"
          sx={{ mr: "5px" }}
        >
          <FontAwesomeIcon icon={faUpload} size="xs" />
        </ToolbarIconButton>
      )}

      <FlashProvider key={dialogOpen ? "open" : "closed"} open={dialogOpen}>
        <CompileAndUploadDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title={Blockly.Msg.tooltip_compile_and_upload_code}
          steps={compileAndUploadSteps}
        />
      </FlashProvider>
    </div>
  );
};

export default CompileAndUpload;
