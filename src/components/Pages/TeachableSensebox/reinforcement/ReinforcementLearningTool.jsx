import React, { useEffect, useRef, useState } from "react";
import { Box, Button, Typography, useTheme } from "@mui/material";
import { darken } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { getReinforcementTranslations } from "./translations";
import BeliefsBubble from "./BeliefsBubble";
import {
  MOVES,
  MOVE_EMOJIS,
  createInitialBeliefs,
  chooseResponse,
  updateBeliefs,
} from "./rpsAgent";

const IMAGE_BASE = "/media/teachable/rps";
const THINKING_DELAY = 800;
const RATING_DELAY = 500;
const FEEDBACK_DURATION = 1000;

// Phases of one round:
// choose -> thinking -> rate -> feedback -> choose ...
const agentImage = (phase, agentMove, good) => {
  if (phase === "rate") return `${IMAGE_BASE}/rps-${agentMove}-neutral.png`;
  if (phase === "feedback")
    return `${IMAGE_BASE}/rps-${agentMove}-${good ? "happy" : "sad"}.png`;
  return `${IMAGE_BASE}/rps-ready.png`;
};

// Renders "<good>…</good>" and "<bad>…</bad>" in a text in the page-wide
// green and red, so the hint matches the colours of the rating buttons
const renderRatingHint = (text, theme) =>
  text.split(/(<good>.*?<\/good>|<bad>.*?<\/bad>)/).map((part, i) => {
    const match = part.match(/^<(good|bad)>(.*)<\/\1>$/);
    if (!match) return part;
    return (
      <Box
        key={i}
        component="span"
        sx={{
          fontWeight: "bold",
          color:
            match[1] === "good"
              ? theme.palette.primary.main
              : theme.palette.primary.error,
        }}
      >
        {match[2]}
      </Box>
    );
  });

