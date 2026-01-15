import React, { useState, useEffect } from 'react';
import axios from 'axios';

// ⚠️ REPLACE WITH YOUR LAPTOP IP
const SERVER_IP = "http://192.168.0.108:3000"; 

const PredictionCard = ({ binId }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        axios.get(`${SERVER_IP}/api/bins/predict?bin_id=${binId}`)
            .then(res => {
                setData(res.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [binId]);

    if (loading) return <div style={{fontSize:'0.8rem', color:'#666'}}>Analyzing trends...</div>;
    if (!data) return null;

    // --- UI LOGIC BASED ON STATUS ---
    let content;
    let style = { 
        padding: '12px', 
        marginTop: '10px', 
        borderRadius: '8px', 
        fontSize: '0.85rem',
        border: '1px solid #eee'
    };

    switch (data.prediction_status) {
        case 'VALID':
            if (data.predicted_overflow_at) {
                const date = new Date(data.predicted_overflow_at);
                content = (
                    <>
                        <div style={{color: '#15803d', fontWeight:'bold', marginBottom:'4px', display:'flex', alignItems:'center'}}>
                             🔮 Predicted Overflow
                        </div>
                        <div style={{marginBottom:'4px'}}>
                            Rate: <strong style={{color: '#15803d'}}>+{data.fill_rate_per_hour}% / hr</strong>
                        </div>
                        <div style={{fontSize:'0.9rem', background:'white', padding:'4px 8px', borderRadius:'4px', display:'inline-block', border:'1px solid #bbf7d0'}}>
                            <strong>{date.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</strong>
                            <span style={{color:'#666', fontSize:'0.8rem'}}> ({date.toLocaleDateString()})</span>
                        </div>
                    </>
                );
                style.background = '#dcfce7'; // Light Green
                style.border = '1px solid #86efac';
            } else {
                content = (
                    <>
                        <div style={{fontWeight:'bold', color:'#4b5563'}}>Status: Stable</div>
                        <div style={{fontSize:'0.8rem', color:'#666'}}>Fill rate is zero or negative.</div>
                    </>
                );
                style.background = '#f3f4f6'; // Grey
            }
            break;

        case 'NOT_ENOUGH_DATA':
            content = (
                <>
                    <strong style={{color: '#c2410c'}}>⚠️ Insufficient Data</strong>
                    <div style={{fontSize:'0.8rem'}}>Need at least 2 recent readings.</div>
                </>
            );
            style.background = '#ffedd5'; // Orange
            style.border = '1px solid #fed7aa';
            break;

        case 'BLOCKED':
            content = (
                <>
                    <strong style={{color: '#b91c1c'}}>🛑 SENSOR BLOCKED</strong>
                    <div style={{fontSize:'0.8rem'}}>Physical obstruction detected.</div>
                </>
            );
            style.background = '#fee2e2'; // Red
            style.border = '1px solid #fecaca';
            break;

        case 'OFFLINE':
            content = "📡 Bin is currently OFFLINE.";
            style.background = '#f3f4f6';
            style.color = '#9ca3af';
            break;

        default:
            content = "Prediction Unavailable";
    }

    return (
        <div style={style}>
            {content}
        </div>
    );
};

export default PredictionCard;