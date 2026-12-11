// Orthographic globe. Only events with real coordinates are plotted.
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from 'd3-geo'
import { RotateCcw, RotateCw } from 'lucide-react'
import { useRef, useState, type PointerEvent } from 'react'
import { Link } from 'react-router'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'
import { pathFor, placeText } from '../../lib/format'
import type { Opportunity } from '../../types'

const topology = land as unknown as Topology<{ land: GeometryCollection }>
const landShape = feature(topology, topology.objects.land)

export default function Globe({ items }: { items: Opportunity[] }) {
  const [rotation, setRotation] = useState<[number, number]>([-70, -18])
  const [selected, setSelected] = useState<string>()
  const drag = useRef<{ x: number; y: number }>(null)

  const projection = geoOrthographic().rotate(rotation).translate([200, 200]).scale(190)
  const path = geoPath(projection)
  const placed = items.filter((o) => o.coords)
  const elsewhere = items.filter((o) => !o.coords)
  const centre: [number, number] = [-rotation[0], -rotation[1]]
  const active = placed.find((o) => o.id === selected)

  const turn = (dx: number, dy: number) => setRotation(([lon, lat]) => [lon + dx, Math.max(-60, Math.min(60, lat + dy))])
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    turn((e.clientX - drag.current.x) * 0.35, -(e.clientY - drag.current.y) * 0.35)
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const focus = (o: Opportunity) => {
    setSelected(o.id)
    if (o.coords) setRotation([-o.coords[0], -o.coords[1] * 0.7])
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="on-dark grid content-start gap-3 rounded-2xl bg-space-900 p-4 text-white">
        <svg
          viewBox="0 0 400 400"
          className="mx-auto w-full max-w-xl cursor-grab touch-none select-none active:cursor-grabbing"
          role="img"
          aria-label="Globe of in-person and hybrid events. Drag to rotate, or use the city list."
          onPointerDown={(e) => (drag.current = { x: e.clientX, y: e.clientY })}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
          onPointerLeave={() => (drag.current = null)}
        >
          <circle cx="200" cy="200" r="190" fill="#131f4f" stroke="#22d3ee" strokeOpacity="0.5" />
          <path d={path(geoGraticule10()) ?? ''} fill="none" stroke="#7f8fd6" strokeOpacity="0.2" />
          <path d={path(landShape) ?? ''} fill="#34448c" stroke="#8b9ae0" strokeWidth="0.6" />
          {placed.map((o) => {
            if (geoDistance(o.coords!, centre) > Math.PI / 2) return null
            const [x, y] = projection(o.coords!)!
            const on = o.id === selected
            return (
              <g key={o.id} onClick={() => setSelected(o.id)} className="cursor-pointer">
                <title>{`${o.title}, ${o.city}`}</title>
                <circle cx={x} cy={y} r={on ? 14 : 10} fill="#22d3ee" fillOpacity="0.25" />
                <circle cx={x} cy={y} r={on ? 7 : 5} fill={on ? '#fff' : '#22d3ee'} />
              </g>
            )
          })}
        </svg>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-[#c5cdea]" aria-live="polite">
            {active ? <><Link className="font-semibold text-cyan underline underline-offset-4" to={pathFor(active)}>{active.title}</Link>, {placeText(active)}</> : 'Select a point or a city from the list.'}
          </p>
          <div className="flex gap-2">
            <button className="btn btn-icon border border-space-700 hover:bg-space-700" onClick={() => turn(30, 0)} aria-label="Rotate globe west"><RotateCcw aria-hidden className="size-4" /></button>
            <button className="btn btn-icon border border-space-700 hover:bg-space-700" onClick={() => turn(-30, 0)} aria-label="Rotate globe east"><RotateCw aria-hidden className="size-4" /></button>
          </div>
        </div>
      </div>

      <div className="grid content-start gap-4">
        <section className="panel">
          <h3>On the map ({placed.length})</h3>
          <ul className="mt-2 max-h-72 overflow-y-auto">
            {placed.map((o) => (
              <li key={o.id}>
                <button className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-violet-soft aria-pressed:bg-violet-soft" aria-pressed={o.id === selected} onClick={() => focus(o)}>
                  <span className="block font-semibold">{o.title}</span>
                  <span className="text-muted">{placeText(o)}</span>
                </button>
              </li>
            ))}
            {!placed.length && <li className="py-2 text-sm text-muted">No venue-based events match.</li>}
          </ul>
        </section>
        <section className="panel">
          <h3>Online ({elsewhere.length})</h3>
          <ul className="mt-2 grid max-h-48 gap-2 overflow-y-auto text-sm">
            {elsewhere.map((o) => <li key={o.id}><Link className="link" to={pathFor(o)}>{o.title}</Link></li>)}
            {!elsewhere.length && <li className="text-muted">No online events match.</li>}
          </ul>
        </section>
      </div>
    </div>
  )
}
