import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLanguage } from "../../actions/generalActions";

import * as Blockly from "blockly/core";

import Snackbar from "../Snackbar";
import SettingRow from "../ui/SettingRow";
import { De } from "../Blockly/msg/de";
import { En } from "../Blockly/msg/en";

import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";

export default function LanguageSelector() {
  const dispatch = useDispatch();
  const language = useSelector((s) => s.general.language);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "success",
    key: 0,
    message: "",
  });

  const handleChange = (e) => {
    const newLanguage = e.target.value;
    // Switch the Blockly texts before the store update re-renders the page,
    // otherwise it would render once more with the old language
    Blockly.setLocale(newLanguage === "en_US" ? En : De);
    dispatch(setLanguage(newLanguage));
    setSnackInfo({
      type: "success",
      key: Date.now(),
      message: Blockly.Msg.settings_language_changed,
    });
    setSnackbarOpen(true);
  };

  return (
    <SettingRow
      label={Blockly.Msg.settings_language}
      labelId="settingsLanguage"
      description={Blockly.Msg.settings_language_text}
    >
      <Select
        size="small"
        fullWidth
        id="language-selector"
        inputProps={{ "aria-labelledby": "settingsLanguage" }}
        value={language}
        onChange={handleChange}
      >
        <MenuItem value="de_DE">{Blockly.Msg.settings_language_de}</MenuItem>
        <MenuItem value="en_US">{Blockly.Msg.settings_language_en}</MenuItem>
      </Select>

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
