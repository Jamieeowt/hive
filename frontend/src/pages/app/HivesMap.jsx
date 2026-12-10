import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Map as MapLibreMap, Marker, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { MapPin } from "lucide-react";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { playButtonSound } from "../../utils/buttonSound";

setWorkerUrl(workerUrl);

// Set `isBuilding: true` to clone & highlight the real 3D building footprint at `coords`.
// Set `isBuilding: false` for street/area markers so they use a generous invisible hover zone without 3D boxes.
const HIGHLIGHTED_BUILDINGS = [
  {
    id: "el-pueblo",
    initials: "EPM",
    label: "El Pueblo Manila",
    filterValue: "El Pueblo",
    coords: [121.01192, 14.595472],
    isBuilding: true,
    tag: "Residential / Student Residence",
    description: "Popular housing complex near Anonas / PUP Sta. Mesa",
    amenities: [
      "24/7 Security",
      "Study & Lounge Areas",
      "Commercial Shops",
      "Laundry Access",
    ],
  },
  {
    id: "maui-oasis",
    initials: "MO",
    label: "Maui Oasis",
    filterValue: "Maui Oasis",
    coords: [121.010906, 14.595706],
    isBuilding: true,
    tag: "Resort-Style Condo",
    description: "Residential development in Sta. Mesa near Pasig River",
    amenities: [
      "Swimming Pool",
      "Clubhouse",
      "24/7 Gated Security",
      "Courtyard & Parks",
    ],
  },
  {
    id: "covent-garden",
    initials: "CG",
    label: "Covent Garden",
    filterValue: "Covent Garden",
    coords: [121.012483, 14.601973],
    isBuilding: true,
    tag: "Residential / Student Residence",
    description: "Condominium residence near Sta. Mesa / LRT-2 Pureza",
    amenities: [
      "Study Hall",
      "Fitness Gym",
      "24/7 Lobby Security",
      "Near LRT-2 Pureza",
    ],
  },
  {
    id: "silk-residences",
    initials: "SR",
    label: "Silk Residences",
    filterValue: "Silk Residences",
    coords: [121.01279, 14.604199],
    isBuilding: true,
    tag: "Residential / Student Residence",
    description: "High-rise student & condo living along Sta. Mesa",
    amenities: [
      "Function & Study Rooms",
      "Swimming Pool",
      "24/7 Security",
      "Retail Ground Floor",
    ],
  },
  {
    id: "futura-centro",
    initials: "FC",
    label: "Futura Centro",
    filterValue: "Futura",
    coords: [121.012764, 14.596233],
    isBuilding: true,
    tag: "Residential / Student Residence",
    description: "Near PUP Sta. Mesa and major transit routes",
    amenities: [
      "24/7 Security",
      "Transit Access",
      "Convenience Retail",
      "Student-Friendly Units",
    ],
  },
  {
    id: "anonas-st",
    initials: "ANONAS",
    label: "Anonas St.",
    filterValue: "Anonas",
    coords: [121.009152, 14.601167],
    isBuilding: false,
    hoverRadiusLng: 0.00055,
    hoverRadiusLat: 0.00045,
    tag: "Street / Area Zone",
    description: "Student housing & dormitories along Anonas St.",
    amenities: [
      "Dormitories & Bedspaces",
      "Eateries & Cafes",
      "Jeepney & Trike Access",
      "Print & Copy Shops",
    ],
  },
  {
    id: "teresa-st",
    initials: "TERESA",
    label: "Teresa St.",
    filterValue: "Teresa",
    coords: [121.012, 14.6003],
    isBuilding: false,
    hoverRadiusLng: 0.00055,
    hoverRadiusLat: 0.00045,
    tag: "Street / Area Zone",
    description: "Student dorms & eateries near PUP Main Gate",
    amenities: [
      "Walkable to PUP Gate",
      "Budget Dorms",
      "Carinderias & Snacks",
      "School Supply Spots",
    ],
  },
];

