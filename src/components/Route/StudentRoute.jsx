import React from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

// Only for students who joined a classroom (see classroomActions.joinClassroom)
export default function StudentRoute({ children }) {
  const session = useSelector((state) => state.classroom.session);

  if (!session) {
    return <Navigate to="/classroom/join" replace />;
  }

  return children;
}

StudentRoute.propTypes = {
  children: PropTypes.node.isRequired,
};
