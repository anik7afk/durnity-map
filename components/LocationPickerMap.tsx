"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const BANGLADESH_BOUNDS: [[number, number], [number, number]] = [
  [88.084422, 20.758248],
  [92.673636, 26.634513],
];
const FALLBACK_STYLE = "mapbox://styles/mapbox/light-v11";

interface LocationPickerMapProps {
  initialLat: number;
  initialLng: number;
  onLocationChange: (lat: number, lng: number) => void;
}

export default function LocationPickerMap({
  initialLat,
  initialLng,
  onLocationChange,
}: LocationPickerMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) return;

    mapboxgl.accessToken = token;

    const styleUrl =
      process.env.NEXT_PUBLIC_MAPBOX_STYLE_URL || FALLBACK_STYLE;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: [initialLng, initialLat],
      zoom: 13,
      maxBounds: BANGLADESH_BOUNDS,
      attributionControl: false,
    });

    const marker = new mapboxgl.Marker({ color: "#D90429" })
      .setLngLat([initialLng, initialLat])
      .addTo(map);

    markerRef.current = marker;
    mapRef.current = map;

    map.on("click", (e) => {
      const { lat, lng } = e.lngLat;
      marker.setLngLat([lng, lat]);
      onLocationChange(lat, lng);
    });

    return () => {
      marker.remove();
      map.remove();
      markerRef.current = null;
      mapRef.current = null;
    };
  }, [initialLat, initialLng, onLocationChange]);

  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gray-100 text-gray-600 p-4 text-center text-sm">
        <p>Location picker requires NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN. Add it to .env.local.</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      style={{ minHeight: 200 }}
    />
  );
}

