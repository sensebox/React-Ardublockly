import React from "react";
import { Box, Button, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Replay as ReplayIcon } from "@mui/icons-material";
import { MOVES, MOVE_EMOJIS } from "./rpsAgent";

const BeliefsBubble = ({
  beliefs,
  activeUserMove,
  activeAgentMove,
  onReset,
  t,
  sx,
}) => {
  const theme = useTheme();
  return (
    <Box
      data-testid="rps-beliefs"
      sx={{
        position: "relative",
        bgcolor: "background.paper",
        border: 2,
        borderColor: "primary.main",
        borderRadius: 6,
        boxShadow: 3,
        px: 2,
        pt: 1.5,
        pb: 2,
        ...sx,
      }}
    >
      <Typography
        variant="overline"
        color="primary.dark"
        component="h2"
        sx={{
          display: "block",
          textAlign: "center",
          lineHeight: 1.5,
          mb: 1,
          fontWeight: "bold",
        }}
      >
        {t.beliefs.title}
      </Typography>

      <Box
        role="table"
        aria-label={t.beliefs.title}
        sx={{
          display: "grid",
          gridTemplateColumns: "auto repeat(3, 1fr)",
          gap: 0.5,
          alignItems: "center",
        }}
      >
        <Box role="row" sx={{ display: "contents" }}>
          {/* Corner: rows are the user's moves, columns the agent's responses */}
          <Box
            role="columnheader"
            sx={{
              typography: "caption",
              color: "text.secondary",
              lineHeight: 1.2,
              pr: 0.5,
            }}
          >
            <Box sx={{ textAlign: "right" }}>{t.beliefs.me} →</Box>
            <Box>{t.beliefs.you} ↓</Box>
          </Box>
          {MOVES.map((agentMove) => (
            <Box
              key={agentMove}
              role="columnheader"
              aria-label={t.moves[agentMove]}
              sx={{ textAlign: "center", fontSize: "1.25rem" }}
            >
              {MOVE_EMOJIS[agentMove]}
            </Box>
          ))}
        </Box>

        {MOVES.map((userMove) => {
          const active = userMove === activeUserMove;
          return (
            <Box key={userMove} role="row" sx={{ display: "contents" }}>
              <Box
                role="rowheader"
                aria-label={t.moves[userMove]}
                sx={{
                  textAlign: "center",
                  fontSize: "1.25rem",
                  borderRadius: 1,
                  bgcolor: active
                    ? alpha(theme.palette.primary.main, 0.15)
                    : "transparent",
                  transition: theme.transitions.create("background-color"),
                }}
              >
                {MOVE_EMOJIS[userMove]}
              </Box>
              {MOVES.map((agentMove) => {
                const p = beliefs[userMove][agentMove];
                const percent = Math.round(p * 100);
                return (
                  <Box
                    key={agentMove}
                    role="cell"
                    data-testid={`rps-belief-${userMove}-${agentMove}`}
                    aria-label={t.beliefs.cellLabel(
                      t.moves[userMove],
                      t.moves[agentMove],
                      percent,
                    )}
                    sx={{
                      textAlign: "center",
                      typography: "body2",
                      fontWeight: "bold",
                      py: 0.5,
                      borderRadius: 1,
                      // Stronger colour = higher probability
                      bgcolor: alpha(
                        theme.palette.primary.main,
                        0.08 + 0.8 * p,
                      ),
                      color: p > 0.5 ? "primary.contrastText" : "text.primary",
                      // Circle the response the agent chose in this round
                      outline: active && agentMove === activeAgentMove ? 2 : 0,
                      outlineColor: theme.palette.primary.dark,
                      transition: theme.transitions.create(
                        ["background-color", "color"],
                        { duration: 600 },
                      ),
                    }}
                  >
                    {percent} %
                  </Box>
                );
              })}
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 1.5 }}>
        <Button
          data-testid="rps-reset"
          size="small"
          startIcon={<ReplayIcon />}
          onClick={onReset}
        >
          {t.reset}
        </Button>
      </Box>
    </Box>
  );
};

export default BeliefsBubble;
