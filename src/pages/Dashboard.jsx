import React, { useState, useEffect } from 'react';
import Map, { Source, Layer, Popup } from 'react-map-gl';
import { Link } from 'react-router-dom';
import 'mapbox-gl/dist/mapbox-gl.css';
import { collection, onSnapshot } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../firebase';
import ReportForm from '../components/ReportForm.jsx';

const MAPBOX_TOKEN = 'pk.eyJ1IjoibmF5YWtwYXZhbiIsImEiOiJjbWdxdzI0cDEwNWNjMmtzYzNiOGYycDhtIn0.p8Nww0IZ7KG3eqK-2R_Q_g';

const heatmapLayerConfig = {
  id: 'heatmap-layer',
  type: 'heatmap',
  maxzoom: 14,
  paint: {
    'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 10, 1, 18, 4],
    'heatmap-weight': 1,
    'heatmap-color': [ 'interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(0,0,255,0)', 0.3, 'royalblue', 0.5, 'cyan', 0.7, 'yellow', 0.9, 'orange', 1, 'red'],
    'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 10, 25, 18, 250],
    'heatmap-opacity': 0.8,
  }
};
const circleLayerConfig = {
  id: 'incident-points',
  type: 'circle',
  minzoom: 13,
  paint: { 'circle-radius': 8, 'circle-color': '#e53935', 'circle-stroke-color': 'white', 'circle-stroke-width': 2 }
};

const Dashboard = () => {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [popupInfo, setPopupInfo] = useState(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'reports'), (querySnapshot) => {
      const features = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (data && data.location && typeof data.location.latitude === 'number' && typeof data.location.longitude === 'number') {
          features.push({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [data.location.longitude, data.location.latitude] },
            properties: { id: doc.id, imageUrl: data.imageUrl, type: data.type, status: data.status }
          });
        }
      });
      setGeoJsonData({ type: 'FeatureCollection', features: features });
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleMapClick = (event) => {
    const features = event.target.queryRenderedFeatures(event.point, { layers: ['incident-points'] });
    if (!features.length) { return; }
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
          onClick={handleMapClick}
          interactiveLayerIds={['incident-points']}
          cursor="pointer"
        >
          {!isLoading && geoJsonData && (
            <Source type="geojson" data={geoJsonData}>
              <Layer {...heatmapLayerConfig} />
              <Layer {...circleLayerConfig} />
            </Source>
          )}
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
      <div style={{ position: 'absolute', top: 0, right: 0, width: '350px', bottom: 0, zIndex: 10, background: '#1e1e1e', color: 'white', padding: '20px', boxSizing: 'border-box', overflowY: 'auto', borderLeft: '2px solid #555' }}>
        <button onClick={handleSignOut} style={{width: '100%', padding: '10px', border: 'none', borderRadius: '4px', background: '#555', color: 'white', cursor: 'pointer', marginBottom: '10px'}}>
          Sign Out
        </button>
        <Link to="/leaderboard" style={{display: 'block', textAlign: 'center', padding: '10px', background: '#03dac4', color: 'black', textDecoration: 'none', borderRadius: '4px', marginBottom: '20px', fontWeight: 'bold'}}>
          View Leaderboard
        </Link>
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