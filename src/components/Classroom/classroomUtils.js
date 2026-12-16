import * as Blockly from "blockly/core";

const UNITS = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

// "vor 3 Minuten" / "3 minutes ago" in the app language
export const formatRelativeTime = (date, language) => {
  if (!date) return Blockly.Msg.classroom_no_activity;
  const locale = language === "en_US" ? "en" : "de";
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const seconds = (new Date(date).getTime() - Date.now()) / 1000;
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) {
      return formatter.format(Math.round(seconds / size), unit);
    }
  }
  return formatter.format(0, "minute");
};

export const formatDateTime = (date, language) =>
  date
    ? new Date(date).toLocaleString(language === "en_US" ? "en-GB" : "de-DE")
    : "";

// one nickname per line
export const parseNicknames = (text) =>
  text
    .split("\n")
    .map((n) => n.trim())
    .filter(Boolean);

// error text for a failed request of the classroom API
export const classroomErrorMessage = (err) => {
  const data = err?.response?.data;
  if (err?.response?.status === 409 && data?.duplicates) {
    return `${Blockly.Msg.classroom_error_duplicates} ${data.duplicates.join(", ")}`;
  }
  return Blockly.Msg.classroom_error_generic;
};
