import { useEffect, useRef } from 'react';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

export default function PlacesMap({ city, places, selectedId, onSelect }) {
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('places-map').setView([30.0444, 72.3489], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current);
      layerRef.current = L.layerGroup().addTo(mapRef.current);
    }
  }, []);

  useEffect(() => {
    if (!mapRef.current || !city) return;
    layerRef.current.clearLayers();
    markersRef.current = {};

    const cityMarker = L.marker([city.lat, city.lon])
      .bindPopup(`<strong>${city.name}</strong><br/>City centre`)
      .addTo(layerRef.current);

    const bounds = [[city.lat, city.lon]];
    (places || []).forEach((place) => {
      const marker = L.marker([place.lat, place.lon])
        .bindPopup(`<strong>${place.name}</strong><br/>${place.address || ''}`)
        .addTo(layerRef.current);
      marker.on('click', () => onSelect && onSelect(place.id));
      markersRef.current[place.id] = marker;
      bounds.push([place.lat, place.lon]);
    });

    if (bounds.length > 1) {
      mapRef.current.fitBounds(bounds, { padding: [40, 40] });
    } else {
      mapRef.current.setView([city.lat, city.lon], 12);
      cityMarker.openPopup();
    }
  }, [city, places, onSelect]);

  useEffect(() => {
    const marker = markersRef.current[selectedId];
    if (marker && mapRef.current) {
      mapRef.current.flyTo(marker.getLatLng(), 14);
      marker.openPopup();
    }
  }, [selectedId]);

  return <div id="places-map" className="h-full w-full" />;
}
