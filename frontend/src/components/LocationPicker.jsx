
import { useEffect } from 'react';
import {
    MapContainer,
    TileLayer,
    Marker,
    useMap,
    useMapEvents
} from 'react-leaflet';

import L from 'leaflet';

import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

import 'leaflet/dist/leaflet.css';

// Fix default Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow
});

// Default map location: Kathmandu
const DEFAULT_POSITION = [27.7172, 85.3240];

// Detect clicks on the map
function MapClickHandler({ onLocationChange }) {
    useMapEvents({
        click(event) {
            onLocationChange({
                latitude: event.latlng.lat,
                longitude: event.latlng.lng
            });
        }
    });

    return null;
}

// Move the map when selected coordinates change
function MapCenterUpdater({ latitude, longitude }) {
    const map = useMap();

    useEffect(() => {
        if (latitude !== null && longitude !== null) {
            map.flyTo([latitude, longitude], 15);
        }
    }, [map, latitude, longitude]);

    return null;
}

function LocationPicker({ latitude, longitude, onLocationChange }) {
    const hasLocation =
        latitude !== null &&
        latitude !== undefined &&
        longitude !== null &&
        longitude !== undefined;

    const position = hasLocation
        ? [Number(latitude), Number(longitude)]
        : DEFAULT_POSITION;

    return (
        <div className="location-picker">
            <MapContainer
                center={position}
                zoom={13}
                scrollWheelZoom={true}
                style={{ height: '320px', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapClickHandler
                    onLocationChange={onLocationChange}
                />

                <MapCenterUpdater
                    latitude={hasLocation ? Number(latitude) : null}
                    longitude={hasLocation ? Number(longitude) : null}
                />

                {hasLocation && (
                    <Marker position={position} />
                )}
            </MapContainer>
        </div>
    );
}

export default LocationPicker;
