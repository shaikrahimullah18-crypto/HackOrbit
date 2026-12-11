import { useSearchParams } from 'react-router'
import { DeveloperCommunity } from '../components/community/DeveloperCommunity'
import { PageHeader, Tabs } from '../components/ui'
import { DiscoveryPage } from './DiscoveryPage'

type Tab = 'listings' | 'community'

export function ConferencesPage() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') ?? 'listings') as Tab
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="Conferences" intro="Talks and workshops, plus a community board to meet other builders." />
      <Tabs
        label="Conference sections"
        value={tab}
        onChange={(id) => setParams(id === 'listings' ? {} : { tab: id })}
        tabs={[{ id: 'listings', label: 'Conferences' }, { id: 'community', label: 'Developer Community' }]}
      />
      {tab === 'community' ? <DeveloperCommunity /> : <DiscoveryPage type="conference" heading={false} />}
    </div>
  )
}
