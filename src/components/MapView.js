import React, { useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import axios from 'axios';

// Import Prediction Card
import PredictionCard from './PredictionCard';

// 🔧 FIX: Restore default Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// 🎨 CUSTOM ICONS
const greenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// 🔧 CONFIGURATION
const SERVER_IP = "http://localhost:3000"; 
const AREA_ID = "39b24845-1397-4536-8f01-28a86185eb19"; 

// --- Sub-Component for Smart Routing ---
const RoutingMachine = () => {
    const map = useMap();
    const routingControlRef = useRef(null);

    const fetchAndDrawRoute = async () => {
        try {
            const res = await axios.get(`${SERVER_IP}/api/bins/optimized-route?area_id=${AREA_ID}`);
            const { route_points, meta } = res.data;

            if (!route_points || route_points.length === 0 || meta.bins_collected === 0) {
                alert("No collection required today! ✅\nAll bins are within normal limits.");
                return;
            }

            const waypoints = route_points.map(p => L.latLng(p.latitude, p.longitude));

            if (routingControlRef.current) {
                map.removeControl(routingControlRef.current);
            }

            // Draw Route
            const routingControl = L.Routing.control({
                waypoints: waypoints,
                lineOptions: {
                    styles: [{ color: '#7c3aed', weight: 6, opacity: 0.8 }] // Purple Line
                },
                createMarker: function(i, wp, n) {
                    const pointInfo = route_points[i];
                    
                    if (pointInfo.type === 'START') {
                         return L.marker(wp.latLng, { icon: greenIcon })
                                .bindPopup("<b>🚛 Driver Start</b><br>Leaving Depot");
                    } 
                    else if (pointInfo.type === 'END') {
                         return L.marker(wp.latLng, { icon: redIcon })
                                .bindPopup("<b>♻️ Dump Yard</b><br>Route Complete");
                    }
                    return null; 
                },
                addWaypoints: false,
                draggableWaypoints: false,
                fitSelectedRoutes: true,
                show: false // Keeps it collapsed, but 'display: none' below ensures it's invisible
            }).addTo(map);

            // ⚡ FORCE HIDE THE TEXT INSTRUCTION BOX
            routingControl.getContainer().style.display = 'none';

            routingControlRef.current = routingControl;

            alert(`✅ Route Generated!\n\n🚛 Stops: ${meta.total_stops}\n🗑️ Collecting: ${meta.bins_collected} Critical Bins`);

        } catch (error) {
            console.error("Routing Error:", error);
            alert("Could not generate route. Ensure server is running.");
        }
    };

    return (
        <div className="leaflet-bottom leaflet-left" style={{pointerEvents: 'auto', margin: '20px'}}>
             <button 
                onClick={fetchAndDrawRoute}
                style={{
                    background: '#7c3aed', color: 'white', border: 'none', 
                    padding: '12px 20px', borderRadius: '8px', fontWeight: 'bold', 
                    cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
                    display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem'
                }}>
                <span>🚛</span> Generate Smart Route
            </button>
        </div>
    );
};

// --- Main Map Component ---
const MapView = ({ bins }) => {
    return (
        <div style={styles.wrapper}>
            <h3 style={styles.header}>Zone Overview</h3>
            <div style={styles.mapContainer}>
                <MapContainer center={[15.458, 73.834]} zoom={15} style={{ height: "100%", width: "100%" }}>
                    <TileLayer 
                        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" 
                        attribution='&copy; OpenStreetMap'
                    />
                    
                    {bins?.map(bin => {
                        let color = '#22c55e'; // Green
                        if (bin.status === 'CRITICAL') color = '#ef4444';
                        else if (bin.status === 'FULL') color = '#eab308';
                        else if (bin.status === 'OFFLINE') color = '#94a3b8';

                        return (
                            <CircleMarker 
                                key={bin.bin_id} 
                                center={[bin.latitude, bin.longitude]} 
                                pathOptions={{ color: 'white', fillColor: color, fillOpacity: 1, weight: 2 }} 
                                radius={12}
                            >
                                <Popup minWidth={230}>
                                    <div style={{textAlign: 'center', marginBottom: '8px', borderBottom:'1px solid #eee', paddingBottom:'5px'}}>
                                        <strong>{bin.area_name}</strong>
                                    </div>
                                    <div style={{display:'flex', justifyContent:'space-between', fontSize: '0.9rem', marginBottom:'4px'}}>
                                        <span>Fill Level:</span>
                                        <strong>{bin.current_fill_percent}%</strong>
                                    </div>
                                    <div style={{fontSize: '0.85rem', color:'#666', background:'#f8fafc', padding:'5px', borderRadius:'4px', marginBottom:'5px'}}>
                                        <div>Lid: <strong>{bin.lid_status || 'Unknown'}</strong></div>
                                        <div>Angle: <strong>{bin.lid_angle || 0}°</strong></div>
                                    </div>
                                    <PredictionCard binId={bin.bin_id} />
                                </Popup>
                            </CircleMarker>
                        );
                    })}

                    <RoutingMachine />

                </MapContainer>
            </div>
        </div>
    );
};

const styles = {
    wrapper: {
        background: 'white', borderRadius: '16px', padding: '20px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', border: '1px solid #eaeaea',
        height: '100%', display: 'flex', flexDirection: 'column'
    },
    header: { margin: '0 0 15px 0', fontSize: '1.1rem', color: '#1a1a1a' },
    mapContainer: { flex: 1, borderRadius: '12px', overflow: 'hidden', minHeight: '300px' }
};

export default MapView;