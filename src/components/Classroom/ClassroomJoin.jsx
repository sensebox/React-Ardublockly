import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import * as Blockly from "blockly/core";

import { joinClassroom } from "@/actions/classroomActions";

import PageHeader from "@/components/ui/PageHeader";
import SectionCard from "@/components/ui/SectionCard";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import LoginIcon from "@mui/icons-material/Login";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";

export default function ClassroomJoin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const session = useSelector((state) => state.classroom.session);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const message = useSelector((state) => state.message);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  const [code, setCode] = useState("");
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (session) {
    return <Navigate to="/classroom/my" replace />;
  }

  const submit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    dispatch(joinClassroom(code.trim(), nickname.trim()))
      .then(() => navigate("/classroom/my"))
      .catch((err) => {
        setLoading(false);
        const status = err.response?.status;
        setError(
          status === 401
            ? Blockly.Msg.classroom_join_invalid
            : status === 403
              ? Blockly.Msg.classroom_join_closed
              : Blockly.Msg.classroom_error_generic,
        );
      });
  };

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        breadcrumbs={[
          { link: "/classroom/join", title: Blockly.Msg.navbar_classroom_join },
        ]}
        icon={<SchoolOutlinedIcon />}
        title={Blockly.Msg.navbar_classroom_join}
        subtitle={Blockly.Msg.classroom_join_subtitle}
      />
      <SectionCard sx={{ maxWidth: 480 }}>
        {message?.id === "CLASSROOM_SESSION_ENDED" && (
          <Alert severity="info" sx={{ mb: 2 }}>
            {Blockly.Msg.classroom_session_ended}
          </Alert>
        )}
        {isAuthenticated && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {Blockly.Msg.classroom_join_logged_in}
          </Alert>
        )}
        <Box
          component="form"
          onSubmit={submit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <TextField
            autoFocus
            fullWidth
            label={Blockly.Msg.classroom_code}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            disabled={isAuthenticated}
            inputProps={{
              maxLength: 6,
              autoComplete: "off",
              autoCapitalize: "characters",
              "data-testid": "classroom-join-code",
              style: {
                fontFamily: "monospace",
                fontSize: 24,
                letterSpacing: 6,
              },
            }}
          />
          <TextField
            fullWidth
            label={Blockly.Msg.classroom_nickname}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            disabled={isAuthenticated}
            inputProps={{
              maxLength: 30,
              autoComplete: "off",
              "data-testid": "classroom-join-nickname",
            }}
          />
          {error && (
            <Alert severity="error" data-testid="classroom-join-error">
              {error}
            </Alert>
          )}
          <Button
            type="submit"
            variant="contained"
            disableElevation
            size="large"
            startIcon={<LoginIcon />}
            disabled={
              isAuthenticated || loading || !code.trim() || !nickname.trim()
            }
            data-testid="classroom-join-submit"
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
          >
            {Blockly.Msg.classroom_join_button}
          </Button>
        </Box>
      </SectionCard>
    </Box>
  );
}
