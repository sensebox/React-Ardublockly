import React from "react";
import { useSelector } from "react-redux";
import { useTheme } from "@mui/material/styles";
import CookieConsent from "react-cookie-consent";
import * as Blockly from "blockly/core";

const Cookies = () => {
  const theme = useTheme();
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  return (
    <CookieConsent
      location="bottom"
      buttonText={Blockly.Msg.cookies_button}
      cookieName="cookieConsent"
      expires={150}
      style={{
        background: theme.palette.grey[900],
        alignItems: "center",
        left: "50%",
        transform: "translateX(-50%)",
        bottom: 16,
        width: "calc(100% - 32px)",
        maxWidth: 720,
        borderRadius: 16,
        boxShadow: theme.shadows[6],
        fontFamily: theme.typography.fontFamily,
      }}
      contentStyle={{ margin: "16px 20px", flex: "1 1 260px" }}
      buttonStyle={{
        background: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        fontSize: "0.95rem",
        fontWeight: 600,
        borderRadius: 8,
        padding: "8px 20px",
        margin: "12px 20px",
      }}
    >
      {Blockly.Msg.cookies_text}
    </CookieConsent>
  );
};

export default Cookies;
