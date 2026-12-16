import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { requestPasswordReset } from "../../actions/authActions";
import * as Blockly from "blockly/core";
import Snackbar from "../Snackbar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import TextField from "@mui/material/TextField";

/**
 * Password reset request form. Rendered inside the login AuthCard.
 */
const PasswordResetRequest = ({ onBackToLogin }) => {
  const dispatch = useDispatch();
  const message = useSelector((s) => s.message);
  const prevMessage = useRef(message);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "success",
    key: 0,
    message: "",
  });

  const showSnackbar = (text, type) => {
    setSnackInfo({ type, key: Date.now(), message: text });
    setSnackbar(true);
  };

  useEffect(() => {
    if (prevMessage.current === message) return;
    prevMessage.current = message;
    if (message.id === "REQUEST_PASSWORD_RESET_SUCCESS") {
      showSnackbar(Blockly.Msg.reset_request_success, "success");
    } else if (message.id === "REQUEST_PASSWORD_RESET_FAIL") {
      showSnackbar(message.msg || Blockly.Msg.reset_request_fail, "error");
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) {
      showSnackbar(Blockly.Msg.reset_request_missing, "error");
      return;
    }
    setLoading(true);
    Promise.resolve(dispatch(requestPasswordReset({ email }))).finally(() =>
      setLoading(false),
    );
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: "flex", flexDirection: "column", gap: 2 }}
    >
      <TextField
        type="email"
        label={Blockly.Msg.reset_request_email}
        name="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        fullWidth
        required
      />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          variant="outlined"
          onClick={onBackToLogin}
          disabled={loading}
          sx={{ textTransform: "none", borderRadius: 2 }}
        >
          {Blockly.Msg.button_back}
        </Button>
        <Button
          variant="contained"
          type="submit"
          disableElevation
          disabled={loading}
          sx={{
            flex: 1,
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 2,
          }}
        >
          {loading ? (
            <CircularProgress color="inherit" size={20} />
          ) : (
            Blockly.Msg.reset_request_button
          )}
        </Button>
      </Box>

      <Snackbar
        open={snackbar}
        message={snackInfo.message}
        type={snackInfo.type}
        snackbarKey={snackInfo.key}
        onClose={() => setSnackbar(false)}
      />
    </Box>
  );
};

export default PasswordResetRequest;
