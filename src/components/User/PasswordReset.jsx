import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetPassword } from "../../actions/authActions";
import * as Blockly from "blockly/core";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Typography,
} from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";
import Snackbar from "../Snackbar";
import AuthCard from "./AuthCard";
import PasswordField from "./PasswordField";

const PasswordReset = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const token = new URLSearchParams(location.search).get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [serverMessage, setServerMessage] = useState({ type: "", message: "" });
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

  const handleSubmit = (e) => {
    e.preventDefault();
    setServerMessage({ type: "", message: "" });

    if (newPassword !== confirmNewPassword) {
      showSnackbar(Blockly.Msg.messages_password_mismatch, "error");
      return;
    }
    if (newPassword.length < 6) {
      showSnackbar(Blockly.Msg.messages_password_too_short, "error");
      return;
    }

    setLoading(true);
    dispatch(resetPassword({ token, newPassword }))
      .then((response) => {
        if (response?.status === 200 || response?.includes("SUCCESS")) {
          showSnackbar(Blockly.Msg.reset_success_snackbar, "success");
          setServerMessage({
            type: "success",
            message: Blockly.Msg.reset_success,
          });
          setTimeout(() => navigate("/user/login"), 3000);
        } else {
          setServerMessage({
            type: "error",
            message: response?.payload?.message || Blockly.Msg.reset_fail,
          });
        }
      })
      .catch((error) => {
        console.error("Reset Password Error:", error);
        setServerMessage({
          type: "error",
          message:
            error.response?.data?.message || Blockly.Msg.reset_fail_unknown,
        });
      })
      .finally(() => setLoading(false));
  };

  return (
    <AuthCard
      icon={<LockResetIcon />}
      title={Blockly.Msg.reset_title}
      subtitle={token ? Blockly.Msg.reset_subtitle : undefined}
    >
      {!token ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {Blockly.Msg.reset_invalid_link}
          </Alert>
          <Button
            variant="outlined"
            onClick={() => navigate("/user/login")}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            {Blockly.Msg.register_success_to_login}
          </Button>
        </Box>
      ) : (
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          {serverMessage.message && (
            <Alert
              severity={serverMessage.type === "success" ? "success" : "error"}
              sx={{ borderRadius: 2 }}
            >
              <Typography variant="body2">{serverMessage.message}</Typography>
            </Alert>
          )}
          <PasswordField
            label={Blockly.Msg.reset_new_password}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <PasswordField
            label={Blockly.Msg.reset_confirm_password}
            autoComplete="new-password"
            value={confirmNewPassword}
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            required
          />
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              onClick={() => navigate("/user/login")}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {Blockly.Msg.button_cancel}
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
                Blockly.Msg.reset_button
              )}
            </Button>
          </Box>
        </Box>
      )}

      <Snackbar
        open={snackbar}
        message={snackInfo.message}
        type={snackInfo.type}
        snackbarKey={snackInfo.key}
        onClose={() => setSnackbar(false)}
      />
    </AuthCard>
  );
};

export default PasswordReset;
