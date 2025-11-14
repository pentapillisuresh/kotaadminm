import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  // Check if admin is logged in
  const isAuthenticated = localStorage.getItem("adminLoggedIn") === "true";

  return isAuthenticated ? children : <Navigate to="/admin-login" replace />;
};

export default PrivateRoute;