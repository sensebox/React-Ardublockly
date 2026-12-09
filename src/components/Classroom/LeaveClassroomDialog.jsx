import React, { useState } from "react";
import PropTypes from "prop-types";
import { useDispatch } from "react-redux";
import * as Blockly from "blockly/core";

import { leaveClassroomAndSave } from "@/actions/classroomActions";
import Dialog from "@/components/ui/Dialog";

import Button from "@mui/material/Button";
import LogoutIcon from "@mui/icons-material/Logout";

/**
 * Confirmation for students who leave their classroom. Pending changes of an
 * open classroom project are saved before the session ends.
 * `onLeft` runs after leaving (e.g. to navigate away).
 */
export default function LeaveClassroomDialog({ open, onClose, onLeft }) {
  const dispatch = useDispatch();
  const [leaving, setLeaving] = useState(false);

  const leave = () => {
    setLeaving(true);
    dispatch(leaveClassroomAndSave()).finally(() => {
      setLeaving(false);
      onClose();
      if (onLeft) onLeft();
    });
  };

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      icon={<LogoutIcon />}
      title={Blockly.Msg.classroom_leave_dialog_title}
      content={Blockly.Msg.classroom_leave_dialog_text}
      onClose={() => !leaving && onClose()}
      actions={
        <>
          <Button
            onClick={onClose}
            disabled={leaving}
            sx={{ textTransform: "none" }}
          >
            {Blockly.Msg.button_cancel}
          </Button>
          <Button
            variant="contained"
            disableElevation
            disabled={leaving}
            onClick={leave}
            data-testid="classroom-leave-confirm"
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            {Blockly.Msg.navbar_classroom_leave}
          </Button>
        </>
      }
    />
  );
}

LeaveClassroomDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onLeft: PropTypes.func,
};
