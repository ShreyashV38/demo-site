import React from 'react';

const StatCard = ({ title, value, subtext, type }) => {
    const isCritical = type === 'critical';
    
    const cardStyle = {
        ...styles.card,
        background: isCritical ? '#fee2e2' : 'white',
        border: isCritical ? '1px solid #fecaca' : '1px solid #eaeaea',
    };

    const valueStyle = {
        ...styles.value,
        color: isCritical ? '#dc2626' : '#1a1a1a'
    };

    return (
        <div style={cardStyle}>
            <span style={styles.title}>{title}</span>
            <div style={valueStyle}>{value}</div>
            <span style={styles.subtext}>{subtext}</span>
        </div>
    );
};

const styles = {
    card: {
        padding: '20px',
        borderRadius: '12px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        minHeight: '110px'
    },
    title: { color: '#666', fontSize: '0.9rem', marginBottom: '10px' },
    value: { fontSize: '2.2rem', fontWeight: '700', lineHeight: '1' },
    subtext: { fontSize: '0.8rem', color: '#888', marginTop: '8px' }
};

export default StatCard;