import type { Profile } from '../types'

export function completion(p: Profile) {
  const checks = [p.name, p.email, p.phone, p.city, p.headline, p.about, p.college, p.skills.length, p.interests.length]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}
