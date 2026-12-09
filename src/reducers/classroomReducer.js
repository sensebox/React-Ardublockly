import {
  CLASSROOM_PROGRESS,
  GET_CLASSROOMS,
  GET_CLASSROOM,
  CLASSROOM_JOIN,
  CLASSROOM_LEAVE,
  GET_STUDENT_CLASSROOM,
} from "../actions/types";
import { loadClassroomSession } from "../actions/classroomActions";

const initialState = {
  // student session: { token, classroom: { _id, name }, student: { _id, nickname } }
  session: loadClassroomSession(),
  // projects of the logged in student
  studentProjects: [],
  // classrooms of the logged in user
  classrooms: [],
  // classroom shown in the dashboard
  classroom: null,
  progress: false,
};

export default function classroomReducer(state = initialState, action) {
  switch (action.type) {
    case CLASSROOM_PROGRESS:
      return { ...state, progress: action.payload };
    case GET_CLASSROOMS:
      return { ...state, classrooms: action.payload };
    case GET_CLASSROOM:
      return { ...state, classroom: action.payload };
    case CLASSROOM_JOIN:
      return { ...state, session: action.payload, studentProjects: [] };
    case CLASSROOM_LEAVE:
      return { ...state, session: null, studentProjects: [] };
    case GET_STUDENT_CLASSROOM:
      return {
        ...state,
        studentProjects: action.payload.projects,
        // names may have changed since joining
        session: state.session && {
          ...state.session,
          classroom: action.payload.classroom,
          student: action.payload.student,
        },
      };
    default:
      return state;
  }
}
