'use client';
import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Dummy data: destinations with truck counts
const destinations = [
  { name: "Dar es Salaam Port", coords: [-6.8224, 39.2896], trucks: 15 },
  { name: "Kariakoo Market", coords: [-6.8161, 39.2796], trucks: 8 },
  { name: "Ubungo Terminal", coords: [-6.8210, 39.2083], trucks: 3 },
  { name: "Mbagala Depot", coords: [-6.9045, 39.2747], trucks: 10 },
  { name: "Kigamboni Ferry", coords: [-6.8578, 39.3083], trucks: 1 },
];

// Helper to get color intensity based on truck count
function getColor(trucks) {
  // The more trucks, the darker the blue
  const base = 200 - Math.min(trucks * 10, 180); // 20 to 200
  return `rgb(37, 99, 235, ${0.3 + Math.min(trucks / 20, 0.7)})`; // blue with alpha
}

export default function Map() {
  return (
    <div className="mx-auto bg-white p-4 rounded-lg shadow" style={{ width: 400, height: 320 }}>
      <MapContainer
        center={[-6.8, 39.25]}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {destinations.map((dest, idx) => (
          <CircleMarker
            key={idx}
            center={dest.coords}
            radius={12 + dest.trucks} // bigger for more trucks
            pathOptions={{
              color: getColor(dest.trucks),
              fillColor: getColor(dest.trucks),
              fillOpacity: 0.8,
            }}
          >
            <Tooltip direction="top" offset={[0, -10]} opacity={1} permanent>
              <span>
                {dest.name}<br />
                <b>{dest.trucks} trucks</b>
              </span>
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}