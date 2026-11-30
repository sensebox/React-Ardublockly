import React, { useEffect, useState } from "react";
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
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SettingsIcon from "@mui/icons-material/Settings";
import TuneIcon from "@mui/icons-material/Tune";
import ExtensionIcon from "@mui/icons-material/Extension";
import DeveloperBoardIcon from "@mui/icons-material/DeveloperBoard";

const SECTIONS = [
  {
    id: "settings-general",
    titleKey: "settings_group_general",
    Icon: TuneIcon,
  },
  {
    id: "settings-editor",
    titleKey: "settings_group_editor",
    Icon: ExtensionIcon,
  },
  {
    id: "settings-board",
    titleKey: "settings_group_board",
    Icon: DeveloperBoardIcon,
  },
];

export default function Settings() {
  const navigate = useNavigate();
  const location = useLocation();

  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);
  const pageVisits = useSelector((state) => state.general.pageVisits);

  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);

  // Highlight the section currently in view in the side navigation
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    setActiveSection(id);
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const goBack = () => (pageVisits > 0 ? navigate(-1) : navigate("/"));

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        breadcrumbs={[
          { link: location.pathname, title: Blockly.Msg.settings_head },
        ]}
        icon={<SettingsIcon />}
        title={Blockly.Msg.settings_head}
        subtitle={Blockly.Msg.settings_subtitle}
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "240px 1fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        {/* Side navigation */}
        <Box
          component="nav"
          sx={{
            display: { xs: "none", md: "block" },
            position: "sticky",
            top: 16,
          }}
        >
          <SectionCard contentSx={{ p: 1, "&:last-child": { pb: 1 } }}>
            {SECTIONS.map(({ id, titleKey, Icon }) => {
              const selected = activeSection === id;
              return (
                <ListItemButton
                  key={id}
                  selected={selected}
                  onClick={() => scrollTo(id)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    "&:last-of-type": { mb: 0 },
                    "&.Mui-selected": {
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      "&:hover": { bgcolor: "primary.dark" },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: "inherit" }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={Blockly.Msg[titleKey]}
                    primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }}
                  />
                </ListItemButton>
              );
            })}
          </SectionCard>
          <Button
            fullWidth
            sx={{ mt: 2, textTransform: "none", borderRadius: 2 }}
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={goBack}
          >
            {Blockly.Msg.button_back}
          </Button>
        </Box>

        {/* Setting groups */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <SectionCard
            id="settings-general"
            icon={<TuneIcon />}
            title={Blockly.Msg.settings_group_general}
            data-testid="settings-group-general"
            sx={{ scrollMarginTop: 16 }}
            contentSx={{ pb: 1 }}
          >
            <LanguageSelector />
            <SoundsSelector />
          </SectionCard>

          <SectionCard
            id="settings-editor"
            icon={<ExtensionIcon />}
            title={Blockly.Msg.settings_group_editor}
            data-testid="settings-group-editor"
            sx={{ scrollMarginTop: 16 }}
          >
            <RenderSelector />
            <Divider />
            <StatsSelector />
            <TabletMode />
          </SectionCard>

          <SectionCard
            id="settings-board"
            icon={<DeveloperBoardIcon />}
            title={Blockly.Msg.settings_group_board}
            data-testid="settings-group-board"
            sx={{ scrollMarginTop: 16 }}
          >
            <DeviceSelector />
            <Divider />
            <CompilerSelector />
          </SectionCard>

          {/* On small screens the side navigation (with its back button) is hidden */}
          <Button
            sx={{
              display: { xs: "inline-flex", md: "none" },
              alignSelf: "flex-start",
              textTransform: "none",
              borderRadius: 2,
            }}
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={goBack}
          >
            {Blockly.Msg.button_back}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
