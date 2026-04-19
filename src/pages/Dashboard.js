import React from "react";
import { useNavigate } from "react-router-dom";
import Food from "../Food";
import "./Dashboard.css";

function Dashboard() {

  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("loggedIn");
    navigate("/");
  };

  return (
    <div>

      <div className="topbar">
        <h1>🍽️ Restaurant POS Dashboard</h1>
        <button onClick={logout}>Logout</button>
      </div>

      <Food />

    </div>
  );
}

export default Dashboard;
