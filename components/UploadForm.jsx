import React, { useState } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { storage, db, auth } from '../firebase';
import { v4 as uuidv4 } from 'uuid';

const UploadForm = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  if (!file || !auth.currentUser) return;

  setUploading(true);
  // Get user's location
  navigator.geolocation.getCurrentPosition(async (position) => {
    const { latitude, longitude } = position.coords;

    // 1. Upload image to Firebase Storage
    const imageRef = ref(storage, `reports/${uuidv4()}`);
    await uploadBytes(imageRef, file);
    const imageURL = await getDownloadURL(imageRef);

    // 2. Create report document in Firestore
    const reportData = {
      userId: auth.currentUser.uid,
      userName: auth.currentUser.displayName,
      imageURL,
      location: { latitude, longitude },
      timestamp: serverTimestamp(),
      status: 'pending', // For mock AI trigger
    };
    const reportRef = await addDoc(collection(db, "reports"), reportData);
    console.log("Report submitted with ID: ", reportRef.id);

    // 3. Mock AI Trigger & Award Points (from your original plan)
    setTimeout(async () => {
      const randomPoints = Math.floor(Math.random() * 10) + 5; // 5 to 14 points
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, {
        points: increment(randomPoints)
      });
      await updateDoc(doc(db, "reports", reportRef.id), {
          status: 'verified',
          issueType: ['pothole', 'broken_light', 'trash'][Math.floor(Math.random()*3)]
      });
      console.log(`Awarded ${randomPoints} points!`);
    }, 3000); // 3-second delay to simulate processing

    setFile(null);
    setPreview('');
    setUploading(false);
    alert('Report submitted successfully!');

  }, (error) => {
    console.error("Error getting location: ", error);
    alert("Could not get your location. Please enable location services.");
    setUploading(false);
  });
};

  return (
    <form onSubmit={handleSubmit}>
      <input type="file" onChange={handleFileChange} accept="image/*" required />
      {preview && <img src={preview} alt="Preview" style={{ width: '200px', marginTop: '10px' }} />}
      <button type="submit" disabled={uploading || !file} style={{ display: 'block', marginTop: '10px' }}>
        {uploading ? 'Submitting...' : 'Submit Report'}
      </button>
    </form>
  );
};

export default UploadForm;