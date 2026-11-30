import React from "react";
import { useSelector } from "react-redux";
import * as Blockly from "blockly/core";

import PageHeader from "../ui/PageHeader";
import SectionCard from "../ui/SectionCard";

import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import AccountCircleOutlinedIcon from "@mui/icons-material/AccountCircleOutlined";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SensorsIcon from "@mui/icons-material/Sensors";
import RouterOutlinedIcon from "@mui/icons-material/RouterOutlined";

const OSEM_URL = "https://opensensemap.org/";

function InfoRow({ icon, label, value }) {
  return (
    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5, py: 1 }}>
      <Box sx={{ color: "primary.main", display: "flex", mt: 0.25 }}>
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          {label}
        </Typography>
        <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

export default function Account() {
  const user = useSelector((state) => state.auth.user);
  const boxes = Array.isArray(user.boxes) ? user.boxes : null;

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        breadcrumbs={[{ link: "/user", title: Blockly.Msg.account_head }]}
        icon={<AccountCircleOutlinedIcon />}
        title={Blockly.Msg.account_head}
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(300px, 1fr) 2fr" },
          gap: 3,
          alignItems: "start",
        }}
      >
        <SectionCard>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: "primary.main",
                fontSize: 24,
              }}
            >
              {(user.name || user.email || "?").charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" fontWeight={600} noWrap>
                {user.name || user.email}
              </Typography>
              {user.blocklyRole && (
                <Chip
                  size="small"
                  label={user.blocklyRole}
                  color="primary"
                  variant="outlined"
                />
              )}
            </Box>
          </Box>
          {user.name && (
            <InfoRow
              icon={<BadgeOutlinedIcon fontSize="small" />}
              label={Blockly.Msg.account_name}
              value={user.name}
            />
          )}
          <InfoRow
            icon={<AlternateEmailIcon fontSize="small" />}
            label={Blockly.Msg.account_email}
            value={user.email}
          />
        </SectionCard>

        {boxes && (
          <SectionCard
            icon={<RouterOutlinedIcon />}
            title={Blockly.Msg.account_boxes}
          >
            <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
              {Blockly.Msg.account_osem_info_1}{" "}
              <Link href={OSEM_URL} target="_blank" rel="noreferrer">
                openSenseMap
              </Link>{" "}
              {Blockly.Msg.account_osem_info_2}
            </Alert>

            {boxes.length === 0 ? (
              <Typography sx={{ color: "text.secondary" }}>
                {Blockly.Msg.account_no_boxes_1}{" "}
                <Link href={OSEM_URL} target="_blank" rel="noreferrer">
                  openSenseMap
                </Link>{" "}
                {Blockly.Msg.account_no_boxes_2}
              </Typography>
            ) : (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    md: "repeat(3, 1fr)",
                  },
                  gap: 2,
                }}
              >
                {boxes.map((box) => (
                  <Card
                    key={box._id}
                    variant="outlined"
                    sx={{
                      borderRadius: 3,
                      transition: "all 0.2s ease-in-out",
                      "&:hover": { boxShadow: 3, borderColor: "primary.main" },
                    }}
                  >
                    <CardActionArea
                      component="a"
                      href={`https://opensensemap.org/explore/${box._id}`}
                      target="_blank"
                      rel="noreferrer"
                      sx={{ height: "100%" }}
                    >
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {box.name}
                        </Typography>
                        <InfoRow
                          icon={<Inventory2OutlinedIcon fontSize="small" />}
                          label={Blockly.Msg.account_model}
                          value={box.model}
                        />
                        <InfoRow
                          icon={<PlaceOutlinedIcon fontSize="small" />}
                          label={Blockly.Msg.account_location}
                          value={`${box.exposure} (lon: ${box.currentLocation?.coordinates?.[0]}, lat: ${box.currentLocation?.coordinates?.[1]})`}
                        />
                        <InfoRow
                          icon={<SensorsIcon fontSize="small" />}
                          label={Blockly.Msg.account_sensors}
                          value={(box.sensors || [])
                            .map((sensor) => sensor.title)
                            .join(", ")}
                        />
                      </CardContent>
                    </CardActionArea>
                  </Card>
                ))}
              </Box>
            )}
          </SectionCard>
        )}
      </Box>
    </Box>
  );
}
