import React, { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Snackbar from "../Snackbar";
import AuthCard from "./AuthCard";
import PasswordField from "./PasswordField";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import * as Blockly from "blockly";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [snackbar, setSnackbar] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "",
    key: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const showError = (msg) => {
    setSnackInfo({ type: "error", key: Date.now(), message: msg });
    setSnackbar(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      showError(Blockly.Msg.register_error_missing);
      return;
    }
    if (password !== confirmPassword) {
      showError(Blockly.Msg.messages_password_mismatch);
      return;
    }
    if (password.length < 6) {
      showError(Blockly.Msg.messages_password_too_short);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(
        `${import.meta.env.VITE_BLOCKLY_API}/user/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        },
      );
      const data = await res.json();
      if (res.ok) {
        navigate("/user/register/success");
      } else {
        showError(data.message || Blockly.Msg.register_error_failed);
      }
    } catch (err) {
      console.error(err);
      showError(Blockly.Msg.register_error_server);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      breadcrumbs={[
        { link: "/user/register", title: Blockly.Msg.register_breadcrumb },
      ]}
      icon={<PersonAddAltOutlinedIcon />}
      title={Blockly.Msg.register_title}
      subtitle={Blockly.Msg.register_subtitle}
      footer={
        <Typography variant="body2">
          {Blockly.Msg.already_have_account}{" "}
          <Link component={RouterLink} to="/user/login" underline="hover">
            {Blockly.Msg.button_login}
          </Link>
        </Typography>
      }
    >
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          label={Blockly.Msg.register_email}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
        />
        <PasswordField
          label={Blockly.Msg.labels_password}
          name="password"
          autoComplete="new-password"
          helperText={Blockly.Msg.messages_password_too_short}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordField
          label={Blockly.Msg.labels_confirm_password}
          name="confirmPassword"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <Button
          variant="contained"
          type="submit"
          size="large"
          disableElevation
          fullWidth
          disabled={loading}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {loading ? (
            <CircularProgress color="inherit" size={24} />
          ) : (
            Blockly.Msg.register_button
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
    </AuthCard>
  );
}
