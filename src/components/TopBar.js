import React from 'react';

// NOW: Accepts 'config' as a prop from App.js
const TopBar = ({ config }) => {
    return (
        <header style={styles.header}>
            <div style={styles.content}>
                <div>
                    {/* DYNAMIC: Uses variables instead of hardcoded text */}
                    <h1 style={styles.title}>{config.app_title}</h1>
                    <p style={styles.subtitle}>{config.zone_name} • {config.total_vehicles}</p>
                </div>
                <div style={styles.statusBadge}>
                    <span style={styles.dot}>●</span> System Status: <strong>Healthy</strong>
                </div>
            </div>
        </header>
    );
};

const styles = {
    header: {
        background: 'white',
        padding: '20px 30px',
        borderBottom: '1px solid #eaeaea',
        marginBottom: '20px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
    },
    content: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '1200px',
        margin: '0 auto'
    },
    title: { margin: 0, fontSize: '1.5rem', fontWeight: '600', color: '#1a1a1a' },
    subtitle: { margin: '5px 0 0 0', fontSize: '0.9rem', color: '#666' },
    statusBadge: { 
        background: '#f0fdf4', 
        color: '#15803d', 
        padding: '8px 16px', 
        borderRadius: '20px',
        fontSize: '0.9rem',
        border: '1px solid #dcfce7'
    },
    dot: { marginRight: '6px' }
};

export default TopBar;