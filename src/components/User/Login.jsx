import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { login, loginOpenSenseMap } from "../../actions/authActions";

import Snackbar from "../Snackbar";
import AuthCard from "./AuthCard";
import PasswordField from "./PasswordField";
import PasswordResetRequest from "./PasswordResetRequest";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import LockResetIcon from "@mui/icons-material/LockReset";
import * as Blockly from "blockly";

const OSEM_URL = "https://opensensemap.org/";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const message = useSelector((s) => s.message);
  const progress = useSelector((s) => s.auth.progress);
  const pageVisits = useSelector((s) => s.general.pageVisits);

  const redirectPath = location.state?.from?.pathname || null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authProvider, setAuthProvider] = useState("native");
  const [snackbar, setSnackbar] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "",
    key: "",
    message: "",
  });
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const showError = (text) => {
    setSnackInfo({ type: "error", key: Date.now(), message: text });
    setSnackbar(true);
  };

  // Handle login success / failure
  useEffect(() => {
    if (message.id === "LOGIN_SUCCESS") {
      if (redirectPath) navigate(redirectPath);
      else if (pageVisits > 0) navigate(-1);
      else navigate("/");
    } else if (message.id === "LOGIN_FAIL") {
      setEmail("");
      setPassword("");
      showError(Blockly.Msg.messages_LOGIN_FAIL);
    }
  }, [message, redirectPath]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      showError(Blockly.Msg.messages_login_error);
      return;
    }
    if (authProvider === "native") {
      dispatch(login({ email, password, rememberMe }));
    } else {
      dispatch(loginOpenSenseMap({ email, password, rememberMe }));
    }
  };

  const breadcrumbs = [
    { link: "/user/login", title: Blockly.Msg.button_login },
  ];

  if (showPasswordReset) {
    return (
      <AuthCard
        breadcrumbs={breadcrumbs}
        icon={<LockResetIcon />}
        title={Blockly.Msg.login_lostpassword}
        subtitle={Blockly.Msg.reset_request_text}
      >
        <PasswordResetRequest
          onBackToLogin={() => setShowPasswordReset(false)}
        />
      </AuthCard>
    );
  }

  const isNative = authProvider === "native";

  return (
    <AuthCard
      breadcrumbs={breadcrumbs}
      icon={<LockOutlinedIcon />}
      title={Blockly.Msg.login_head}
      footer={
        isNative ? (
          <Typography variant="body2">
            {Blockly.Msg.no_account}{" "}
            <Link component={RouterLink} to="/user/register" underline="hover">
              {Blockly.Msg.button_register}
            </Link>
          </Typography>
        ) : (
          <Typography variant="body2">
            {Blockly.Msg.login_createaccount}{" "}
            <Link href={OSEM_URL} target="_blank" rel="noreferrer">
              openSenseMap
            </Link>
            .
          </Typography>
        )
      }
    >
      <Typography
        variant="body2"
        sx={{ color: "text.secondary", mb: 1, textAlign: "center" }}
      >
        {Blockly.Msg.login_with}
      </Typography>
      <ToggleButtonGroup
        value={authProvider}
        exclusive
        fullWidth
        size="small"
        color="primary"
        onChange={(e, value) => value && setAuthProvider(value)}
        sx={{ mb: 2.5, "& .MuiToggleButton-root": { textTransform: "none" } }}
      >
        <ToggleButton value="native">
          {Blockly.Msg.login_nativeaccount}
        </ToggleButton>
        <ToggleButton value="opensensemap">openSenseMap</ToggleButton>
      </ToggleButtonGroup>

      {!isNative && (
        <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
          {Blockly.Msg.login_osem_account_01}{" "}
          <Link href={OSEM_URL} target="_blank" rel="noreferrer">
            openSenseMap
          </Link>{" "}
          {Blockly.Msg.login_osem_account_02}.
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          type="text"
          label={Blockly.Msg.labels_username}
          name="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          fullWidth
        />
        <PasswordField
          label={Blockly.Msg.labels_password}
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            mt: -1,
          }}
        >
          {isNative && (
            <FormControlLabel
              control={
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
              }
              label={
                <Typography variant="body2">
                  {Blockly.Msg.login_remember}
                </Typography>
              }
            />
          )}
          {isNative ? (
            <Link
              component="button"
              type="button"
              variant="body2"
              underline="hover"
              onClick={() => setShowPasswordReset(true)}
            >
              {Blockly.Msg.login_lostpassword}
            </Link>
          ) : (
            <Link
              href={OSEM_URL}
              target="_blank"
              rel="noreferrer"
              variant="body2"
              underline="hover"
            >
              {Blockly.Msg.login_lostpassword}
            </Link>
          )}
        </Box>

        <Button
          variant="contained"
          type="submit"
          size="large"
          disableElevation
          fullWidth
          disabled={progress}
          sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
        >
          {progress ? (
            <CircularProgress color="inherit" size={24} />
          ) : (
            Blockly.Msg.button_login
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
