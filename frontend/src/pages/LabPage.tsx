import { ProjectLab } from '../components/community/ProjectLab'
import { PageHeader } from '../components/ui'

export function LabPage() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="AI Lab Project" intro="Describe your idea and get a staged plan, a task checklist and a place to ask follow-up questions." />
      <ProjectLab />
    </div>
  )
}
