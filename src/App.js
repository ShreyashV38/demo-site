import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

// Import Components
import TopBar from './components/TopBar';
import StatCard from './components/StatCard';
import MapView from './components/MapView';
import AlertPanel from './components/AlertPanel';

// ---------------------------------------------------------
// 🔧 CONFIGURATION: YOUR IP ADDRESS
// This allows phones/tablets to connect to your laptop!
const SERVER_IP = "http://192.168.0.108:3000"; 
// ---------------------------------------------------------

function App() {
  const [bins, setBins] = useState([]);
  
  const [appConfig, setAppConfig] = useState({
      app_title: "Loading System...",
      zone_name: "Connecting...",
      total_vehicles: "..."
  });

  const [stats, setStats] = useState({ 
      total: 0, 
      critical: 0, 
      activeZones: 0, 
      risk: 0 
  });
  
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetchData();
    fetchSettings(); 
    
    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // 1. Fetch Settings from Database using your IP
  const fetchSettings = () => {
    axios.get(`${SERVER_IP}/api/settings`)
      .then(response => {
        setAppConfig(response.data);
      })
      .catch(error => console.error("Error fetching settings:", error));
  };

  // 2. SIMULATE LOGGED IN ADMIN
  // Set to 1 for "Zone A", 2 for "Zone B", or null for "Super Admin" (See All)
  const LOGGED_IN_ADMIN_AREA_ID = null; 

  const fetchData = () => {
    // Construct the URL dynamically using SERVER_IP
    const url = LOGGED_IN_ADMIN_AREA_ID 
        ? `${SERVER_IP}/api/bins?area_id=${LOGGED_IN_ADMIN_AREA_ID}`
        : `${SERVER_IP}/api/bins`; 

    axios.get(url)
      .then(response => {
        setBins(response.data);
        calculateRealTimeStats(response.data);
      })
      .catch(error => console.error("Error fetching data:", error));
  };

  const calculateRealTimeStats = (data) => {
    const criticalCount = data.filter(b => b.status === 'CRITICAL').length;
    const riskCount = data.filter(b => b.current_fill_percent >= 75 && b.current_fill_percent < 90).length;
    const uniqueAreas = [...new Set(data.map(item => item.area_name))];
    
    setStats({
        total: data.length,
        critical: criticalCount,
        activeZones: uniqueAreas.length, 
        risk: riskCount
    });

    const newAlerts = [];
    data.forEach(b => {
        if(b.status === 'CRITICAL') {
            newAlerts.push({ 
                title: `Overflow: ${b.area_name}`, 
                msg: `Bin #${b.bin_id.substring(0,4)} is at ${b.current_fill_percent}%`, 
                type: 'critical', 
                time: 'Live' 
            });
        }
        else if(b.status === 'FULL') {
             newAlerts.push({ 
                title: `Pick-up Needed: ${b.area_name}`, 
                msg: `Bin #${b.bin_id.substring(0,4)} is full`, 
                type: 'full', 
                time: 'Live' 
            });
        }
    });

    if(newAlerts.length === 0) {
        newAlerts.push({ title: 'System Healthy', msg: 'All bins are within normal limits', type: 'info', time: 'Now' });
    }

    setAlerts(newAlerts);
  };

  return (
    <div className="app-container">
      {/* Pass Dynamic Settings to TopBar */}
      <TopBar config={appConfig} />

      <main className="main-layout">
        
        <section className="stats-grid">
            <StatCard title="Total Bins" value={stats.total} subtext="Monitored in Real-time" />
            <StatCard title="Critical Bins" value={stats.critical} subtext="Require Immediate Action" type={stats.critical > 0 ? "critical" : "normal"} />
            <StatCard title="Monitored Zones" value={stats.activeZones} subtext={appConfig.zone_name} />
            <StatCard title="High Fill Risk" value={stats.risk} subtext=">75% Capacity" />
        </section>

        <section className="content-grid">
            <div className="alert-section">
                <AlertPanel alerts={alerts} />
            </div>
            <div className="map-section">
                <MapView bins={bins} />
            </div>
        </section>

      </main>
    </div>
  );
}

export default App;