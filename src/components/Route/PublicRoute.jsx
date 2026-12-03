// src/components/Route/PublicRoute.jsx
import PropTypes from "prop-types";

// Public pages don't depend on the auth state, so they render immediately.
// Loading the user (e.g. via a stored token) happens in the background.
function PublicRoute({ children }) {
  return children;
}

PublicRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

export default PublicRoute;
