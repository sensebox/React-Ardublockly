import React from "react";
import * as Blockly from "blockly/core";

export const home = () => {
  return [
    {
      selector: ".wrapper",
      content: `${Blockly.Msg.hometour_wrapper}`,
    },
    {
      selector: ".blocklyWindow",
      content: `${Blockly.Msg.hometour_blocklyWindow}`,
    },
    {
      selector: ".blocklyToolboxDiv",
      content: `${Blockly.Msg.hometour_blocklyToolboxDiv}`,
    },
    {
      selector: ".workspaceFunc",
      content: `${Blockly.Msg.hometour_workspaceFunc}`,
    },
    {
      selector: ".compileBlocks",
      content: `${Blockly.Msg.hometour_compileBlocks}`,
    },
    {
      selector: ".shareBlocks",
      content: `${Blockly.Msg.hometour_shareBlocks}`,
    },
    {
      selector: ".showCode",
      content: `${Blockly.Msg.hometour_showCode}`,
    },
    {
      selector: ".MenuButton",
      content: `${Blockly.Msg.hometour_menuButton}`,
    },
  ];
};

export const assessment = () => {
  return [
    // to be continued...

    {
      selector: ".assessmentDiv",
      content: `${Blockly.Msg.assessmenttour_assessmentDiv}`,
    },
    {
      selector: ".injectionDiv",
      content: `${Blockly.Msg.assessmenttour_injectionDiv}`,
    },
    {
      selector: ".solutionCheck",
      content: `${Blockly.Msg.assessmenttour_solutionCheck}`,
    },
  ];
};

// tour for the creator of a classroom (ClassroomDashboard)
export const classroom = () => {
  const step = (target, text) => ({
    selector: `[data-tour="${target}"]`,
    content: text,
  });
  return [
    step("classroom-dashboard", Blockly.Msg.classroomtour_welcome),
    step("classroom-code", Blockly.Msg.classroomtour_code),
    step("classroom-code-actions", Blockly.Msg.classroomtour_code_actions),
    step("classroom-open", Blockly.Msg.classroomtour_open),
    step("classroom-add-students", Blockly.Msg.classroomtour_add_students),
    step("classroom-students", Blockly.Msg.classroomtour_students),
    step("classroom-refresh", Blockly.Msg.classroomtour_refresh),
    step("classroom-delete", Blockly.Msg.classroomtour_delete),
  ];
};

// tour on the classroom list: why a classroom, and how to create one
export const classroomList = () => {
  const step = (target, content) => ({
    selector: `[data-tour="${target}"]`,
    content,
  });
  const reasons = [
    Blockly.Msg.classroomlisttour_why_account,
    Blockly.Msg.classroomlisttour_why_autosave,
    Blockly.Msg.classroomlisttour_why_overview,
    Blockly.Msg.classroomlisttour_why_view,
  ];
  // .js file without JSX, so the list is built with createElement
  const why = React.createElement(
    "div",
    null,
    React.createElement(
      "strong",
      null,
      Blockly.Msg.classroomlisttour_why_title,
    ),
    React.createElement(
      "ul",
      { style: { paddingLeft: "1.2em", margin: "0.5em 0 0" } },
      reasons.map((text) =>
        React.createElement(
          "li",
          { key: text, style: { marginBottom: "0.4em" } },
          text,
        ),
      ),
    ),
  );
  return [
    step("classroom-list", why),
    step("classroom-new", Blockly.Msg.classroomlisttour_new),
    step("classroom-list-content", Blockly.Msg.classroomlisttour_list),
  ];
};
