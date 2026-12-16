import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { shareProject } from "../../../actions/projectActions";
import { clearMessages } from "../../../actions/messageActions";
import QRCode from "qrcode.react";
import { createShareShortLink } from "../../../helpers/shareUrlBuilder";

import moment from "moment";

import Dialog from "../../ui/Dialog";
import Snackbar from "../../Snackbar";
import ToolbarIconButton from "./ToolbarIconButton";

import {
  EmailShareButton,
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  EmailIcon,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
} from "react-share";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DownloadIcon from "@mui/icons-material/Download";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ScheduleIcon from "@mui/icons-material/Schedule";

import { faShareAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import * as Blockly from "blockly/core";

const SHARE_TEXT = "I created this sketch for my senseBox. Have a look!";

const remainingValidity = (shared) => {
  const now = moment().utc();
  const days = moment(shared).diff(now, "days");
  if (days !== 0) return `${days} ${Blockly.Msg.share_unit_days}`;
  const hours = moment(shared).diff(now, "hours");
  if (hours !== 0) return `${hours} ${Blockly.Msg.share_unit_hours}`;
  return `${moment(shared).diff(now, "minutes")} ${Blockly.Msg.share_unit_minutes}`;
};

export default function ShareProject({
  style,
  multiple,
  project,
  projectType,
}) {
  const dispatch = useDispatch();
  const name = useSelector((state) => state.workspace.name);
  const message = useSelector((state) => state.message);
  const isEmbedded = useSelector((state) => state.general.embeddedMode);

  const [open, setOpen] = useState(false);
  const [shortLink, setShortLink] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });
  const prevMessage = useRef(message);

  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  const createShortlink = (id) => {
    setIsFetching(true);
    createShareShortLink(id, isEmbedded)
      .then((link) => setShortLink(link))
      .catch(() => {})
      .finally(() => setIsFetching(false));
  };

  useEffect(() => {
    if (prevMessage.current === message) return;
    prevMessage.current = message;
    const isMine = !multiple || message.status === project?._id;
    if (message.id === "SHARE_SUCCESS" && isMine) {
      createShortlink(message.status);
      setOpen(true);
    } else if (message.id === "SHARE_FAIL" && isMine) {
      showSnackbar(Blockly.Msg.messages_SHARE_FAIL, "error");
      window.scrollTo(0, 0);
    }
  }, [message]);

  useEffect(() => () => dispatch(clearMessages()), [dispatch]);

  const shareBlocks = () => {
    if (projectType === "project" && project.shared) {
      // project is already shared
      setOpen(true);
    } else {
      dispatch(
        shareProject(
          name || project.title,
          projectType,
          project ? project._id : undefined,
        ),
      );
    }
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById("qr-gen");
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
    const downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = `${shortLink}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const alreadyShared =
    project && project.shared && message.id !== "SHARE_SUCCESS";

  return (
    <div style={style}>
      {isEmbedded ? (
        <Button
          className="shareBlocks embedded-button embedded-button-primary"
          onClick={shareBlocks}
          variant="contained"
          startIcon={<FontAwesomeIcon icon={faShareAlt} size="sm" />}
        >
          <span className="embedded-button-label">
            {Blockly.Msg.tooltip_share_project}
          </span>
        </Button>
      ) : (
        <ToolbarIconButton
          title={Blockly.Msg.tooltip_share_project}
          className="shareBlocks"
          onClick={shareBlocks}
        >
          <FontAwesomeIcon icon={faShareAlt} size="xs" />
        </ToolbarIconButton>
      )}

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
      <Dialog
        open={open}
        maxWidth="sm"
        fullWidth
        icon={<ShareOutlinedIcon />}
        title={Blockly.Msg.messages_SHARE_SUCCESS}
        subtitle={
          isEmbedded
            ? Blockly.Msg.share_link_text_embedded
            : Blockly.Msg.share_link_text
        }
        onClose={() => setOpen(false)}
      >
        {isFetching ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {/* Link with copy button */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                bgcolor: "background.grey",
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                pl: 2,
                pr: 0.5,
                py: 0.5,
              }}
            >
              {isEmbedded ? (
                <Typography sx={{ flex: 1, wordBreak: "break-all" }}>
                  {shortLink}
                </Typography>
              ) : (
                <Link
                  href={shortLink}
                  target="_blank"
                  rel="noreferrer"
                  underline="hover"
                  onClick={() => setOpen(false)}
                  sx={{ flex: 1, wordBreak: "break-all" }}
                >
                  {shortLink}
                </Link>
              )}
              <Tooltip title={Blockly.Msg.tooltip_copy_link} arrow>
                <IconButton
                  aria-label={Blockly.Msg.tooltip_copy_link}
                  onClick={() => {
                    navigator.clipboard.writeText(shortLink);
                    showSnackbar(Blockly.Msg.messages_copylink_success);
                  }}
                >
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            {/* QR code */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  p: 2,
                  borderRadius: 3,
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "common.white",
                  lineHeight: 0,
                }}
              >
                <QRCode
                  id="qr-gen"
                  value={shortLink}
                  size={200}
                  level="L"
                  includeMargin={false}
                />
              </Box>
              <Button
                className="download QR Code"
                onClick={downloadQRCode}
                variant="outlined"
                startIcon={<DownloadIcon />}
                sx={{ textTransform: "none", borderRadius: 2 }}
              >
                {Blockly.Msg.share_download_qr}
              </Button>
            </Box>

            {!isEmbedded && (
              <Box sx={{ display: "flex", justifyContent: "center", gap: 1 }}>
                <FacebookShareButton
                  url={shortLink}
                  quote={SHARE_TEXT}
                  hashtag="#senseBox"
                >
                  <FacebookIcon size={36} round />
                </FacebookShareButton>
                <TwitterShareButton
                  url={shortLink}
                  title={SHARE_TEXT}
                  hashtags={["senseBox", "Blockly", "citizenScience"]}
                >
                  <TwitterIcon size={36} round />
                </TwitterShareButton>
                <WhatsappShareButton
                  url={shortLink}
                  title={SHARE_TEXT}
                  separator=": "
                >
                  <WhatsappIcon size={36} round />
                </WhatsappShareButton>
                <EmailShareButton
                  url={shortLink}
                  subject="SenseBox Blockly Sketch"
                  body={SHARE_TEXT}
                  separator=": "
                >
                  <EmailIcon size={36} round />
                </EmailShareButton>
              </Box>
            )}

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                color: "text.secondary",
              }}
            >
              <ScheduleIcon fontSize="small" />
              <Typography variant="body2">
                {alreadyShared
                  ? `${Blockly.Msg.share_valid_remaining_1} ${remainingValidity(
                      project.shared,
                    )} ${Blockly.Msg.share_valid_remaining_2}`
                  : `${Blockly.Msg.share_valid_new_1} ${
                      import.meta.env.VITE_SHARE_LINK_EXPIRES
                    } ${Blockly.Msg.share_valid_new_2}`}
              </Typography>
            </Box>
          </Box>
        )}
      </Dialog>
    </div>
  );
}

ShareProject.propTypes = {
  style: PropTypes.object,
  multiple: PropTypes.bool,
  project: PropTypes.object,
  projectType: PropTypes.string,
};
