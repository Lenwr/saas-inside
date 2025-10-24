import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, NavLink, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebase/config";
import { doc, getDoc } from "firebase/firestore";
import Footer from "../components/Footer";

function DashboardLayout() {
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyLogo, setCompanyLogo] = useState("");
  const [currentUserRole, setCurrentUserRole] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        setUserEmail(user.email);
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) throw new Error("Utilisateur non trouvé");
        const userData = userSnap.data();

        setUserName(`${userData.prenom}`);
        setCurrentUserRole(userData.role || "employe");

        const tenantRef = doc(db, "tenants", userData.tenantId);
        const tenantSnap = await getDoc(tenantRef);

        if (!tenantSnap.exists()) throw new Error("Entreprise non trouvée");

        const tenantData = tenantSnap.data();
        setCompanyName(tenantData.name);
        setCompanyLogo(
          tenantData.logo || "https://via.placeholder.com/100x100?text=Logo"
        );
      } catch (error) {
        console.error(error);
        setCompanyName("Erreur");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Stock ", href: "/stock" },
    { name: "Taches à faire", href: "/tasks" },
    { name: "Profil ", href: "/profile" },
    { name: "Feed ", href: "/feed" },
  ];

  if (currentUserRole === "admin") {
    menuItems.push({ name: "Collaborateurs", href: "/employees" });
  }

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/stock": "Stock",
    "/tasks": "Tâches à faire",
    "/profile": "Profil",
    "/feed": "Feed",
    "/employees": "Collaborateurs",
  };

  const path = "/" + location.pathname.split("/")[1];
  const currentTitle = pageTitles[path] || "Tableau de bord";

  return (
    <div className="">
      <div className="min-h-screen flex flex-col md:flex-row bg-gray-100 font-sans">
        {/* Sidebar Desktop */}
        <aside className="hidden md:flex w-64 bg-white flex-col transition-all duration-300">
          <div className="flex flex-col items-center justify-center py-4 border-b border-gray-200">
            <img
              src={companyLogo}
              alt="Logo entreprise"
              className="h-12 w-12 object-cover rounded-full mb-2 shadow-sm transition-transform duration-300 hover:scale-105"
            />
            <span className="text-md font-semibold text-indigo-700">
              {companyName}
            </span>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-md font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-gray-700 hover:bg-indigo-100 hover:text-indigo-700"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <header className="h-28 bg-white shadow-lg mb-0.5 flex items-center justify-around sm:justify-end px-6">
            <div className="flex md:hidden flex-col items-center py-6 border-b border-gray-200">
              <img
                src={companyLogo}
                alt="Logo entreprise"
                className="h-8 w-8 object-cover rounded-full mb-2 shadow-sm transition-transform duration-300 hover:scale-105"
              />
              <span className=" text-xs  sm:text-lg md:text-xs font-semibold text-indigo-700">
                {companyName}
              </span>
            </div>

            {/* Titre de la page au centre */}
            <div className="flex-1 flex justify-center">
              <h1 className="text-m sm:text-xl font-semibold text-gray-800">
                {loading ? "Chargement..." : currentTitle}
              </h1>
            </div>

            {/* Bouton déconnexion */}
            <button
              onClick={handleLogout}
              className="bg-indigo-600 hidden md:block text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition duration-200 shadow-sm"
            >
              Déconnexion
            </button>

            {/* Icône mobile */}
            <svg
              onClick={handleLogout}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="size-10 rounded shadow-sm text-white p-2 bg-indigo-600 md:hidden"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9"
              />
            </svg>
          </header>

          {/* Navigation mobile */}
          <nav className="flex md:hidden bg-white shadow overflow-x-auto whitespace-nowrap px-4 py-3 border-b border-gray-200">
            {menuItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `inline-block mr-4 px-4 py-2 rounded-full text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "bg-gray-200 text-gray-800 hover:bg-indigo-100 hover:text-indigo-700"
                  }`
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Contenu principal */}
          <main className="flex-1 max-h-screen overflow-y-scroll p-4 animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default DashboardLayout;
