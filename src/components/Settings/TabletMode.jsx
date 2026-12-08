import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPlatform } from "../../actions/generalActions";

import * as Blockly from "blockly/core";

import Snackbar from "../Snackbar";
import SettingRow from "../ui/SettingRow";

import Link from "@mui/material/Link";
import Switch from "@mui/material/Switch";

export default function TabletMode() {
  const dispatch = useDispatch();
  const platform = useSelector((s) => s.general.platform);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "success",
    key: 0,
    message: "",
  });

  const setTabletMode = (value) => {
    dispatch(setPlatform(value));
    setSnackInfo({
      type: "success",
      key: Date.now(),
      message: `${Blockly.Msg.settings_ota_head}: ${
        value ? Blockly.Msg.settings_ota_on : Blockly.Msg.settings_ota_off
      }`,
    });
    setSnackbarOpen(true);
  };

  return (
    <SettingRow
      label={Blockly.Msg.settings_ota_head}
      labelId="settingsOta"
      compactControl
      onToggle={() => setTabletMode(!platform)}
      description={
        <>
          {Blockly.Msg.settings_ota_text}{" "}
          <Link
            href="https://sensebox.de/app"
            target="_blank"
            rel="noreferrer"
            underline="hover"
          >
            sensebox.de/app
          </Link>
        </>
      }
    >
      <Switch
        id="ota-selector"
        checked={Boolean(platform)}
        onChange={(e) => setTabletMode(e.target.checked)}
        inputProps={{ "aria-labelledby": "settingsOta" }}
      />

      <Snackbar
        open={snackbarOpen}
        message={snackInfo.message}
        type={snackInfo.type}
        snackbarKey={snackInfo.key}
        onClose={() => setSnackbarOpen(false)}
      />
    </SettingRow>
  );
}
