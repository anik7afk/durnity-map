"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import type { Incident, IncidentCategory } from "@/lib/types";
import { CATEGORY_COLORS, CATEGORY_COLOR_DEFAULT } from "@/lib/types";

const BANGLADESH_BOUNDS: [[number, number], [number, number]] = [
  [88.084422, 20.758248],
  [92.673636, 26.634513],
];
const DEFAULT_CENTER: [number, number] = [90.3563, 23.6850];
const DEFAULT_ZOOM = 6.5;

const FALLBACK_STYLE = "mapbox://styles/mapbox/light-v11";

interface MapProps {
  incidents: Incident[];
  selectedCategory?: IncidentCategory | null;
  timeRange?: "all" | "30days";
  onIncidentClick?: (incident: Incident) => void;
}

type IncidentFeatureProperties = Incident & { dot_color: string };

function incidentsToGeoJSON(
  incidents: Incident[]
): GeoJSON.FeatureCollection<GeoJSON.Point, IncidentFeatureProperties> {
  return {
    type: "FeatureCollection",
    features: incidents.map((incident) => ({
      type: "Feature" as const,
      id: incident.id,
      geometry: {
        type: "Point" as const,
        coordinates: [incident.longitude, incident.latitude],
      },
      properties: {
        ...incident,
        dot_color:
          CATEGORY_COLORS[incident.category as IncidentCategory] ??
          CATEGORY_COLOR_DEFAULT,
      },
    })),
  };
}

export default function Map({
  incidents,
  selectedCategory,
  timeRange,
  onIncidentClick,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const [filteredIncidents, setFilteredIncidents] = useState<Incident[]>(incidents);

  useEffect(() => {
    let filtered = incidents;
    if (selectedCategory) {
      filtered = filtered.filter((inc) => inc.category === selectedCategory);
    }
    if (timeRange === "30days") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      filtered = filtered.filter((inc) => new Date(inc.incident_date) >= thirtyDaysAgo);
    }
    setFilteredIncidents(filtered);
  }, [incidents, selectedCategory, timeRange]);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) return;

    mapboxgl.accessToken = token;

    const styleUrl =
      process.env.NEXT_PUBLIC_MAPBOX_STYLE_URL || FALLBACK_STYLE;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      maxBounds: BANGLADESH_BOUNDS,
      attributionControl: false,
    });

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on("load", () => {
      map.addSource("incidents", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        promoteId: "id",
      });

      map.addLayer({
        id: "corruption-points",
        type: "circle",
        source: "incidents",
        paint: {
          // Zoom-dependent radius with hover enlargement.
          // \"zoom\" must be the input to the top-level interpolate expression,
          // so we encode the hover effect in the stop values instead of multiplying.
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["zoom"],
            6,
            [
              "case",
              ["boolean", ["feature-state", "hover"], false],
              6,   // hover: 5 * 1.2
              5,   // base: 5px at zoom 6
            ],
            14,
            [
              "case",
              ["boolean", ["feature-state", "hover"], false],
              14.4, // hover: 12 * 1.2
              12,   // base: 12px at zoom 14
            ],
          ],
          "circle-color": ["coalesce", ["get", "dot_color"], CATEGORY_COLOR_DEFAULT],
          "circle-opacity": 1,
          "circle-stroke-width": 1,
          "circle-stroke-color": "#FFFFFF",
        },
      });
      setMapReady(true);
    });

    const handleMouseMove = (e: mapboxgl.MapMouseEvent) => {
      if (!map.getSource("incidents")) return;
      const features = map.queryRenderedFeatures(e.point, {
        layers: ["corruption-points"],
      });
      map.getCanvas().style.cursor = features.length ? "pointer" : "";

      const newId = features[0]?.id as string | undefined;
      if (newId !== hoveredIdRef.current) {
        if (hoveredIdRef.current) {
          map.setFeatureState(
            { source: "incidents", id: hoveredIdRef.current },
            { hover: false }
          );
        }
        if (newId) {
          map.setFeatureState({ source: "incidents", id: newId }, { hover: true });
        }
        hoveredIdRef.current = newId || null;
      }
    };

    const handleClick = (e: mapboxgl.MapMouseEvent) => {
      if (!map.getSource("incidents")) return;
      const features = map.queryRenderedFeatures(e.point, {
        layers: ["corruption-points"],
      });
      const feature = features[0];
      if (feature?.properties && onIncidentClick) {
        const props = feature.properties as unknown as Incident;
        const coords = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
        const incident: Incident = {
          ...props,
          id: props.id ?? feature.id,
          latitude: coords[1],
          longitude: coords[0],
        };
        map.flyTo({
          center: coords,
          zoom: Math.max(map.getZoom(), 10),
          duration: 500,
        });
        onIncidentClick(incident);
      }
    };

    map.on("mousemove", handleMouseMove);
    map.on("click", handleClick);

    mapRef.current = map;

    return () => {
      map.off("mousemove", handleMouseMove);
      map.off("click", handleClick);
      map.remove();
      mapRef.current = null;
      hoveredIdRef.current = null;
      setMapReady(false);
    };
  }, [onIncidentClick]);

  useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    const source = map?.getSource("incidents") as mapboxgl.GeoJSONSource | undefined;
    if (source) {
      source.setData(incidentsToGeoJSON(filteredIncidents));
    }
  }, [filteredIncidents, mapReady]);

  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gray-100 text-gray-600 p-4 text-center">
        <p>Map requires NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN. Add it to .env.local.</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      style={{ minHeight: 300 }}
    />
  );
}