const ReinforcementLearningTool = () => {
  const language = useSelector((s) => s.general.language);
  const t = getReinforcementTranslations(language);
  const theme = useTheme();

  const [beliefs, setBeliefs] = useState(createInitialBeliefs);
  const [phase, setPhase] = useState("choose");
  const [userMove, setUserMove] = useState(null);
  const [agentMove, setAgentMove] = useState(null);
  const [lastRatingGood, setLastRatingGood] = useState(null);
  // The rate buttons appear shortly after the agent revealed its move
  const [ratingEnabled, setRatingEnabled] = useState(false);
  // Explain the rating until the user rated for the first time
  const [hasRated, setHasRated] = useState(false);
  const timerRef = useRef(null);

  // Preload all agent images so switching between them doesn't flicker
  useEffect(() => {
    const sources = [agentImage("choose")];
    MOVES.forEach((move) => {
      sources.push(agentImage("rate", move));
      sources.push(agentImage("feedback", move, true));
      sources.push(agentImage("feedback", move, false));
    });
    sources.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleChoose = (move) => {
    if (phase !== "choose") return;
    const response = chooseResponse(beliefs, move);
    setUserMove(move);
    setPhase("thinking");
    timerRef.current = setTimeout(() => {
      setAgentMove(response);
      setPhase("rate");
      timerRef.current = setTimeout(() => setRatingEnabled(true), RATING_DELAY);
    }, THINKING_DELAY);
  };

  const handleRate = (good) => {
    if (phase !== "rate" || !ratingEnabled) return;
    setRatingEnabled(false);
    setHasRated(true);
    setBeliefs((prev) => updateBeliefs(prev, userMove, agentMove, good));
    setLastRatingGood(good);
    setPhase("feedback");
    timerRef.current = setTimeout(() => {
      setUserMove(null);
      setAgentMove(null);
      setLastRatingGood(null);
      setPhase("choose");
    }, FEEDBACK_DURATION);
  };

  const handleReset = () => {
    clearTimeout(timerRef.current);
    setBeliefs(createInitialBeliefs());
    setUserMove(null);
    setAgentMove(null);
    setLastRatingGood(null);
    setRatingEnabled(false);
    setHasRated(false);
    setPhase("choose");
  };

  const agentMoveName = agentMove ? t.moves[agentMove] : "";
  let agentAlt = t.agentAlt.ready;
  if (phase === "rate") agentAlt = t.agentAlt.response(agentMoveName);
  if (phase === "feedback")
    agentAlt = lastRatingGood
      ? t.agentAlt.happy(agentMoveName)
      : t.agentAlt.sad(agentMoveName);

  return (
    <Box sx={{ pb: 6 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          {t.title}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t.description}
        </Typography>
      </Box>

      {/* Stage: rating buttons | agent | beliefs. Below: the user's side */}
      <Box sx={{ maxWidth: 1080, mx: "auto" }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "180px minmax(0, 1fr) 300px",
            },
            alignItems: "center",
            justifyItems: { xs: "center", md: "stretch" },
            rowGap: { xs: 3, md: 0 },
            columnGap: { md: 5 },
          }}
        >
          {/* Left of the agent: rate its response */}
          <Box
            sx={{
              order: { xs: 3, md: 1 },
              // Keep the column on wide screens so the agent doesn't move
              display: { xs: ratingEnabled ? "flex" : "none", md: "flex" },
              visibility: ratingEnabled ? "visible" : "hidden",
              flexDirection: "column",
              alignItems: { xs: "center", md: "stretch" },
              mb: { xs: 3, md: 0 },
              gap: 2,
            }}
          >
            {!hasRated && (
              <Typography
                data-testid="rps-rating-hint"
                variant="body2"
                sx={{ maxWidth: 360, textAlign: { xs: "center", md: "left" } }}
              >
                {renderRatingHint(t.rating.hint, theme)}
              </Typography>
            )}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "row", md: "column" },
                gap: 2,
              }}
            >
              <Button
                data-testid="rps-rate-bad"
                variant="contained"
                size="large"
                onClick={() => handleRate(false)}
                startIcon={<span aria-hidden>👎</span>}
                sx={{
                  bgcolor: theme.palette.primary.error,
                  color: theme.palette.primary.contrastText,
                  "&:hover": {
                    bgcolor: darken(theme.palette.primary.error, 0.15),
                  },
                }}
              >
                {t.rating.bad}
              </Button>
              <Button
                data-testid="rps-rate-good"
                variant="contained"
                color="primary"
                size="large"
                onClick={() => handleRate(true)}
                startIcon={<span aria-hidden>👍</span>}
              >
                {t.rating.good}
              </Button>
            </Box>
          </Box>

          <Box
            component="img"
            data-testid="rps-agent-image"
            data-phase={phase}
            data-agent-move={agentMove || ""}
            src={agentImage(phase, agentMove, lastRatingGood)}
            alt={agentAlt}
            sx={{
              order: 2,
              display: "block",
              width: "100%",
              maxWidth: { xs: 360, md: "none" },
              aspectRatio: "1358 / 1402",
            }}
          />

          {/* Right of the agent: what it currently believes */}
          <BeliefsBubble
            beliefs={beliefs}
            activeUserMove={userMove}
            activeAgentMove={agentMove}
            onReset={handleReset}
            t={t}
            sx={{
              order: { xs: 1, md: 3 },
              alignSelf: "start",
              width: { xs: "100%", md: "auto" },
              maxWidth: { xs: 340, md: "none" },
              mt: { md: 2 },
              mb: { xs: 4, md: 0 },
              zIndex: 1,
            }}
          />
        </Box>

        {/* The user's side: choose a move, then the move replaces the buttons */}
        <Typography
          variant="overline"
          color="text.secondary"
          component="p"
          sx={{ textAlign: "center", lineHeight: 1.5, mb: 1 }}
        >
          {t.yourMove}
        </Typography>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 2,
            minHeight: 96,
          }}
        >
          {userMove ? (
            <Box
              data-testid="rps-user-move"
              role="img"
              aria-label={t.moves[userMove]}
              sx={{ fontSize: "4.5rem", lineHeight: 1 }}
            >
              {MOVE_EMOJIS[userMove]}
            </Box>
          ) : (
            MOVES.map((move) => (
              <Button
                key={move}
                data-testid={`rps-move-${move}`}
                variant="outlined"
                disabled={phase !== "choose"}
                onClick={() => handleChoose(move)}
                sx={{
                  flexDirection: "column",
                  minWidth: 96,
                  py: 1,
                  textTransform: "none",
                }}
              >
                <Box
                  component="span"
                  aria-hidden
                  sx={{ fontSize: "2.5rem", lineHeight: 1.2 }}
                >
                  {MOVE_EMOJIS[move]}
                </Box>
                {t.moves[move]}
              </Button>
            ))
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default ReinforcementLearningTool;
