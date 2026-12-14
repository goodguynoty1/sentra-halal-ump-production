import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { Home } from "../pages/Home";
import { Profile } from "../pages/Profile";
import { Trainings } from "../pages/Trainings";
import { NewsList } from "../pages/NewsList";
import { NewsDetail } from "../pages/NewsDetail";
import { RegisterTraining } from "../pages/RegisterTraining";
import { Contact } from "../pages/Contact";
import { Login } from "../pages/auth/Login";
import { AdminDashboard } from "../pages/admin/AdminDashboard";

export const AppRoutes: React.FC = () => (
  <Routes>
    {/* Publik */}
    <Route path="/" element={<Home />} />
    <Route path="/profil" element={<Profile />} />
    <Route path="/pelatihan" element={<Trainings />} />
    <Route path="/berita" element={<NewsList />} />
    <Route path="/berita/:slug" element={<NewsDetail />} />
    <Route
      path="/daftar/:trainingSlug/:batchId"
      element={<RegisterTraining />}
    />
    <Route path="/contact" element={<Contact />} />

    {/* Admin */}
    <Route path="/admin/login" element={<Login />} />
    <Route
      path="/admin/dashboard"
      element={
        <ProtectedRoute>
          <AdminDashboard />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
