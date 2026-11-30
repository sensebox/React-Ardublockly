import React from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

import * as Blockly from "blockly/core";

import PageHeader from "../ui/PageHeader";
import SectionCard from "../ui/SectionCard";
import LanguageSelector from "./LanguageSelector";
import RenderSelector from "./RenderSelector";
import StatsSelector from "./StatsSelector";
import TabletMode from "./TabletMode";
import SoundsSelector from "./SoundsSelector";
import DeviceSelector from "./DeviceSelector";
import CompilerSelector from "./CompilerSelector";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SettingsIcon from "@mui/icons-material/Settings";
import TuneIcon from "@mui/icons-material/Tune";
import ExtensionIcon from "@mui/icons-material/Extension";
import DeveloperBoardIcon from "@mui/icons-material/DeveloperBoard";

export default function Settings() {
  const navigate = useNavigate();
  const location = useLocation();

  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);
  const pageVisits = useSelector((state) => state.general.pageVisits);

  return (
    <Box sx={{ maxWidth: 960, mx: "auto", pb: 4 }}>
      <PageHeader
        breadcrumbs={[
          { link: location.pathname, title: Blockly.Msg.settings_head },
        ]}
        icon={<SettingsIcon />}
        title={Blockly.Msg.settings_head}
        subtitle={Blockly.Msg.settings_subtitle}
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        <SectionCard
          icon={<TuneIcon />}
          title={Blockly.Msg.settings_group_general}
          data-testid="settings-group-general"
          contentSx={{ pb: 1 }}
        >
          <LanguageSelector />
          <SoundsSelector />
        </SectionCard>

        <SectionCard
          icon={<ExtensionIcon />}
          title={Blockly.Msg.settings_group_editor}
          data-testid="settings-group-editor"
        >
          <RenderSelector />
          <StatsSelector />
          <TabletMode />
        </SectionCard>

        <SectionCard
          icon={<DeveloperBoardIcon />}
          title={Blockly.Msg.settings_group_board}
          data-testid="settings-group-board"
        >
          <DeviceSelector />
          <Divider />
          <CompilerSelector />
        </SectionCard>
      </Box>

      <Button
        sx={{ mt: 3, textTransform: "none" }}
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        onClick={() => (pageVisits > 0 ? navigate(-1) : navigate("/"))}
      >
        {Blockly.Msg.button_back}
      </Button>
    </Box>
  );
}