function buildStreetHoverZonesGeoJson(buildings) {
  return {
    type: "FeatureCollection",
    features: buildings
      .filter((b) => !b.isBuilding)
      .map((b) => {
        const [lng, lat] = b.coords;
        const dLng = b.hoverRadiusLng ?? 0.0005;
        const dLat = b.hoverRadiusLat ?? 0.0004;
        return {
          type: "Feature",
          id: b.id,
          properties: {
            id: b.id,
            filterValue: b.filterValue,
          },
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [lng - dLng, lat - dLat],
                [lng + dLng, lat - dLat],
                [lng + dLng, lat + dLat],
                [lng - dLng, lat + dLat],
                [lng - dLng, lat - dLat],
              ],
            ],
          },
        };
      }),
  };
}

function getPolygonCentroid(geometry) {
  try {
    const ring =
      geometry?.type === "Polygon"
        ? geometry.coordinates?.[0]
        : geometry?.type === "MultiPolygon"
          ? geometry.coordinates?.[0]?.[0]
          : null;
    if (!Array.isArray(ring) || ring.length === 0) return null;

    let sumLng = 0;
    let sumLat = 0;
    let count = 0;
    for (const pt of ring) {
      if (Array.isArray(pt) && pt.length >= 2) {
        sumLng += Number(pt[0]);
        sumLat += Number(pt[1]);
        count += 1;
      }
    }
    return count > 0 ? [sumLng / count, sumLat / count] : null;
  } catch {
    return null;
  }
}

