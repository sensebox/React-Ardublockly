import React, { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useSelector, useDispatch } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { logout } from "../actions/authActions";
import LeaveClassroomDialog from "./Classroom/LeaveClassroomDialog";
import senseboxLogo from "@/sensebox_logo.svg";

import { alpha } from "@mui/material/styles";
import {
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  Box,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  Link as MuiLink,
  Menu,
  MenuItem,
  Button,
} from "@mui/material";

import Tour from "reactour";
import { home, assessment } from "./Tour";

import * as Blockly from "blockly";
import Tooltip from "@mui/material/Tooltip";

import {
  faBars,
  faChevronLeft,
  faLayerGroup,
  faSignInAlt,
  faSignOutAlt,
  faUserCircle,
  faQuestionCircle,
  faCog,
  faChalkboardTeacher,
  faTools,
  faLightbulb,
  faCode,
  faPuzzlePiece,
  faUser,
  faMicrochip,
  faEarthEurope,
  faEarthAmericas,
  faCaretDown,
  faEye,
  faPlug,
  faCircleCheck,
  faArrowUpRightFromSquare,
  faChalkboardUser,
  faUserGraduate,
  faDoorOpen,
  faDoorClosed,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { setLanguage } from "../actions/generalActions";
import { setBoard } from "../actions/boardAction";
import { De } from "./Blockly/msg/de";
import { En } from "./Blockly/msg/en";
import { useFlash } from "./Workspace/ToolbarItems/CompileAndUploadDialog/useFlash";
import ConnectDeviceDialog from "./Workspace/ToolbarItems/CompileAndUploadDialog/ConnectDeviceDialog";

const drawerItemSx = (theme) => ({
  position: "relative",
  borderRadius: 2,
  mb: 0.25,
  py: 0.75,
  transition: "all 0.2s ease-in-out",
  "& .drawer-icon": {
    width: 32,
    height: 32,
    borderRadius: 1.5,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    bgcolor: alpha(theme.palette.primary.main, 0.08),
    color: "primary.main",
    transition: "all 0.2s ease-in-out",
  },
  "&:hover .drawer-icon": {
    bgcolor: alpha(theme.palette.primary.main, 0.16),
  },
  "&.Mui-selected": {
    bgcolor: alpha(theme.palette.primary.main, 0.12),
    color: "primary.main",
    "& .MuiListItemText-primary": { fontWeight: 600 },
    "& .drawer-icon": {
      bgcolor: "primary.main",
      color: "primary.contrastText",
    },
    "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.18) },
    // accent bar on the left edge
    "&::before": {
      content: '""',
      position: "absolute",
      left: -12,
      top: 8,
      bottom: 8,
      width: 4,
      borderRadius: "0 4px 4px 0",
      bgcolor: "primary.main",
    },
  },
});

const drawerSubheaderSx = {
  bgcolor: "transparent",
  lineHeight: "32px",
  px: 1,
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "text.secondary",
};

const drawerLegalLinkSx = {
  typography: "caption",
  color: "text.secondary",
  textDecoration: "none",
  "&:hover": { color: "primary.main", textDecoration: "underline" },
};

const menuPaperProps = {
  sx: { borderRadius: 2, mt: 1, minWidth: 180, boxShadow: 6 },
};

/** Outlined pill button used in the app bar (board, language, device). */
const NavPillButton = React.forwardRef(function NavPillButton(
  { filled, sx, ...props },
  ref,
) {
  return (
    <Button
      ref={ref}
      {...props}
      sx={{
        display: { xs: "none", md: "flex" },
        textTransform: "none",
        fontWeight: 600,
        borderRadius: "25px",
        border: "2px solid",
        borderColor: "common.white",
        px: 2,
        py: 0.25,
        bgcolor: filled ? "common.white" : "transparent",
        color: filled ? "primary.main" : "inherit",
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          bgcolor: filled ? "common.white" : "rgba(255,255,255,0.15)",
        },
        ...sx,
      }}
    />
  );
});

