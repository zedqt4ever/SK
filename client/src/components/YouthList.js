import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const YouthList = () => {
    const [youth, setYouth] = useState([]);
    const [search, setSearch] = useState('');
    const [educationStatus, setEducationStatus] = useState('');
    const [voterStatus, setVoterStatus] = useState('');

    useEffect(() => {
        fetchYouth();
    }, [search, educationStatus, voterStatus]);

    const fetchYouth = async () => {
        const token = localStorage.getItem('token');
        try {
            const params = {};
            if (search) params.search = search;
            if (educationStatus) params.education_status = educationStatus;
            if (voterStatus) params.voter_status = voterStatus;

            const response = await axios.get('/api/youth', {
                headers: { Authorization: `Bearer ${token}` },
                params
            });
            setYouth(response.data.data);
        } catch (error) {
            console.error("Error fetching youth", error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this record?")) return;
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`/api/youth/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchYouth();
        } catch (error) {
            console.error("Error deleting youth", error);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <h2>Youth Records</h2>
                <Link to="/add" style={styles.addButton}>+ Add New</Link>
            </div>

            <div style={styles.filters}>
                <input 
                    type="text" 
                    placeholder="Search by name..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)}
                    style={styles.input}
                />
                <select 
                    value={educationStatus} 
                    onChange={(e) => setEducationStatus(e.target.value)}
                    style={styles.select}
                >
                    <option value="">All Education Levels</option>
                    <option value="Elementary">Elementary</option>
                    <option value="High School">High School</option>
                    <option value="College">College</option>
                    <option value="Graduated">Graduated</option>
                    <option value="Out of School">Out of School</option>
                </select>
                <select 
                    value={voterStatus} 
                    onChange={(e) => setVoterStatus(e.target.value)}
                    style={styles.select}
                >
                    <option value="">All Voter Status</option>
                    <option value="Registered">Registered</option>
                    <option value="Not Registered">Not Registered</option>
                </select>
            </div>

            <div style={styles.list}>
                {youth.map(person => (
                    <div key={person.id} style={styles.card}>
                        <div>
                            <strong>{person.name}</strong>
                            <div style={styles.details}>
                                {person.education_status} • {person.voter_status}
                            </div>
                        </div>
                        <div style={styles.actions}>
                            <Link to={`/edit/${person.id}`} style={styles.editBtn}>Edit</Link>
                            <button onClick={() => handleDelete(person.id)} style={styles.deleteBtn}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles = {
    container: { padding: '20px' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    addButton: { padding: '10px 15px', backgroundColor: '#28a745', color: 'white', textDecoration: 'none', borderRadius: '4px' },
    filters: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
    input: { padding: '8px', flex: '1', minWidth: '200px', borderRadius: '4px', border: '1px solid #ddd' },
    select: { padding: '8px', borderRadius: '4px', border: '1px solid #ddd' },
    list: { display: 'flex', flexDirection: 'column', gap: '10px' },
    card: { backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    details: { color: '#666', fontSize: '0.9em', marginTop: '4px' },
    actions: { display: 'flex', gap: '10px' },
    editBtn: { color: '#007bff', textDecoration: 'none' },
    deleteBtn: { color: '#dc3545', background: 'none', border: 'none', cursor: 'pointer' }
};

export default YouthList;
