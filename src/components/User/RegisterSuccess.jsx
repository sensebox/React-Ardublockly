import React from "react";
import { useNavigate } from "react-router-dom";
import * as Blockly from "blockly";
import Button from "@mui/material/Button";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AuthCard from "./AuthCard";

export default function RegisterSuccess() {
  const navigate = useNavigate();
  return (
    <AuthCard
      icon={<CheckCircleOutlineIcon />}
      title={Blockly.Msg.register_success_title}
      subtitle={Blockly.Msg.register_success_login_prompt}
    >
      <Button
        variant="contained"
        size="large"
        disableElevation
        fullWidth
        onClick={() => navigate("/user/login")}
        sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
      >
        {Blockly.Msg.register_success_to_login}
      </Button>
    </AuthCard>
  );
}
