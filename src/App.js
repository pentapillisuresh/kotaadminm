import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import CitizenManagement from "./pages/CitizenManagement";
import AdminLogin from "./pages/AdminLogin";
import PrivateRoute from "./pages/PrivateRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Route */}
        <Route path="/admin-login" element={<AdminLogin />} />
        
        {/* Redirect root to dashboard if logged in, else to login */}
        <Route 
          path="/" 
          element={
            <Navigate 
              to={
                localStorage.getItem("adminLoggedIn") === "true" 
                  ? "/dashboard" 
                  : "/admin-login"
              } 
              replace 
            />
          } 
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />

        <Route
          path="/citizens"
          element={
            <PrivateRoute>
              <Layout>
                <CitizenManagement />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Catch all route - redirect to dashboard if logged in, else to login */}
        <Route 
          path="*" 
          element={
            <Navigate 
              to={
                localStorage.getItem("adminLoggedIn") === "true" 
                  ? "/dashboard" 
                  : "/admin-login"
              } 
              replace 
            />
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;