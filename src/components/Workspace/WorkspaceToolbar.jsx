import React, { memo } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";

import WorkspaceName from "./ToolbarItems/WorkspaceName";
import Compile from "./ToolbarItems/Compile";
import SaveProject from "./ToolbarItems/SaveProject";
import SaveClassroomProject from "./ToolbarItems/SaveClassroomProject";
import DownloadProject from "./ToolbarItems/DownloadProject";
import OpenProject from "./ToolbarItems/OpenProject";
import Screenshot from "./ToolbarItems/Screenshot";
import ShareProject from "./ToolbarItems/ShareProject";
import ResetWorkspace from "./ToolbarItems/ResetWorkspace";
import DeleteProject from "./ToolbarItems/DeleteProject";
import CopyCode from "./ToolbarItems/CopyCode";
import UndoWorkspace from "./ToolbarItems/UndoWorkspace";
import AutoSave from "./ToolbarItems/AutoSave";
import SolutionCheck from "../Tutorial/Viewer/Cards/SolutionCheck";

const containerStyle = {
  width: "max-content",
  display: "flex",
  alignItems: "center",
};

const dividerStyle = {
  alignSelf: "stretch",
  width: "1px",
  margin: "4px 10px",
  backgroundColor: "rgba(0, 0, 0, 0.12)",
};

const mainActionsStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

const WorkspaceToolbar = ({
  assessment = false,
  multiple = false,
  project,
  projectType,
  hideName = false,
}) => {
  const user = useSelector((state) => state.auth.user);
  // students who joined a classroom save there instead of to an account
  const classroomSession = useSelector((state) => state.classroom.session);
  const isStudent = !user && Boolean(classroomSession);
  // project of a student, opened read-only by the classroom creator
  const isReadOnly = projectType === "classroomView";

  return (
    <div style={containerStyle}>
      {/* main actions first, set apart: compile (or solution check), save, undo */}
      {(assessment || !multiple) && (
        <>
          <div style={mainActionsStyle} data-testid="toolbar-main-actions">
            {assessment ? <SolutionCheck /> : <Compile iconButton />}
            {user && !multiple && (
              <SaveProject projectType={projectType} project={project} />
            )}
            {isStudent && !multiple && !isReadOnly && (
              <SaveClassroomProject
                projectType={projectType}
                project={project}
              />
            )}
            {!multiple && <UndoWorkspace />}
          </div>
          <div style={dividerStyle} />
        </>
      )}
      {!assessment && !multiple && <AutoSave />}
      {!assessment && !hideName && (
        <WorkspaceName
          style={{ marginRight: "5px" }}
          multiple={multiple}
          project={project}
          projectType={projectType}
        />
      )}

      {!multiple && <CopyCode iconButton />}
      {!multiple && <DownloadProject style={{ marginRight: "5px" }} />}
      {!assessment && !multiple && (
        <>
          {!isReadOnly && (
            <OpenProject
              style={{ marginRight: "5px" }}
              assessment={assessment}
            />
          )}
          <Screenshot style={{ marginRight: "5px" }} />
        </>
      )}

      {projectType !== "gallery" && !assessment && (
        <ShareProject
          style={{ marginRight: "5px" }}
          multiple={multiple}
          project={project}
          projectType={projectType}
        />
      )}

      {!multiple && !isReadOnly && (
        <ResetWorkspace
          style={
            projectType === "project" || projectType === "gallery"
              ? { marginRight: "5px" }
              : undefined
          }
        />
      )}

      {!assessment &&
        (projectType === "project" || projectType === "gallery") &&
        user?.email === project.creator && (
          <DeleteProject project={project} projectType={projectType} />
        )}
    </div>
  );
};

WorkspaceToolbar.propTypes = {
  assessment: PropTypes.bool,
  multiple: PropTypes.bool,
  project: PropTypes.object,
  projectType: PropTypes.string,
  // the name is edited in the workspace tab instead
  hideName: PropTypes.bool,
};

export default memo(WorkspaceToolbar);
