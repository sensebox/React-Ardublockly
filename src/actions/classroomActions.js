import {
  CLASSROOM_PROGRESS,
  GET_CLASSROOMS,
  GET_CLASSROOM,
  CLASSROOM_JOIN,
  CLASSROOM_LEAVE,
  GET_STUDENT_CLASSROOM,
} from "./types";

import axios from "axios";
import { returnErrors } from "./messageActions";

const API = import.meta.env.VITE_BLOCKLY_API;
export const CLASSROOM_SESSION_KEY = "classroomSession";

// Reads the student session ({ token, classroom, student }) saved on join.
export const loadClassroomSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(CLASSROOM_SESSION_KEY));
    return session && session.token ? session : null;
  } catch {
    return null;
  }
};

const saveClassroomSession = (session) => {
  if (session) {
    localStorage.setItem(CLASSROOM_SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(CLASSROOM_SESSION_KEY);
  }
};

/*
 * Requests of students go through their own axios instance: the global
 * interceptors (authActions.setupInterceptors) would replace the student token
 * with the token of a logged in user and redirect to the login on a 401.
 */
export const studentApi = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
});

export const setupClassroomInterceptors = (store) => {
  studentApi.interceptors.request.use((config) => {
    const session = store.getState().classroom.session;
    if (session) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
    return config;
  });

  // nickname removed or classroom deleted (401): end the student session.
  // Closing a classroom only blocks new joins, students who joined keep access.
  studentApi.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const isJoin = error.config?.url === "/classroom/join";
      if (!isJoin && status === 401 && store.getState().classroom.session) {
        store.dispatch(leaveClassroom());
        store.dispatch(
          returnErrors(
            error.response.data?.message,
            status,
            "CLASSROOM_SESSION_ENDED",
          ),
        );
      }
      return Promise.reject(error);
    },
  );
};

// ---------------------------------------------------------------------------
// Classroom creator (logged in user, global axios with user token)
// ---------------------------------------------------------------------------

export const getClassrooms = () => (dispatch) => {
  dispatch({ type: CLASSROOM_PROGRESS, payload: true });
  return axios
    .get(`${API}/classroom`)
    .then((res) => {
      dispatch({ type: GET_CLASSROOMS, payload: res.data.classrooms });
      return res.data.classrooms;
    })
    .finally(() => dispatch({ type: CLASSROOM_PROGRESS, payload: false }));
};

// `silent`: refresh without showing the loading state
export const getClassroom =
  (id, silent = false) =>
  (dispatch) => {
    if (!silent) dispatch({ type: CLASSROOM_PROGRESS, payload: true });
    return axios
      .get(`${API}/classroom/${id}`)
      .then((res) => {
        dispatch({ type: GET_CLASSROOM, payload: res.data.classroom });
        return res.data.classroom;
      })
      .finally(() => {
        if (!silent) dispatch({ type: CLASSROOM_PROGRESS, payload: false });
      });
  };

export const resetClassroom = () => (dispatch) =>
  dispatch({ type: GET_CLASSROOM, payload: null });

export const createClassroom = (name, nicknames) => () =>
  axios
    .post(`${API}/classroom`, { name, nicknames })
    .then((res) => res.data.classroom);

// Changes of the classroom itself (name, closed, code, nicknames) return the
// classroom without projects, so the dashboard is reloaded afterwards.
const changeClassroom = (id, request) => (dispatch) =>
  request.then(() => dispatch(getClassroom(id, true)));

export const updateClassroom = (id, data) =>
  changeClassroom(id, axios.put(`${API}/classroom/${id}`, data));

export const regenerateClassroomCode = (id) =>
  changeClassroom(id, axios.post(`${API}/classroom/${id}/code`));

export const addStudents = (id, nicknames) =>
  changeClassroom(
    id,
    axios.post(`${API}/classroom/${id}/students`, { nicknames }),
  );

export const removeStudent = (id, studentId) =>
  changeClassroom(
    id,
    axios.delete(`${API}/classroom/${id}/students/${studentId}`),
  );

export const deleteClassroom = (id) => () =>
  axios.delete(`${API}/classroom/${id}`);

export const getClassroomProject = (classroomId, projectId) => () =>
  axios
    .get(`${API}/classroom/${classroomId}/projects/${projectId}`)
    .then((res) => res.data.project);

// ---------------------------------------------------------------------------
// Students (no account, student token from joining)
// ---------------------------------------------------------------------------

export const joinClassroom = (code, nickname) => (dispatch) =>
  studentApi.post("/classroom/join", { code, nickname }).then((res) => {
    const session = {
      token: res.data.token,
      classroom: res.data.classroom,
      student: res.data.student,
    };
    saveClassroomSession(session);
    dispatch({ type: CLASSROOM_JOIN, payload: session });
    return session;
  });

export const leaveClassroom = () => (dispatch) => {
  saveClassroomSession(null);
  dispatch({ type: CLASSROOM_LEAVE });
};

// Save of the open classroom project (registered by SaveClassroomProject while
// it is mounted). Resolves once pending changes are saved.
let pendingClassroomSave = null;

export const registerClassroomSave = (save) => {
  pendingClassroomSave = save;
  return () => {
    if (pendingClassroomSave === save) pendingClassroomSave = null;
  };
};

// Leaving on purpose: pending changes are saved first, while the session (and
// with it the token) still exists. The 401 interceptor uses leaveClassroom()
// directly, the token is invalid there anyway.
export const leaveClassroomAndSave = () => async (dispatch) => {
  if (pendingClassroomSave) {
    try {
      await pendingClassroomSave();
    } catch {
      // save() shows the error itself, leave anyway
    }
  }
  dispatch(leaveClassroom());
};

export const getStudentClassroom = () => (dispatch) => {
  dispatch({ type: CLASSROOM_PROGRESS, payload: true });
  return studentApi
    .get("/classroom/me")
    .then((res) => {
      dispatch({ type: GET_STUDENT_CLASSROOM, payload: res.data });
      return res.data;
    })
    .finally(() => dispatch({ type: CLASSROOM_PROGRESS, payload: false }));
};

export const getStudentProject = (projectId) => () =>
  studentApi
    .get(`/classroom/me/projects/${projectId}`)
    .then((res) => res.data.project);

export const createStudentProject = (title, xml) => () =>
  studentApi
    .post("/classroom/me/projects", { title, xml })
    .then((res) => res.data.project);

// `data`: { title?, xml? }
export const updateStudentProject = (projectId, data) => () =>
  studentApi
    .put(`/classroom/me/projects/${projectId}`, data)
    .then((res) => res.data.project);

export const deleteStudentProject = (projectId) => () =>
  studentApi.delete(`/classroom/me/projects/${projectId}`);
