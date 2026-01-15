import React from 'react';

const AlertPanel = ({ alerts }) => {
    return (
        <div style={styles.wrapper}>
            <div style={styles.headerRow}>
                <h3 style={styles.header}>Live Alerts</h3>
                <span style={styles.badge}>{alerts.length}</span>
            </div>
            
            <div style={styles.list}>
                {alerts.length === 0 ? <p style={{color:'#aaa', textAlign:'center'}}>All Systems Normal</p> : (
                    alerts.map((alert, idx) => (
                        <div key={idx} style={{
                            ...styles.item,
                            background: alert.type === 'critical' ? '#fee2e2' : alert.type === 'offline' ? '#eff6ff' : '#fefce8',
                            borderLeft: `4px solid ${alert.type === 'critical' ? '#ef4444' : alert.type === 'offline' ? '#3b82f6' : '#eab308'}`
                        }}>
                            <p style={styles.msg}><strong>{alert.title}</strong></p>
                            <p style={styles.sub}>{alert.msg}</p>
                            <small style={styles.time}>{alert.time}</small>
                        </div>
                    ))
                )}
            </div>
            <button style={styles.button}>View all Alerts</button>
        </div>
    );
};

const styles = {
    wrapper: {
        background: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid #eaeaea',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
    },
    headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    header: { margin: 0, fontSize: '1.1rem', color: '#1a1a1a' },
    badge: { background: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '0.8rem', fontWeight: 'bold' },
    list: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' },
    item: { padding: '15px', borderRadius: '8px' },
    msg: { margin: '0 0 5px 0', fontSize: '0.9rem', color: '#1f2937' },
    sub: { margin: 0, fontSize: '0.85rem', color: '#4b5563' },
    time: { fontSize: '0.75rem', color: '#9ca3af', marginTop: '5px', display: 'block' },
    button: {
        width: '100%',
        padding: '12px',
        marginTop: '15px',
        background: '#fca5a5',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontWeight: 'bold',
        cursor: 'pointer'
    }
};

export default AlertPanel;