export default function HivesMap() {
  const navigate = useNavigate();
  const mapWrapperRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const markerElementsRef = useRef(new Map());
  const hoverCloseTimerRef = useRef(null);

  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 24, y: 24 });
  const [mapError, setMapError] = useState("");

  function goToFilteredHives(filterValue) {
    playButtonSound();
    const params = new URLSearchParams({ location: filterValue });
    navigate(`/hives?${params.toString()}`);
  }

  function updateCursorPosition(clientX, clientY) {
    const wrapper = mapWrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const cardWidth = 288;
    const cardHeight = 230;
    const offset = 16;

    const rawX = clientX - rect.left + offset;
    const rawY = clientY - rect.top + offset;

    const clampedX = Math.max(
      12,
      Math.min(rawX, rect.width - cardWidth - 12),
    );
    const clampedY = Math.max(
      12,
      Math.min(rawY, rect.height - cardHeight - 12),
    );

    setCursorPos({ x: clampedX, y: clampedY });
  }

  function syncBadgeHoverState(activeId) {
    markerElementsRef.current.forEach((el, id) => {
      const isActive = id === activeId;
      el.classList.toggle("scale-115", isActive);
      el.classList.toggle("bg-[#D97706]", isActive);
      el.classList.toggle("text-white", isActive);
      el.classList.toggle("ring-4", isActive);
      el.classList.toggle("ring-[#F4B315]/50", isActive);
      el.classList.toggle("bg-[#F4B315]", !isActive);
      el.classList.toggle("text-[#1A141A]", !isActive);
    });
  }

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    if (typeof MapLibreMap.supported === "function" && !MapLibreMap.supported()) {
      setMapError("3D map requires WebGL, which is disabled or unsupported on this browser.");
      return;
    }

    let map;
    try {
      map = new MapLibreMap({
        container: mapContainerRef.current,
        style: "https://tiles.openfreemap.org/styles/positron",
        center: [121.0118, 14.6],
        zoom: 16.2,
        pitch: 50,
        bearing: -80,
        interactive: true,
      });
    } catch (err) {
      setMapError(err?.message || "Unable to initialize the 3D map.");
      return;
    }

    map.on("error", (e) => {
      const msg = e?.error?.message || "";
      if (msg && !map.getStyle()) {
        setMapError(`Map failed to load: ${msg}`);
      }
    });

    const handleResize = () => {
      if (mapRef.current) {
        mapRef.current.resize();
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined" && mapWrapperRef.current
        ? new ResizeObserver(() => handleResize())
        : null;

    if (resizeObserver && mapWrapperRef.current) {
      resizeObserver.observe(mapWrapperRef.current);
    }
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    map.on("load", () => {
      map.resize();

      const style = map.getStyle();
      const vectorSourceId = Object.keys(style.sources).find(
        (key) => style.sources[key].type === "vector",
      );

      const labelLayerId = style.layers.find(
        (layer) => layer.type === "symbol" && layer.layout?.["text-field"],
      )?.id;

      // Neutral 3D buildings across Sta. Mesa
      if (vectorSourceId) {
        map.addLayer(
          {
            id: "osm-3d-buildings",
            source: vectorSourceId,
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: 14,
            paint: {
              "fill-extrusion-color": "#a09e9b",
              "fill-extrusion-height": [
                "coalesce",
                ["get", "render_height"],
                ["get", "height"],
                14,
              ],
              "fill-extrusion-base": [
                "coalesce",
                ["get", "render_min_height"],
                ["get", "min_height"],
                0,
              ],
              "fill-extrusion-opacity": 0.92,
            },
          },
          labelLayerId,
        );
      }

      // Empty GeoJSON source populated with the REAL building geometries once tiles render
      map.addSource("hive-highlighted-buildings", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer(
        {
          id: "hive-highlighted-3d",
          source: "hive-highlighted-buildings",
          type: "fill-extrusion",
          paint: {
            "fill-extrusion-color": [
              "case",
              ["boolean", ["feature-state", "hover"], false],
              "#D97706",
              "#F4B315",
            ],
            "fill-extrusion-height": ["+", ["get", "height"], 0.4],
            "fill-extrusion-base": ["get", "base"],
            "fill-extrusion-opacity": 0.98,
          },
        },
        labelLayerId,
      );

      // Invisible generous hover hit-zones for street areas (Anonas St., Teresa St.)
      map.addSource("hive-street-hover-zones", {
        type: "geojson",
        data: buildStreetHoverZonesGeoJson(HIGHLIGHTED_BUILDINGS),
      });

      map.addLayer(
        {
          id: "hive-street-hover-layer",
          source: "hive-street-hover-zones",
          type: "fill",
          paint: {
            "fill-color": "#F4B315",
            "fill-opacity": 0,
          },
        },
        "hive-highlighted-3d",
      );

      const extractRealBuildingFootprints = () => {
        if (!map.getLayer("osm-3d-buildings")) return;

        const clonedFeatures = [];

        HIGHLIGHTED_BUILDINGS.filter((b) => b.isBuilding).forEach((b) => {
          const projected = map.project(b.coords);
          const r = 16;
          const box = [
            [projected.x - r, projected.y - r],
            [projected.x + r, projected.y + r],
          ];

          const hits = map.queryRenderedFeatures(box, {
            layers: ["osm-3d-buildings"],
          });

          if (!Array.isArray(hits) || hits.length === 0) return;

          let bestFeat = null;
          let bestScore = Infinity;

          for (const feat of hits) {
            if (!feat.geometry) continue;
            const centroid = getPolygonCentroid(feat.geometry);
            const pt = centroid ? map.project(centroid) : projected;
            const screenDist = Math.hypot(
              pt.x - projected.x,
              pt.y - projected.y,
            );
            if (screenDist < bestScore) {
              bestScore = screenDist;
              bestFeat = feat;
            }
          }

          if (bestFeat) {
            const props = bestFeat.properties || {};
            const height = Number(props.render_height ?? props.height ?? 14);
            const base = Number(props.render_min_height ?? props.min_height ?? 0);

            clonedFeatures.push({
              type: "Feature",
              id: b.id,
              properties: {
                id: b.id,
                initials: b.initials,
                label: b.label,
                filterValue: b.filterValue,
                tag: b.tag,
                description: b.description,
                height,
                base,
              },
              geometry: bestFeat.geometry,
            });
          }
        });

        const src = map.getSource("hive-highlighted-buildings");
        if (src && clonedFeatures.length > 0) {
          src.setData({
            type: "FeatureCollection",
            features: clonedFeatures,
          });
        }
      };

      map.on("idle", extractRealBuildingFootprints);

      let hoveredFeatureId = null;

      const clearHoverState = () => {
        if (hoveredFeatureId) {
          map.setFeatureState(
            { source: "hive-highlighted-buildings", id: hoveredFeatureId },
            { hover: false },
          );
          hoveredFeatureId = null;
        }
        syncBadgeHoverState(null);
        setHoveredInfo(null);
      };

      const scheduleClearHover = () => {
        if (hoverCloseTimerRef.current) {
          clearTimeout(hoverCloseTimerRef.current);
        }
        hoverCloseTimerRef.current = setTimeout(() => {
          clearHoverState();
        }, 120);
      };

      const setHoveredBuilding = (buildingObj, pointEvent = null) => {
        if (hoverCloseTimerRef.current) {
          clearTimeout(hoverCloseTimerRef.current);
          hoverCloseTimerRef.current = null;
        }

        const bldgId = buildingObj?.id || null;

        if (hoveredFeatureId && hoveredFeatureId !== bldgId) {
          map.setFeatureState(
            { source: "hive-highlighted-buildings", id: hoveredFeatureId },
            { hover: false },
          );
        }
        hoveredFeatureId = bldgId;
        if (hoveredFeatureId && buildingObj?.isBuilding) {
          map.setFeatureState(
            { source: "hive-highlighted-buildings", id: hoveredFeatureId },
            { hover: true },
          );
        }

        syncBadgeHoverState(hoveredFeatureId);

        if (buildingObj) {
          if (pointEvent?.originalEvent) {
            updateCursorPosition(
              pointEvent.originalEvent.clientX,
              pointEvent.originalEvent.clientY,
            );
          } else if (pointEvent?.clientX !== undefined) {
            updateCursorPosition(pointEvent.clientX, pointEvent.clientY);
          }

          setHoveredInfo({
            title: `${buildingObj.label} (${buildingObj.initials})`,
            tag: buildingObj.tag,
            description: buildingObj.description,
            amenities: buildingObj.amenities || [],
          });
        } else {
          clearHoverState();
        }
      };

      map.on("mousemove", "hive-highlighted-3d", (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const props = feature.properties || {};
        const match =
          HIGHLIGHTED_BUILDINGS.find((b) => b.id === props.id) || null;
        map.getCanvas().style.cursor = "pointer";
        setHoveredBuilding(match, e);
      });

      map.on("mouseleave", "hive-highlighted-3d", () => {
        map.getCanvas().style.cursor = "";
        scheduleClearHover();
      });

      map.on("mousemove", "hive-street-hover-layer", (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const props = feature.properties || {};
        const match =
          HIGHLIGHTED_BUILDINGS.find((b) => b.id === props.id) || null;
        map.getCanvas().style.cursor = "pointer";
        setHoveredBuilding(match, e);
      });

      map.on("mouseleave", "hive-street-hover-layer", () => {
        map.getCanvas().style.cursor = "";
        scheduleClearHover();
      });

      map.on("click", "hive-highlighted-3d", (e) => {
        const filterValue = e.features?.[0]?.properties?.filterValue;
        if (filterValue) {
          goToFilteredHives(filterValue);
        }
      });

      map.on("click", "hive-street-hover-layer", (e) => {
        const filterValue = e.features?.[0]?.properties?.filterValue;
        if (filterValue) {
          goToFilteredHives(filterValue);
        }
      });

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      markerElementsRef.current.clear();

      HIGHLIGHTED_BUILDINGS.forEach((b) => {
        const el = document.createElement("button");
        el.type = "button";
        el.title = `${b.label} (${b.initials})`;
        el.setAttribute("aria-label", `${b.label} — ${b.initials}`);
        el.textContent = b.initials;
        // Expanded invisible hit area (`before:-inset-3`) makes street pills much easier to catch with the cursor
        el.className =
          "relative cursor-pointer rounded-full border-2 border-[#70420F] bg-[#F4B315] px-2.5 py-0.5 font-barlow text-xs font-extrabold tracking-wide text-[#1A141A] shadow-md transition-all duration-150 before:absolute before:-inset-3 before:content-[''] hover:scale-115 hover:bg-[#D97706] hover:text-white";

        markerElementsRef.current.set(b.id, el);

        el.addEventListener("mouseenter", (e) => {
          setHoveredBuilding(b, e);
        });

        el.addEventListener("mousemove", (e) => {
          updateCursorPosition(e.clientX, e.clientY);
        });

        el.addEventListener("mouseleave", () => {
          scheduleClearHover();
        });

        el.addEventListener("click", (e) => {
          e.stopPropagation();
          goToFilteredHives(b.filterValue);
        });

        const marker = new Marker({ element: el })
          .setLngLat(b.coords)
          .addTo(map);

        markersRef.current.push(marker);
      });
    });

    mapRef.current = map;

    return () => {
      if (hoverCloseTimerRef.current) {
        clearTimeout(hoverCloseTimerRef.current);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      markerElementsRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="flex min-w-0 flex-1 flex-col lg:h-full lg:min-h-0 lg:overflow-hidden">
      <div className="hive-hex-header-band shrink-0 border-b border-[#3A2510]/12 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {HIGHLIGHTED_BUILDINGS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => goToFilteredHives(b.filterValue)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8E5915] bg-[#FFFCF5] px-3.5 py-1.5 text-xs font-bold text-[#1A141A] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-[#F4B315] active:translate-y-0"
            >
              <MapPin size={13} className="text-[#8E5915]" />
              <span>{b.initials}</span>
              <span className="text-[#5A5248]">·</span>
              <span>{b.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        ref={mapWrapperRef}
        className="relative min-h-[460px] w-full flex-1 bg-[#EAE7DC]"
      >
        <div
          ref={mapContainerRef}
          className="h-[460px] w-full sm:h-[520px] lg:h-full"
        />

        {mapError && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#FFFCF5]/95 p-6 text-center">
            <div className="max-w-sm rounded-2xl border border-[#D3AF85] bg-[#FFF8E6] p-4 shadow-md">
              <p className="font-barlow text-base font-extrabold text-[#382314]">
                Map unavailable on this device
              </p>
              <p className="mt-1 font-manrope text-xs text-[#5A5248]">
                {mapError} You can still tap any location pill above to filter
                listings directly.
              </p>
            </div>
          </div>
        )}

        {hoveredInfo && (
          <div
            style={{
              transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0)`,
            }}
            className="pointer-events-none absolute top-0 left-0 z-20 w-72 rounded-2xl border-2 border-[#D97706] bg-[#FFFCF5]/98 p-3.5 shadow-2xl backdrop-blur-xs transition-transform duration-75 ease-out"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-md bg-[#F4B315]/25 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#8E5915] uppercase">
                {hoveredInfo.tag}
              </span>
            </div>

            <h3 className="mt-1.5 font-barlow text-base font-extrabold text-[#1A141A]">
              {hoveredInfo.title}
            </h3>
            <p className="mt-0.5 text-[11px] leading-snug text-[#5A5248]">
              {hoveredInfo.description}
            </p>

            {hoveredInfo.amenities?.length > 0 && (
              <div className="mt-2.5 border-t border-[#3A2510]/10 pt-2">
                <p className="text-[10px] font-extrabold tracking-wider text-[#8E5915] uppercase">
                  Amenities
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {hoveredInfo.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="rounded-md border border-[#D3AF85]/70 bg-[#FFF8E6] px-2 py-0.5 text-[10px] font-semibold text-[#3A2510]"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}