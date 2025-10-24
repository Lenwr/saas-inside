import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import AdminSignup from "./pages/AdminSignup";
import Landing from "./pages/Landing";
import EmployeesManagement from "./pages/EmployeesManagement";
import Signup from "./pages/SignUp";
import TasksPage from "./pages/TaskPages";
import DashboardLayout from "./layouts/DashboardLayout";
import { useEffect } from "react";
import { messaging } from "./firebase/config";
import { getToken, onMessage } from "firebase/messaging";
import { Toaster } from "react-hot-toast";
import NewsFeed from "./pages/NewFeeds";
import Messaging from "./pages/Messaging";
import UserProfile from "./pages/UserProfil";
import UsersList from "./pages/UsersList";
import NotificationHandler from "./components/NotificationHandler"; // 👈 importer
import Stock from "./pages/StockList";
import SalesPanel from "./pages/SalesPanel";
import Planning from "./pages/Planning";


function App() {
  useEffect(() => {
    const setupNotifications = async () => {
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          console.warn("Permission notifications refusée");
          return;
        }
        console.log("Permission notifications accordée");

        const registration = await navigator.serviceWorker.register(
          "/firebase-messaging-sw.js"
        );
        console.log("SW enregistré avec succès :");

        // Attendre activation complète du SW avant d'appeler getToken
        if (registration.installing) {
          await new Promise((resolve) => {
            registration.installing.addEventListener("statechange", (e) => {
              if (e.target.state === "activated") resolve();
            });
          });
        } else if (registration.waiting) {
          // Si en attente, force skip waiting pour activation immédiate
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
          await new Promise((resolve) => {
            registration.waiting.addEventListener("statechange", (e) => {
              if (e.target.state === "activated") resolve();
            });
          });
        } // else registration.active est déjà là

        const token = await getToken(messaging, {
          vapidKey:
            "BMOzDHCm9FCMgXl3Zbm2_MW3D8R6KTwJUx17H1gshqlQwFeg6CwWmlo0BYxpWTf_RhxayCSaO0zSrXgFWxh2Evk",
          serviceWorkerRegistration: registration,
        });

        if (token) {
          console.log("Notification token:");
          // Envoie token au backend ici si besoin
        } else {
          console.warn("Pas de token FCM reçu.");
        }
      } catch (error) {
        console.error("Erreur lors de la récupération du token :", error);
      }
    };

    setupNotifications();

    onMessage(messaging, (payload) => {
      console.log("Notification reçue (foreground):", payload);
      alert(`${payload.notification?.title}\n${payload.notification?.body}`);
    });
  }, []);

  return (
    <>
      <Toaster />
      <Router>
        <AuthProvider>
        <NotificationHandler /> {/* 👈 Ajouté ici */}
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/adminsignup" element={<AdminSignup />} />
            <Route path="/" element={<Landing />} />
            <Route path="/signup" element={<Signup />} />

            {/* Layout persistant pour toutes les routes privées */}
            <Route
              element={
                <PrivateRoute>
                  <DashboardLayout />
                </PrivateRoute>
              }
            >
              <Route
                path="/dashboard"
                element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                }
              />
                <Route
                path="/stock"
                element={
                  <PrivateRoute>
                    <Stock />
                  </PrivateRoute>
                }
              />
                <Route
                path="/sales"
                element={
                  <PrivateRoute>
                    <SalesPanel />
                  </PrivateRoute>
                }
              />
              <Route
                path="/planning"
                element={
                  <PrivateRoute>
                    <Planning />
                  </PrivateRoute>
                }
              />
                <Route
                path="/feed"
                element={
                  <PrivateRoute>
                    <NewsFeed />
                  </PrivateRoute>
                }
              />
              <Route
                path="/actualites"
                element={
                  <PrivateRoute>
                    <NewsFeed />
                  </PrivateRoute>
                }
              />  <Route
                path="/users"
                element={
                  <PrivateRoute>
                    <UsersList />
                  </PrivateRoute>
                }
              />
              <Route
                path="/messages"
                element={
                  <PrivateRoute>
                    <Messaging />
                  </PrivateRoute>
                }
              />
              <Route
                path="/messages/:conversationId"
                element={
                  <PrivateRoute>
                    <Messaging />
                  </PrivateRoute>
                }
              />

              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <UserProfile />
                  </PrivateRoute>
                }
              />
              <Route
                path="/tasks"
                element={
                  <PrivateRoute>
                    <TasksPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/employees"
                element={
                  <PrivateRoute>
                    <EmployeesManagement />
                  </PrivateRoute>
                }
              />
            </Route>
            {/* Autres routes protégées ici */}
          </Routes>
        </AuthProvider>
      </Router>
    </>
  );
}

export default App;
