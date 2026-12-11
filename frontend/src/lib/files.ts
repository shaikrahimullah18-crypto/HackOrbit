import type { Certificate, Opportunity } from '../types'
import { formatDate } from './format'

function download(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

const stamp = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const escapeIcs = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n')
const escapeXml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

export function addToCalendar(o: Opportunity) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HackOrbit//Demo//EN', 'BEGIN:VEVENT',
    `UID:${o.id}@hackorbit.test`, `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(o.startDate)}`, `DTEND:${stamp(o.endDate)}`,
    `SUMMARY:${escapeIcs(o.title)}`, `LOCATION:${escapeIcs(o.mode === 'online' ? 'Online' : `${o.venue}, ${o.city}`)}`, `DESCRIPTION:${escapeIcs(`Demo event. ${o.summary}`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ]
  download(`${o.id}.ics`, 'text/calendar', lines.join('\r\n'))
}

export function certificateSvg(c: Certificate, holder: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" font-family="Segoe UI, sans-serif">
<rect width="800" height="560" fill="#0b1437"/>
<g fill="none" stroke="#22d3ee" stroke-opacity=".35"><ellipse cx="680" cy="100" rx="230" ry="90" transform="rotate(-24 680 100)"/><ellipse cx="680" cy="100" rx="150" ry="58" transform="rotate(-24 680 100)"/></g>
<text x="60" y="90" fill="#22d3ee" font-size="24" font-weight="700">HackOrbit</text>
<text x="60" y="200" fill="#c5cdea" font-size="18">Certificate presented to</text>
<text x="60" y="256" fill="#fff" font-size="46" font-weight="700">${escapeXml(holder)}</text>
<text x="60" y="320" fill="#fff" font-size="24">${escapeXml(c.title)}</text>
<text x="60" y="356" fill="#c5cdea" font-size="18">Issued by ${escapeXml(c.issuer)} on ${formatDate(c.issuedAt)}</text>
<text x="60" y="490" fill="#c5cdea" font-size="14">Credential ${c.credential} · Demo certificate, not a real credential</text>
</svg>`
}

export const downloadCertificate = (c: Certificate, holder: string) =>
  download(`${c.credential}.svg`, 'image/svg+xml', certificateSvg(c, holder))
