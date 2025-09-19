// src/components/MapView.tsx
import { useRef, useState } from 'react'
import Map, { Marker, Popup } from 'react-map-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useTouristLocations } from '../hooks/useTouristLocations'

export default function MapView() {
  const points = useTouristLocations()
  const [popup, setPopup] = useState<{ id: string; name: string; latitude: number; longitude: number; timestamp: Date | null } | null>(null)
  const mapToken = import.meta.env.VITE_MAPBOX_TOKEN || ''
  const mapRef = useRef<any>(null)

  return (
    <div className="relative w-full h-[680px] rounded overflow-hidden bg-black/10">
      {/* Controls */}
      <div className="absolute z-30 right-4 top-4 flex flex-col gap-2">
        <button
          onClick={() => {
            const map = mapRef.current?.getMap?.()
            if (map) {
              map.flyTo({ center: [80.1534, 12.8406], zoom: 15 })
            }
          }}
          className="px-3 py-2 bg-gray-900/80 text-white rounded shadow"
        >
          Center VIT
        </button>
        <div className="px-3 py-2 bg-gray-900/80 text-xs rounded text-gray-200 shadow">
          Tracked: <span className="font-semibold text-white">{points.length}</span>
        </div>
      </div>

      <Map
        ref={mapRef}
        initialViewState={{ longitude: 78.9629, latitude: 20.5937, zoom: 6 }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={mapToken}
        attributionControl={false}
      >
        {points.map(p => (
          <Marker key={p.id} longitude={p.longitude} latitude={p.latitude} anchor="bottom">
            <button
              onClick={(e) => { e.stopPropagation(); setPopup(p) }}
              className="w-4 h-4 rounded-full bg-emerald-400 ring-2 ring-black shadow"
              title={p.id}
            >
            </button>
          </Marker>
        ))}

        {popup && (
          <Popup
            longitude={popup.longitude}
            latitude={popup.latitude}
            anchor="top"
            closeOnClick={false}
            onClose={() => setPopup(null)}
          >
            <div className="text-xs">
              <div className="font-semibold text-black" >{popup.name} <br /> {popup.id}</div>
              <div className="text-black">{popup.timestamp ? popup.timestamp.toLocaleString() : 'No time'}</div>
              <a
                className="mt-2 inline-block px-2 py-1 bg-blue-600 text-white rounded"
                target="_blank"
                rel="noreferrer"
                href={`https://www.google.com/maps/search/?api=1&query=${popup.latitude},${popup.longitude}`}
              >Maps</a>
            </div>
          </Popup>
        )}
      </Map>
    </div>
  )
}
