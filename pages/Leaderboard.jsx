import React, { useState, useEffect } from 'react';
import Map, { Source, Layer, Popup } from 'react-map-gl'; // Import Popup
import 'mapbox-gl/dist/mapbox-gl.css';
import { collection, onSnapshot } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../firebase';
import ReportForm from '../components/ReportForm.jsx';

const MAPBOX_TOKEN = 'pk.eyJ1IjoibmF5YWtwYXZhbiIsImEiOiJjbWdxdzI0cDEwNWNjMmtzYzNiOGYycDhtIn0.p8Nww0IZ7KG3eqK-2R_Q_g';

// Heatmap layer is now only visible when zoomed out
const heatmapLayerConfig = {
  id: 'heatmap-layer',
  type: 'heatmap',
  maxzoom: 14, // Hides heatmap when zooming in past level 14
  paint: { /* ... paint properties are unchanged ... */ }
};

// --- NEW: A layer for individual incident dots, visible when zoomed in ---
const circleLayerConfig = {
  id: 'incident-points',
  type: 'circle',
  minzoom: 13, // Appears only when zoomed in past level 13
  paint: {
    'circle-radius': 8,
    'circle-color': '#e53935',
    'circle-stroke-color': 'white',
    'circle-stroke-width': 2,
  }
};

const Dashboard = () => {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [popupInfo, setPopupInfo] = useState(null); // <-- NEW: State to manage the popup

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'reports'), (querySnapshot) => {
      const features = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data && data.location && typeof data.location.latitude === 'number' && typeof data.location.longitude === 'number') {
          features.push({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [data.location.longitude, data.location.latitude] },
            // --- UPDATED: We now include all data in 'properties' ---
            properties: {
              id: doc.id,
              imageUrl: data.imageUrl,
              type: data.type,
              status: data.status,
            }
          });
        }
      });
      setGeoJsonData({ type: 'FeatureCollection', features: features });
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- NEW: Function to handle map clicks ---
  const handleMapClick = (event) => {
    // Check if the click was on one of our circle points
    const features = event.target.queryRenderedFeatures(event.point, {
      layers: ['incident-points']
    });
    if (!features.length) {
      return;
    }
    // Set the popup info with the data from the clicked point
    setPopupInfo({
      longitude: features[0].geometry.coordinates[0],
      latitude: features[0].geometry.coordinates[1],
      ...features[0].properties
    });
  };

  const handleSignOut = () => signOut(auth).catch((error) => console.error("Sign out error", error));

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: '350px', bottom: 0 }}>
        <Map
          initialViewState={{ longitude: 77.5946, latitude: 12.9716, zoom: 11 }}
          style={{ width: '100%', height: '100%' }}
          mapStyle="mapbox://styles/mapbox/dark-v11"
          mapboxAccessToken={MAPBOX_TOKEN}
          onClick={handleMapClick} // <-- NEW: Handle clicks on the map
          interactiveLayerIds={['incident-points']} // <-- NEW: Specify which layers are clickable
          cursor="pointer"
        >
          {!isLoading && geoJsonData && (
            <Source type="geojson" data={geoJsonData}>
              {/* Render both the heatmap and circle layers */}
              <Layer {...heatmapLayerConfig} />
              <Layer {...circleLayerConfig} />
            </Source>
          )}

          {/* --- NEW: Conditionally render the Popup --- */}
          {popupInfo && (
            <Popup
              longitude={popupInfo.longitude}
              latitude={popupInfo.latitude}
              closeOnClick={false}
              onClose={() => setPopupInfo(null)}
              anchor="top"
            >
              <div>
                <h4 style={{margin: 0}}>{popupInfo.type}</h4>
                <p>Status: {popupInfo.status}</p>
                <img width="100%" src={popupInfo.imageUrl} alt={popupInfo.type} />
              </div>
            </Popup>
          )}
        </Map>
      </div>
      {/* --- Sidebar code is unchanged --- */}
      <div style={{ position: 'absolute', top: 0, right: 0, width: '350px', bottom: 0, zIndex: 10, background: '#1e1e1e', color: 'white', padding: '20px', boxSizing: 'border-box', overflowY: 'auto', borderLeft: '2px solid #555' }}>
        <button onClick={handleSignOut} style={{width: '100%', padding: '10px', border: 'none', borderRadius: '4px', background: '#555', color: 'white', cursor: 'pointer', marginBottom: '20px'}}>
          Sign Out
        </button>
        <h2>New Incident Report</h2>
        <ReportForm />
        <hr style={{ margin: '20px 0' }} />
        <h3>Live Data Status</h3>
        {isLoading ? <p>Loading reports...</p> : <p>Total Reports: {geoJsonData ? geoJsonData.features.length : 0}</p>}
      </div>
    </div>
  );
};

export default Dashboard;