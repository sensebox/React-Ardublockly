/**
 * Rounded, outlined accordion style used for FAQ and CodeEditor panels.
 * Use with `<Accordion disableGutters elevation={0} sx={accordionSx}>`.
 */
const accordionSx = {
  borderRadius: 3,
  border: 1,
  borderColor: "divider",
  "&:before": { display: "none" },
  "&:first-of-type, &:last-of-type": { borderRadius: 3 },
};

export default accordionSx;
