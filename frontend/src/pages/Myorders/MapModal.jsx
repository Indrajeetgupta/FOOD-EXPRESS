// import React, { useEffect, useState } from 'react';
// import './MapModal.css';
// import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
// import 'leaflet/dist/leaflet.css';
// import axios from 'axios';

// const ORS_API_KEY = "5b3ce3597851110001cf624890056fb5d2554d92a6e6783a93f217df";

// // Example: Admin location (e.g., warehouse or restaurant)
// const adminLocation = [28.6139, 77.2090]; // Delhi (latitude, longitude)

// const MapModal = ({ order, onClose }) => {
//     const [userLocation, setUserLocation] = useState(null);
//     const [routeCoords, setRouteCoords] = useState([]);

//     const fetchRoute = async (userLoc) => {
//         const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${adminLocation[1]},${adminLocation[0]}&end=${userLoc[1]},${userLoc[0]}`;
//         const res = await axios.get(url);
//         const coords = res.data.features[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
//         setRouteCoords(coords);
//     };

//     useEffect(() => {
//         navigator.geolocation.getCurrentPosition(
//             (pos) => {
//                 const userLoc = [pos.coords.latitude, pos.coords.longitude];
//                 setUserLocation(userLoc);
//                 fetchRoute(userLoc);
//             },
//             (err) => {
//                 alert("Location access denied!");
//                 onClose();
//             }
//         );
//     }, []);

//     return (
//         <div className="map-modal">
//             <div className="map-modal-content">
//                 <button onClick={onClose} className="close-btn">X</button>
//                 {userLocation ? (
//                     <MapContainer center={userLocation} zoom={13} style={{ height: '400px', width: '100%' }}>
//                         <TileLayer
//                             url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//                             attribution='&copy; OpenStreetMap contributors'
//                         />
//                         <Marker position={adminLocation}>
//                             <Popup>Admin Location</Popup>
//                         </Marker>
//                         <Marker position={userLocation}>
//                             <Popup>Your Location</Popup>
//                         </Marker>
//                         {routeCoords.length > 0 && <Polyline positions={routeCoords} color="blue" />}
//                     </MapContainer>
//                 ) : (
//                     <p>Fetching your location...</p>
//                 )}
//             </div>
//         </div>
//     );
// };

// export default MapModal;
