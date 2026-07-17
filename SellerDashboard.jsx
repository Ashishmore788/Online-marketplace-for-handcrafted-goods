import React, { useState } from "react";
import {
  FaTachometerAlt,
  FaBox,
  FaShoppingCart,
  FaChartBar,
  FaUser,
  FaSignOutAlt,
  FaBars,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import SellDashboard from "../Components/seller/Dashboard";
import ProductManagement from "../Components/seller/Product";
import OrderManagement from "../Components/seller/Order";
import ReportSection from "../Components/seller/Report";
import ProfileSection from "../Components/seller/Profile";

const SellerDashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", icon: <FaTachometerAlt />, key: "dashboard" },
    { name: "Products", icon: <FaBox />, key: "products" },
    { name: "Orders", icon: <FaShoppingCart />, key: "orders" },
    { name: "Report", icon: <FaChartBar />, key: "report" },
    { name: "Profile", icon: <FaUser />, key: "profile" },
  ];

  return (
    <div className="funky-dashboard-shell">
      <nav className="navbar d-md-none px-3 shadow-sm funky-dash-topbar">
        <button
          className="btn funky-outline-btn"
          data-bs-toggle="offcanvas"
          data-bs-target="#mobileSidebar"
        >
          <FaBars />
        </button>
        <h4 className="m-0 fw-bold text-light">Seller Command</h4>
        <button className="btn funky-primary-btn" onClick={handleLogout}>
          <FaSignOutAlt />
        </button>
      </nav>

      <div className="d-flex flex-grow-1" style={{ minHeight: "100vh" }}>
        <div className="d-none d-md-flex flex-column p-3 funky-sidebar" style={{ width: "280px" }}>
          <h4 className="text-center fw-bold text-light">Seller Command</h4>
          <p className="text-center funky-body-copy mb-4">
            Run the storefront from one bold control room.
          </p>
          <ul className="nav flex-column gap-2 mt-2 flex-grow-1">
            {menuItems.map(({ name, icon, key }) => (
              <li className="nav-item" key={key}>
                <button
                  className={`nav-link btn btn-link w-100 text-start p-3 rounded-4 funky-sidebar-link ${
                    activePage === key ? "active" : ""
                  }`}
                  onClick={() => setActivePage(key)}
                >
                  {icon} <span className="ms-2">{name}</span>
                </button>
              </li>
            ))}
          </ul>

          <button
            className="btn funky-primary-btn w-100 fw-bold mt-3"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="me-2" /> Logout
          </button>
        </div>

        <div className="d-md-none">
          <div className="offcanvas offcanvas-start funky-sidebar text-light" id="mobileSidebar">
            <div className="offcanvas-header">
              <h5 className="fw-bold">Seller Command</h5>
              <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas"></button>
            </div>
            <div className="offcanvas-body">
              <ul className="nav flex-column gap-2">
                {menuItems.map(({ name, icon, key }) => (
                  <li className="nav-item" key={key}>
                    <button
                      className={`nav-link btn btn-link text-start p-3 rounded-4 funky-sidebar-link ${
                        activePage === key ? "active" : ""
                      }`}
                      onClick={() => setActivePage(key)}
                      data-bs-dismiss="offcanvas"
                    >
                      {icon} <span className="ms-2">{name}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                className="btn funky-primary-btn w-100 mt-3 fw-bold"
                onClick={handleLogout}
              >
                <FaSignOutAlt className="me-2" /> Logout
              </button>
            </div>
          </div>
        </div>

        <div className="flex-grow-1 d-flex flex-column">
          <div className="container-fluid p-4 flex-grow-1" style={{ overflow: "auto" }}>
            {activePage === "dashboard" && <SellDashboard />}
            {activePage === "products" && <ProductManagement />}
            {activePage === "orders" && <OrderManagement />}
            {activePage === "report" && <ReportSection />}
            {activePage === "profile" && <ProfileSection />}
          </div>

          <footer className="text-center text-light py-3 mt-auto funky-dash-footer">
            &copy; {new Date().getFullYear()} Seller Command. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
