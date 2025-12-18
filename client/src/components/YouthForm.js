import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

const YouthForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        name: '',
        dob: '',
        education_status: 'Elementary',
        contact_number: '',
        voter_status: 'Not Registered'
    });

    useEffect(() => {
        if (isEdit) {
            fetchYouthDetails();
        }
    }, [id]);

    const fetchYouthDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get('/api/youth', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const person = response.data.data.find(p => p.id === parseInt(id));
            if (person) {
                setFormData(person);
            }
        } catch (error) {
            console.error("Error fetching youth details", error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            if (isEdit) {
                await axios.put(`/api/youth/${id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post('/api/youth', formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            navigate('/dashboard');
        } catch (error) {
            console.error("Error saving youth", error);
        }
    };

    return (
        <div style={styles.container}>
            <h2>{isEdit ? 'Edit Youth Record' : 'Add New Youth'}</h2>
            <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.group}>
                    <label>Name</label>
                    <input 
                        type="text" 
                        name="name" 
                        value={formData.name} 
                        onChange={handleChange} 
                        required 
                        style={styles.input}
                    />
                </div>
                <div style={styles.group}>
                    <label>Date of Birth</label>
                    <input 
                        type="date" 
                        name="dob" 
                        value={formData.dob} 
                        onChange={handleChange} 
                        required 
                        style={styles.input}
                    />
                </div>
                <div style={styles.group}>
                    <label>Educational Status</label>
                    <select 
                        name="education_status" 
                        value={formData.education_status} 
                        onChange={handleChange} 
                        style={styles.select}
                    >
                        <option value="Elementary">Elementary</option>
                        <option value="High School">High School</option>
                        <option value="College">College</option>
                        <option value="Graduated">Graduated</option>
                        <option value="Out of School">Out of School</option>
                    </select>
                </div>
                <div style={styles.group}>
                    <label>Contact Number</label>
                    <input 
                        type="text" 
                        name="contact_number" 
                        value={formData.contact_number} 
                        onChange={handleChange} 
                        style={styles.input}
                    />
                </div>
                <div style={styles.group}>
                    <label>Voter Status</label>
                    <select 
                        name="voter_status" 
                        value={formData.voter_status} 
                        onChange={handleChange} 
                        style={styles.select}
                    >
                        <option value="Registered">Registered</option>
                        <option value="Not Registered">Not Registered</option>
                    </select>
                </div>
                <button type="submit" style={styles.button}>Save Record</button>
            </form>
        </div>
    );
};

const styles = {
    container: { padding: '20px', maxWidth: '500px', margin: '0 auto' },
    form: { display: 'flex', flexDirection: 'column', gap: '15px' },
    group: { display: 'flex', flexDirection: 'column', gap: '5px' },
    input: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    select: { padding: '10px', borderRadius: '4px', border: '1px solid #ccc' },
    button: { padding: '12px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }
};

export default YouthForm;
