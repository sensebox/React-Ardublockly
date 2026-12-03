import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setSounds } from "../../actions/generalActions";

import * as Blockly from "blockly/core";

import SettingRow from "../ui/SettingRow";

import Switch from "@mui/material/Switch";

export default function SoundsSelector() {
  const dispatch = useDispatch();
  const sounds = useSelector((s) => s.general.sounds);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  return (
    <SettingRow
      label={Blockly.Msg.settings_sounds}
      labelId="settingsSounds"
      description={Blockly.Msg.settings_sounds_text}
      compactControl
      onToggle={() => dispatch(setSounds(!sounds))}
    >
      <Switch
        id="sounds-selector"
        checked={Boolean(sounds)}
        onChange={(e) => dispatch(setSounds(e.target.checked))}
        inputProps={{ "aria-labelledby": "settingsSounds" }}
      />
    </SettingRow>
  );
}
