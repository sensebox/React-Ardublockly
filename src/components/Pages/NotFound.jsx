import React from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import * as Blockly from "blockly";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ExploreOffOutlinedIcon from "@mui/icons-material/ExploreOffOutlined";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";

import Breadcrumbs from "../ui/Breadcrumbs";
import EmptyState from "../ui/EmptyState";

export default function NotFound({ button }) {
  const navigate = useNavigate();
  const location = useLocation();
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  return (
    <Box>
      <Breadcrumbs
        content={[
          { link: location.pathname, title: Blockly.Msg.notfound_breadcrumb },
        ]}
      />
      <EmptyState
        icon={<ExploreOffOutlinedIcon />}
        title={Blockly.Msg.notfound_head}
        text={Blockly.Msg.notfound_text}
        sx={{ py: { xs: 6, md: 10 } }}
        action={
          <Button
            variant="contained"
            disableElevation
            size="large"
            data-testid="notfound-home"
            startIcon={button ? undefined : <HomeRoundedIcon />}
            onClick={() => navigate(button ? button.link : "/")}
            sx={{
              mt: 1,
              textTransform: "none",
              fontWeight: 600,
              borderRadius: 2,
            }}
          >
            {button ? button.title : Blockly.Msg.notfound_button_home}
          </Button>
        }
      />
    </Box>
  );
}
