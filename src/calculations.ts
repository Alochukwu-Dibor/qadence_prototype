import type { Event, Project, Task, User } from './data'

const inactive = new Set(['Not Started', 'Blocked', 'Completed'])
export type Interval = { task: string; project: string; actor: string; start: Date; end: Date; hours: number; status: string; source: string }

export function currentStatus(task: Task, events: Event[]) {
  return events.filter(e => e.task === task.id).sort((a,b) => +new Date(a.timestamp) - +new Date(b.timestamp)).at(-1)?.new ?? task.initialStatus
}

export function intervals(tasks: Task[], events: Event[], start = new Date('2026-12-07T00:00:00+01:00'), end = new Date('2026-12-12T00:00:00+01:00')) {
  const result: Interval[] = []
  for (const task of tasks) {
    const list = events.filter(e => e.task === task.id).sort((a,b) => +new Date(a.timestamp) - +new Date(b.timestamp))
    list.forEach((entry, index) => {
      if (inactive.has(entry.new)) return
      const next = list[index + 1]
      if (!next) return
      const a = new Date(Math.max(+new Date(entry.timestamp), +start))
      const b = new Date(Math.min(+new Date(next.timestamp), +end))
      if (+b > +a) result.push({ task: task.id, project: task.project, actor: entry.actor, start: a, end: b, hours: (+b - +a) / 36e5, status: entry.new, source: entry.source })
    })
  }
  return result
}

export type AllocationRow = { user: User; project: Project; hours: number | null; percentage: number | null; source: 'Automatic' | 'Manual'; quality?: string }

export function allocationRows(users: User[], projects: Project[], tasks: Task[], events: Event[], manual: {user:string;week:string;percentages:Record<string,number>}[], start = new Date('2026-12-07T00:00:00+01:00'), end = new Date('2026-12-12T00:00:00+01:00')) {
  const ints = intervals(tasks, events, start, end)
  const rows: AllocationRow[] = []
  for (const user of users) {
    const submissions = manual.filter(a => { const weekStart=new Date(`${a.week}T00:00:00+01:00`);const weekEnd=new Date(weekStart);weekEnd.setDate(weekEnd.getDate()+5);return a.user===user.id&&weekStart>=start&&weekEnd<=end })
    if (submissions.length) {
      const projectIds=[...new Set(submissions.flatMap(s=>Object.keys(s.percentages)))]
      projectIds.forEach(projectId => { const percentage=submissions.reduce((sum,s)=>sum+(s.percentages[projectId]??0),0)/submissions.length;rows.push({ user, project: projects.find(p => p.id === projectId)!, hours: null, percentage, source: 'Manual' }) })
      continue
    }
    const own = ints.filter(i => i.actor === user.id)
    const boundaries = [...new Set(own.flatMap(i => [+i.start,+i.end]))].sort((a,b)=>a-b)
    const projectMs: Record<string,number> = {}
    for (let i=0;i<boundaries.length-1;i++) {
      const a=boundaries[i], b=boundaries[i+1]
      const activeProjects=[...new Set(own.filter(x=>+x.start<=a && +x.end>=b).map(x=>x.project))]
      activeProjects.forEach(p => projectMs[p]=(projectMs[p]??0)+(b-a)/activeProjects.length)
    }
    const total = Object.values(projectMs).reduce((a,b)=>a+b,0)
    const openProjects = tasks.filter(task => {
      const list=events.filter(e=>e.task===task.id).sort((a,b)=>+new Date(a.timestamp)-+new Date(b.timestamp));const last=list.at(-1)
      return last?.actor===user.id && !inactive.has(last.new)
    }).map(task=>task.project)
    Object.entries(projectMs).forEach(([projectId, ms]) => rows.push({ user, project: projects.find(p=>p.id===projectId)!, hours: ms/36e5, percentage: total ? ms/total*100 : null, source: 'Automatic', quality: openProjects.includes(projectId)?'Open interval excluded':undefined }))
    if (!total) rows.push({ user, project: projects.find(p=>p.id===(openProjects[0]??projects[0].id))!, hours: null, percentage: null, source: 'Automatic', quality: openProjects.length?'Open interval excluded':'No reliable activity' })
  }
  return rows
}

export function taskMetrics(tasks: Task[], events: Event[]) {
  const cohort = tasks.filter(t => t.plannedWeek === '2026-12-07')
  const completed = cohort.filter(t => events.some(e => e.task === t.id && e.new === 'Completed' && new Date(e.timestamp) < new Date('2026-12-12T00:00:00+01:00')))
  const activity = tasks.filter(t => t.plannedWeek !== '2026-12-07' && events.some(e => e.task === t.id && e.new === 'Completed' && new Date(e.timestamp) >= new Date('2026-12-07T00:00:00+01:00')))
  return { planned: cohort.length, completed: completed.length, outstanding: cohort.length-completed.length, rate: completed.length/cohort.length*100, activity: activity.length }
}

export function expectedProgress(project: Project, now = new Date('2026-12-11T18:00:00+01:00')) {
  const start=+new Date(project.start), end=+new Date(project.target)
  return Math.max(0,Math.min(100,(+now-start)/(end-start)*100))
}