const Navbar = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  // Redux state
  const tutorialIsLoading = useSelector((s) => s.tutorial.progress);
  const projectIsLoading = useSelector((s) => s.project.progress);
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const user = useSelector((s) => s.auth.user);
  const tutorial = useSelector((s) => s.tutorial.tutorials[0]);
  const activeStep = useSelector((s) => s.tutorial.activeStep);
  const language = useSelector((s) => s.general.language);
  const selectedBoard = useSelector((s) => s.board.board);
  // student who joined a classroom (no account)
  const classroomSession = useSelector((s) => s.classroom.session);

  // Local state
  const [open, setOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const langRef = useRef(null);
  const mcuRef = useRef(null);
  const [anchorElLang, setAnchorElLang] = useState(null);
  const [anchorElBoard, setAnchorElBoard] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);

  // Device connection (Web Serial) shared with the compile button. The actual
  // connect + bootloader-preparation flow is guided by the ConnectDeviceDialog.
  const {
    supported: serialSupported,
    connected: deviceConnected,
    resetDevice,
  } = useFlash();
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);

  // on mount: handle ?tour
  useEffect(() => {
    const tour = new URLSearchParams(location.search).get("tour");
    if (tour) setIsTourOpen(true);
  }, [location.search]);

  const toggleDrawer = () => setOpen((o) => !o);
  const openTour = () => setIsTourOpen(true);
  const closeTour = () => setIsTourOpen(false);

  const handleLangOpen = () => setAnchorElLang(langRef.current);
  const handleLangClose = () => setAnchorElLang(null);
  const handleBoardOpen = () => setAnchorElBoard(mcuRef.current);
  const handleBoardClose = () => setAnchorElBoard(null);
  const handleUserOpen = (e) => setAnchorElUser(e.currentTarget);
  const handleUserClose = () => setAnchorElUser(null);

  const changeLanguage = (val) => {
    dispatch(setLanguage(val));
    if (val === "de_DE") {
      Blockly.setLocale(De);
    } else if (val === "en_US") {
      Blockly.setLocale(En);
    }
    handleLangClose();
  };
  const changeBoard = (val) => {
    dispatch(setBoard(val));
    handleBoardClose();
  };
  const handleLogout = () => {
    dispatch(logout());
    handleUserClose();
  };
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const handleLeaveClassroom = () => setLeaveDialogOpen(true);

  const renderDrawerItem = (item) =>
    item.restriction || !("restriction" in item) ? (
      <ListItemButton
        {...(item.link ? { component: Link, to: item.link } : {})}
        key={item.text}
        onClick={() => {
          if (item.action) item.action();
          toggleDrawer();
        }}
        selected={Boolean(item.link) && location.pathname === item.link}
        sx={drawerItemSx}
      >
        <ListItemIcon sx={{ minWidth: 44 }}>
          <Box className="drawer-icon">
            <FontAwesomeIcon icon={item.icon} fixedWidth />
          </Box>
        </ListItemIcon>
        <ListItemText primary={item.text} />
      </ListItemButton>
    ) : null;

  const isHome = location.pathname === "/";
  const isCodeEditor = location.pathname === "/codeeditor";
  // loaded projects (gallery, own projects, share links) use the same workspace
  const isProjectView =
    /^\/(gallery|project|share)\/.+$/.test(location.pathname) ||
    /^\/classroom\/(my\/[^/]+|[^/]+\/project\/[^/]+)$/.test(location.pathname);
  const isTeachable =
    location.pathname === "/teachable" ||
    location.pathname === "/teachable/image" ||
    location.pathname === "/teachable/spell" ||
    location.pathname === "/teachable/orientation";
  const isAssessment =
    /^\/tutorial\/.{1,}$/.test(location.pathname) &&
    !tutorialIsLoading &&
    tutorial?.steps[activeStep]?.type === "task";

  return (
    <div>
      <ConnectDeviceDialog
        open={connectDialogOpen}
        onClose={() => setConnectDialogOpen(false)}
      />
      <LeaveClassroomDialog
        open={leaveDialogOpen}
        onClose={() => setLeaveDialogOpen(false)}
      />
      <AppBar
        position="relative"
        color="primary"
        style={{
          height: "50px",
          marginBottom:
            tutorialIsLoading || projectIsLoading || isHome ? "0px" : "30px",
          boxShadow:
            tutorialIsLoading || projectIsLoading
              ? "none"
              : "0px 2px 4px -1px rgba(0,0,0,0.2),0px 4px 5px 0px rgba(0,0,0,0.14),0px 1px 10px 0px rgba(0,0,0,0.12)",
        }}
      >
        <Toolbar
          style={{
            height: "50px",
            minHeight: "50px",
            padding: 0,
            color: "white",
          }}
        >
          <IconButton
            data-testid="navbar-menu-button"
            color="inherit"
            onClick={toggleDrawer}
            style={{ margin: "0 10px" }}
            size="large"
          >
            <FontAwesomeIcon icon={faBars} />
          </IconButton>

          <Link to={"/"} style={{ textDecoration: "none", color: "inherit" }}>
            <Typography variant="h6" noWrap>
              senseBox Blockly
            </Typography>
          </Link>
          <Link to={"/"} style={{ marginLeft: "10px" }}>
            <img
              src={senseboxLogo}
              alt="senseBox-Logo"
              style={{ width: "35px", height: "auto" }}
            />
          </Link>

          <div
            style={{
              margin: "0 0 0 auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {(isHome || isProjectView || location.pathname === "/qoool") && (
              <div style={{ padding: "12px" }}>
                <NavPillButton
                  id="navbar-selected-board" // 👈 eindeutig für Cypress
                  ref={mcuRef}
                  onClick={handleBoardOpen}
                  startIcon={<FontAwesomeIcon icon={faMicrochip} />}
                  endIcon={<FontAwesomeIcon icon={faCaretDown} />}
                >
                  {selectedBoard === "MCU:MINI" ? "MCU:mini" : selectedBoard}
                </NavPillButton>
                <Menu
                  id="navbarBoardSelect"
                  anchorEl={anchorElBoard}
                  anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                  transformOrigin={{ vertical: "top", horizontal: "center" }}
                  open={Boolean(anchorElBoard)}
                  onClose={handleBoardClose}
                  PaperProps={menuPaperProps}
                >
                  {["MCU", "MCU-S2", "MCU-Eye"].map((b) => (
                    <MenuItem
                      key={b}
                      value={b}
                      selected={selectedBoard === b.toUpperCase()}
                      onClick={() => changeBoard(b)}
                    >
                      {b === "MCU:MINI" ? "MCU:mini" : b}
                    </MenuItem>
                  ))}
                </Menu>
              </div>
            )}

            {(isHome || isTeachable || location.pathname === "/qoool") && (
              <div style={{ padding: "12px" }}>
                <NavPillButton
                  ref={langRef}
                  onClick={handleLangOpen}
                  id="navbar-language-select"
                  startIcon={
                    <FontAwesomeIcon
                      icon={
                        language === "en_US" ? faEarthAmericas : faEarthEurope
                      }
                    />
                  }
                  endIcon={<FontAwesomeIcon icon={faCaretDown} />}
                >
                  {language === "en_US" ? "English" : "Deutsch"}
                </NavPillButton>
                <Menu
                  anchorEl={anchorElLang}
                  anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
                  transformOrigin={{ vertical: "top", horizontal: "center" }}
                  open={Boolean(anchorElLang)}
                  onClose={handleLangClose}
                  PaperProps={menuPaperProps}
                >
                  <MenuItem
                    id="navbar-language-select-de"
                    selected={language === "de_DE"}
                    onClick={() => changeLanguage("de_DE")}
                  >
                    Deutsch
                  </MenuItem>
                  <MenuItem
                    id="navbar-language-select-en"
                    selected={language === "en_US"}
                    onClick={() => changeLanguage("en_US")}
                  >
                    English
                  </MenuItem>
                </Menu>
              </div>
            )}

            {(isHome || isCodeEditor || isProjectView) && serialSupported && (
              <div style={{ padding: "12px" }}>
                {deviceConnected ? (
                  <Tooltip title={Blockly.Msg.navbar_disconnect_device} arrow>
                    <NavPillButton
                      id="navbar-device-connect"
                      filled
                      onClick={resetDevice}
                      startIcon={<FontAwesomeIcon icon={faCircleCheck} />}
                    >
                      {Blockly.Msg.navbar_device_connected}
                    </NavPillButton>
                  </Tooltip>
                ) : (
                  <NavPillButton
                    id="navbar-device-connect"
                    onClick={() => setConnectDialogOpen(true)}
                    startIcon={<FontAwesomeIcon icon={faPlug} />}
                  >
                    {Blockly.Msg.navbar_connect_device}
                  </NavPillButton>
                )}
              </div>
            )}

            {(isHome || isAssessment) && (
              <Tooltip title={Blockly.Msg.navbar_tour} arrow>
                <IconButton
                  color="inherit"
                  onClick={openTour}
                  aria-label={Blockly.Msg.navbar_tour}
                  sx={{ ml: "auto", mr: "30px" }}
                  size="large"
                >
                  <FontAwesomeIcon icon={faQuestionCircle} />
                </IconButton>
              </Tooltip>
            )}

            {classroomSession && !user && (
              <div style={{ padding: "12px 0" }}>
                <NavPillButton
                  component={Link}
                  to="/classroom/my"
                  id="navbar-classroom"
                  filled
                  startIcon={<FontAwesomeIcon icon={faUserGraduate} />}
                >
                  {classroomSession.student.nickname} ·{" "}
                  {classroomSession.classroom.name}
                </NavPillButton>
              </div>
            )}

            {user ? (
              <>
                <IconButton
                  color="inherit"
                  onClick={handleUserOpen}
                  style={{ margin: "0 30px 0 0" }}
                  size="large"
                >
                  <FontAwesomeIcon icon={faUser} />
                </IconButton>
                <Menu
                  anchorEl={anchorElUser}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "center",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "center",
                  }}
                  open={Boolean(anchorElUser)}
                  onClose={handleUserClose}
                  PaperProps={{ sx: { ...menuPaperProps.sx, minWidth: 240 } }}
                >
                  <Box sx={{ px: 2, pt: 1, pb: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={600}>
                      {user.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {user.email}
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 1 }} />
                  <MenuItem
                    component={Link}
                    to={"/user"}
                    onClick={handleUserClose}
                  >
                    <ListItemIcon>
                      <FontAwesomeIcon icon={faUserCircle} />
                    </ListItemIcon>
                    {Blockly.Msg.navbar_account}
                  </MenuItem>
                  <MenuItem
                    component={Link}
                    to={"/settings"}
                    onClick={handleUserClose}
                  >
                    <ListItemIcon>
                      <FontAwesomeIcon icon={faCog} />
                    </ListItemIcon>
                    {Blockly.Msg.navbar_settings}
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <ListItemIcon>
                      <FontAwesomeIcon icon={faSignOutAlt} />
                    </ListItemIcon>
                    {Blockly.Msg.navbar_logout}
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Link
                to={"/user/login"}
                style={{ textDecoration: "none", color: "white" }}
              >
                <IconButton
                  color="inherit"
                  size="large"
                  style={{ margin: "0 30px 0 auto" }}
                >
                  <FontAwesomeIcon icon={faUser} />
                </IconButton>
              </Link>
            )}
          </div>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        anchor="left"
        onClose={toggleDrawer}
        open={open}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 280 },
            borderTopRightRadius: { sm: 20 },
            borderBottomRightRadius: { sm: 20 },
            display: "flex",
            flexDirection: "column",
            overflowX: "hidden",
          },
        }}
        ModalProps={{ keepMounted: true }}
      >
        {/* Header */}
        <Box
          sx={(theme) => ({
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: 2.5,
            py: 2,
            color: "primary.contrastText",
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          })}
        >
          <Box
            component="img"
            src={senseboxLogo}
            alt="senseBox-Logo"
            sx={{ width: 36, height: "auto" }}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
              senseBox Blockly
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              {Blockly.Msg.navbar_menu}
            </Typography>
          </Box>
          <IconButton
            onClick={toggleDrawer}
            size="small"
            aria-label={Blockly.Msg.navbar_menu}
            sx={{
              color: "inherit",
              bgcolor: "rgba(255,255,255,0.15)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
            }}
          >
            <FontAwesomeIcon icon={faChevronLeft} size="xs" />
          </IconButton>
        </Box>

        {/* Navigation */}
        <Box sx={{ flex: 1, overflowY: "auto", px: 1.5, pt: 1 }}>
          {[
            {
              title: Blockly.Msg.navbar_group_code,
              items: [
                {
                  text: Blockly.Msg.navbar_blockly,
                  icon: faPuzzlePiece,
                  link: "/",
                },
                { text: "Code Editor", icon: faCode, link: "/codeeditor" },
              ],
            },
            {
              title: Blockly.Msg.navbar_group_learn,
              items: [
                {
                  text: Blockly.Msg.navbar_tutorials,
                  icon: faChalkboardTeacher,
                  link: "/tutorial",
                },
                {
                  text: Blockly.Msg.navbar_tutorialbuilder,
                  icon: faTools,
                  link: "/tutorial/builder",
                  restriction: user,
                },
                {
                  text: Blockly.Msg.navbar_gallery,
                  icon: faLightbulb,
                  link: "/gallery",
                },
                {
                  text: Blockly.Msg.navbar_projects,
                  icon: faLayerGroup,
                  link: "/project",
                  restriction: isAuthenticated,
                },
                {
                  text: Blockly.Msg.navbar_classrooms,
                  icon: faChalkboardUser,
                  link: "/classroom",
                  restriction: isAuthenticated,
                },
                {
                  text: Blockly.Msg.navbar_classroom_my,
                  icon: faUserGraduate,
                  link: "/classroom/my",
                  restriction: Boolean(classroomSession),
                },
                {
                  text: "QOOOL Lab",
                  icon: faLightbulb,
                  link: "/qoool",
                },
                {
                  text: Blockly.Msg.navbar_teachablesensebox,
                  icon: faEye,
                  link: "/teachable",
                },
              ],
            },
          ].map((group) => (
            <List
              key={group.title}
              dense
              subheader={
                <ListSubheader disableSticky sx={drawerSubheaderSx}>
                  {group.title}
                </ListSubheader>
              }
            >
              {group.items.map(renderDrawerItem)}
            </List>
          ))}
        </Box>

        {/* Account & settings */}
        <Box sx={{ flexShrink: 0, px: 1.5 }}>
          <Divider sx={{ mx: 1 }} />
          <List dense>
            {[
              {
                text: Blockly.Msg.navbar_login,
                icon: faSignInAlt,
                link: "/user/login",
                restriction: !isAuthenticated,
              },
              {
                text: Blockly.Msg.navbar_classroom_join,
                icon: faDoorOpen,
                link: "/classroom/join",
                restriction: !isAuthenticated && !classroomSession,
              },
              {
                text: Blockly.Msg.navbar_classroom_leave,
                icon: faDoorClosed,
                action: handleLeaveClassroom,
                restriction: Boolean(classroomSession),
              },
              {
                text: Blockly.Msg.navbar_account,
                icon: faUserCircle,
                link: "/user",
                restriction: isAuthenticated,
              },
              {
                text: Blockly.Msg.navbar_logout,
                icon: faSignOutAlt,
                action: handleLogout,
                restriction: isAuthenticated,
              },
              { text: "FAQ", icon: faQuestionCircle, link: "/faq" },
              {
                text: Blockly.Msg.navbar_settings,
                icon: faCog,
                link: "/settings",
              },
            ].map(renderDrawerItem)}
          </List>
        </Box>

        {/* Legal links */}
        <Box
          sx={{
            flexShrink: 0,
            px: 2.5,
            py: 1.5,
            bgcolor: "background.grey",
            borderTop: 1,
            borderColor: "divider",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            columnGap: 1,
            rowGap: 0.5,
          }}
        >
          <MuiLink
            component={Link}
            to="/impressum"
            onClick={toggleDrawer}
            sx={drawerLegalLinkSx}
          >
            {Blockly.Msg.navbar_impressum}
          </MuiLink>
          <Typography variant="caption" color="text.disabled">
            ·
          </Typography>
          <MuiLink
            component={Link}
            to="/privacy"
            onClick={toggleDrawer}
            sx={drawerLegalLinkSx}
          >
            {Blockly.Msg.navbar_privacy}
          </MuiLink>
          <Typography variant="caption" color="text.disabled">
            ·
          </Typography>
          <MuiLink
            href="https://sensebox.de"
            target="_blank"
            rel="noopener noreferrer"
            sx={drawerLegalLinkSx}
          >
            {Blockly.Msg.navbar_sensebox_website}{" "}
            <FontAwesomeIcon icon={faArrowUpRightFromSquare} size="xs" />
          </MuiLink>
        </Box>
      </Drawer>
      <Tour
        steps={isHome ? home() : assessment()}
        isOpen={isTourOpen}
        onRequestClose={closeTour}
      />
    </div>
  );
};

Navbar.propTypes = {
  tutorialIsLoading: PropTypes.bool,
  projectIsLoading: PropTypes.bool,
  isAuthenticated: PropTypes.bool,
  user: PropTypes.object,
  language: PropTypes.string,
  selectedBoard: PropTypes.string,
};

export default Navbar;
