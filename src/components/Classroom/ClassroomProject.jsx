import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import * as Blockly from "blockly/core";

import { workspaceName } from "@/actions/workspaceActions";
import {
  getClassroomProject,
  getStudentProject,
} from "@/actions/classroomActions";

import Home from "@/components/Pages/Home";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

/**
 * Workspace with a classroom project.
 * - student: own project, editable, saved to the classroom
 * - teacher: project of a student, read-only (can be saved as own copy)
 */
export default function ClassroomProject({ teacher = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { classroomId, projectId } = useParams();

  const [project, setProject] = useState(null);

  useEffect(() => {
    setProject(null);
    const request = teacher
      ? getClassroomProject(classroomId, projectId)
      : getStudentProject(projectId);
    dispatch(request)
      .then((loaded) => {
        setProject(loaded);
        dispatch(workspaceName(loaded.title));
      })
      .catch(() =>
        navigate(teacher ? `/classroom/${classroomId}` : "/classroom/my"),
      );
    return () => dispatch(workspaceName(null));
  }, [teacher, classroomId, projectId]);

  if (!project) {
    return (
      <Backdrop open invisible>
        <CircularProgress color="primary" />
      </Backdrop>
    );
  }

  const breadcrumbs = teacher
    ? [
        { link: "/classroom", title: Blockly.Msg.navbar_classrooms },
        {
          link: `/classroom/${classroomId}`,
          title: Blockly.Msg.classroom_students,
        },
        {
          link: `/classroom/${classroomId}/project/${projectId}`,
          title: `${project.nickname}: ${project.title}`,
        },
      ]
    : [
        { link: "/classroom/my", title: Blockly.Msg.navbar_classroom_my },
        { link: `/classroom/my/${projectId}`, title: project.title },
      ];

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        // same gap to the navbar as the bar on the plain editor
        paddingTop: 16,
      }}
    >
      <Home
        // remount the workspace when another project is opened
        key={project._id}
        project={project}
        projectType={teacher ? "classroomView" : "classroom"}
        readOnly={teacher}
        leading={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Breadcrumbs sx={{ mb: 0 }} content={breadcrumbs} />
            {teacher && (
              <Tooltip title={Blockly.Msg.classroom_project_readonly_hint}>
                <Chip
                  size="small"
                  icon={<VisibilityOutlinedIcon />}
                  label={Blockly.Msg.classroom_project_readonly}
                  data-testid="classroom-readonly"
                />
              </Tooltip>
            )}
          </Box>
        }
      />
    </div>
  );
}

ClassroomProject.propTypes = {
  teacher: PropTypes.bool,
};
