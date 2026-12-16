import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setStatistics } from "../../actions/generalActions";

import * as Blockly from "blockly/core";

import SettingRow from "../ui/SettingRow";

import Switch from "@mui/material/Switch";

export default function StatsSelector() {
  const dispatch = useDispatch();
  const statistics = useSelector((s) => s.general.statistics);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  return (
    <SettingRow
      label={Blockly.Msg.settings_statistics}
      labelId="settingsStatistics"
      description={Blockly.Msg.settings_statistics_text}
      compactControl
      onToggle={() => dispatch(setStatistics(!statistics))}
    >
      <Switch
        id="statistics-selector"
        checked={Boolean(statistics)}
        onChange={(e) => dispatch(setStatistics(e.target.checked))}
        inputProps={{ "aria-labelledby": "settingsStatistics" }}
      />
    </SettingRow>
  );
}
