import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import PageHeader from "@/components/ui/PageHeader";
import accordionSx from "@/components/ui/accordionSx";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

import * as Blockly from "blockly";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";

import { FaqQuestions } from "../../data/faq";

export default function Faq({ button }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [panel, setPanel] = useState("");

  const handleChange = (panelId) => {
    setPanel((prev) => (prev === panelId ? "" : panelId));
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <Box sx={{ maxWidth: 960, mx: "auto", pb: 4 }}>
      <PageHeader
        breadcrumbs={[{ link: location.pathname, title: "FAQ" }]}
        icon={<HelpOutlineIcon />}
        title="FAQ"
        subtitle={Blockly.Msg.faq_subtitle}
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {FaqQuestions().map((item, i) => (
          <Accordion
            key={i}
            disableGutters
            elevation={0}
            expanded={panel === `panel${i}`}
            onChange={() => handleChange(`panel${i}`)}
            sx={{
              ...accordionSx,
              borderColor: panel === `panel${i}` ? "primary.main" : "divider",
              transition: "border-color 0.2s ease-in-out",
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{ px: 3, py: 0.5 }}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                {item.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 3, pt: 0, color: "text.secondary" }}>
              <Typography component="div">
                <ReactMarkdown rehypePlugins={[rehypeRaw]}>
                  {item.answer}
                </ReactMarkdown>
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

      <Button
        sx={{ mt: 3, textTransform: "none" }}
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        onClick={() => (button ? navigate(button.link) : navigate("/"))}
      >
        {button ? button.title : Blockly.Msg.button_back}
      </Button>
    </Box>
  );
}
