import React, { useState } from "react";
import * as Blockly from "blockly/core";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

/**
 * Outlined password input with a show/hide toggle.
 */
export default function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      fullWidth
      {...props}
      type={show ? "text" : "password"}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={Blockly.Msg.auth_toggle_password}
              onClick={() => setShow((v) => !v)}
              onMouseDown={(e) => e.preventDefault()}
              edge="end"
            >
              {show ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}
