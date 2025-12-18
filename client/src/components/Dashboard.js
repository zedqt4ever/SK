import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [stats, setStats] = useState({ totalYouth: 0, totalVoters: 0, totalNonVoters: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            const token = localStorage.getItem('token');
            try {
                const response = await axios.get('/api/stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(response.data);
            } catch (error) {
                console.error("Error fetching stats", error);
            }
        };
        fetchStats();
    }, []);

    return (
        <div style={styles.container}>
            <h2>Dashboard</h2>
            <div style={styles.grid}>
                <div style={styles.card}>
                    <h3>Total Youth</h3>
                    <p style={styles.number}>{stats.totalYouth}</p>
                </div>
                <div style={styles.card}>
                    <h3>Total Voters</h3>
                    <p style={styles.number}>{stats.totalVoters}</p>
                </div>
                <div style={styles.card}>
                    <h3>Non-Voters</h3>
                    <p style={styles.number}>{stats.totalNonVoters}</p>
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '20px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px' },
    card: { backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', textAlign: 'center' },
    number: { fontSize: '2rem', fontWeight: 'bold', margin: '10px 0 0' }
};

export default Dashboard;
