import React, { useState } from 'react';
import { db, storage, auth } from '../firebase'; // 1. Make sure auth is imported
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

const ReportForm = () => {
  const [incidentType, setIncidentType] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleImageChange = (e) => {
    if (e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // ... validation ...
    
    // 2. Make sure a user is logged in
    if (!auth.currentUser) {
      setError("You must be logged in to submit a report.");
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const imageRef = ref(storage, `incident-images/${imageFile.name + uuidv4()}`);
      await uploadBytes(imageRef, imageFile);
      const imageUrl = await getDownloadURL(imageRef);

      // 3. Add the user's ID and Name to the report
      await addDoc(collection(db, 'reports'), {
        type: incidentType,
        status: 'reported',
        createdAt: serverTimestamp(),
        imageUrl: imageUrl,
        location: {
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude)
        },
        userId: auth.currentUser.uid, // <-- CRITICAL LINE
        userDisplayName: auth.currentUser.displayName || "Anonymous" // <-- CRITICAL LINE
      });

      setSuccess('Report submitted successfully!');
      // ... reset form ...
      e.target.reset();

    } catch (err) {
      console.error("Error submitting report: ", err);
      setError('Failed to submit report. Please try again.');
    }
    setIsSubmitting(false);
  };

  return (
    // ... your form JSX is unchanged ...
    <form onSubmit={handleSubmit}>
      {/* Incident Type, Latitude, Longitude, Image Upload inputs */}
      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="incidentType">Incident Type</label>
        <input type="text" id="incidentType" value={incidentType} onChange={(e) => setIncidentType(e.target.value)} placeholder="e.g., Pothole" style={inputStyle} />
      </div>
      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="latitude">Latitude</label>
        <input type="text" id="latitude" value={latitude} onChange={(e) => setLatitude(e.target.value)} placeholder="e.g., 12.9716" style={inputStyle} />
      </div>
      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="longitude">Longitude</label>
        <input type="text" id="longitude" value={longitude} onChange={(e) => setLongitude(e.target.value)} placeholder="e.g., 77.5946" style={inputStyle} />
      </div>
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="imageUpload">Upload Incident Image</label>
        <input type="file" id="imageUpload" accept="image/png, image/jpeg" onChange={handleImageChange} style={{ ...inputStyle, padding: '4px' }}/>
      </div>
      <button type="submit" disabled={isSubmitting} style={buttonStyle}>
        {isSubmitting ? 'Submitting...' : 'Submit New Report'}
      </button>
      {success && <p style={{ color: '#03dac4', marginTop: '10px' }}>{success}</p>}
      {error && <p style={{ color: '#cf6679', marginTop: '10px' }}>{error}</p>}
    </form>
  );
};

const inputStyle = { width: '100%', padding: '8px', marginTop: '5px', boxSizing: 'border-box', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' };
const buttonStyle = { width: '100%', padding: '12px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', background: '#e53935', color: 'white' };

export default ReportForm;