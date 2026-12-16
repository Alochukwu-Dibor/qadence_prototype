export type Role = 'Super Admin' | 'Reviewer' | 'Contributor'
export type User = { id: string; name: string; role: Role; manualEligible: boolean }
export type Project = { id: string; name: string; start: string; target: string; actualProgress: number; members: string[] }
export type Squad = { id: string; project: string; name: string; members: string[] }
export type Task = { id: string; project: string; title: string; assignee: string; plannedWeek: string | null; initialStatus: string }
export type Event = { id: string; task: string; actor: string; previous: string; new: string; timestamp: string; source: 'Manual' | 'AI' }
export type Allocation = { user: string; week: string; percentages: Record<string, number>; totalHours?: number }
export type Audit = { user: string; actor: string; week: string; timestamp: string; previous: Record<string, number> | null; new: Record<string, number> }
export type Phase = { id: string; project: string; name: string; start: string | null; target: string | null }
export type Milestone = { id: string; project: string; name: string; target: string }

export const statuses = ['Not Started', 'In Progress', 'Ready to Test', 'In QA', 'Blocked', 'Completed']

export const seed = {
  timezone: 'Africa/Lagos',
  demoNow: '2026-12-11T18:00:00+01:00',
  users: [
    { id: 'u1', name: 'Ada Okafor', role: 'Super Admin', manualEligible: false },
    { id: 'u2', name: 'Tunde Bello', role: 'Reviewer', manualEligible: false },
    { id: 'u3', name: 'Emeka Obi', role: 'Contributor', manualEligible: false },
    { id: 'u4', name: 'Zainab Musa', role: 'Contributor', manualEligible: false },
    { id: 'u5', name: 'Ife Adeyemi', role: 'Contributor', manualEligible: true },
    { id: 'u6', name: 'David Eze', role: 'Contributor', manualEligible: false },
  ] as User[],
  projects: [
    { id: 'p1', name: 'Qadence', start: '2026-11-01', target: '2027-01-31', actualProgress: 45, members: ['u1','u2','u3','u4','u5','u6'] },
    { id: 'p2', name: 'Atlas', start: '2026-11-15', target: '2026-12-31', actualProgress: 65, members: ['u1','u2','u3','u5'] },
    { id: 'p3', name: 'Certus', start: '2026-12-01', target: '2027-01-15', actualProgress: 20, members: ['u1','u2','u5'] },
  ] as Project[],
  squads: [
    { id: 's1', project: 'p1', name: 'Engineering', members: ['u3','u4','u6'] },
    { id: 's2', project: 'p2', name: 'Delivery', members: ['u3','u5'] },
    { id: 's3', project: 'p3', name: 'Product', members: ['u5'] },
  ] as Squad[],
  tasks: [
    { id: 't1', project: 'p1', title: 'Reporting filters', assignee: 'u3', plannedWeek: '2026-12-07', initialStatus: 'Not Started' },
    { id: 't2', project: 'p2', title: 'Dashboard filters', assignee: 'u3', plannedWeek: '2026-12-07', initialStatus: 'Not Started' },
    { id: 't3', project: 'p1', title: 'Export validation', assignee: 'u3', plannedWeek: '2026-12-07', initialStatus: 'Not Started' },
    { id: 't4', project: 'p1', title: 'Activity log review', assignee: 'u4', plannedWeek: '2026-12-07', initialStatus: 'Not Started' },
    { id: 't5', project: 'p1', title: 'Historical report check', assignee: 'u3', plannedWeek: '2026-11-30', initialStatus: 'Not Started' },
    { id: 't6', project: 'p3', title: 'Content review', assignee: 'u5', plannedWeek: '2026-12-07', initialStatus: 'Not Started' },
    { id: 't7', project: 'p2', title: 'Demo status changes', assignee: 'u3', plannedWeek: null, initialStatus: 'Not Started' },
    { id: 't8', project: 'p1', title: 'Reporting governance review', assignee: 'u1', plannedWeek: null, initialStatus: 'Not Started' },
    { id: 't9', project: 'p2', title: 'Allocation quality review', assignee: 'u2', plannedWeek: null, initialStatus: 'Not Started' },
    { id: 't10', project: 'p1', title: 'Reporting data preparation', assignee: 'u6', plannedWeek: null, initialStatus: 'Not Started' },
  ] as Task[],
  events: [
    ['e12','t5','u3','Not Started','In Progress','2026-12-04T23:00:00+01:00','Manual'],
    ['e13','t5','u3','In Progress','Completed','2026-12-07T01:00:00+01:00','Manual'],
    ['e1','t1','u3','Not Started','In Progress','2026-12-07T09:00:00+01:00','Manual'],
    ['e2','t1','u3','In Progress','Blocked','2026-12-07T11:00:00+01:00','Manual'],
    ['e3','t1','u3','Blocked','In Progress','2026-12-07T12:00:00+01:00','AI'],
    ['e4','t1','u3','In Progress','Ready to Test','2026-12-07T14:00:00+01:00','AI'],
    ['e5','t1','u4','Ready to Test','In QA','2026-12-07T15:00:00+01:00','Manual'],
    ['e6','t1','u4','In QA','Completed','2026-12-07T16:00:00+01:00','Manual'],
    ['e7','t2','u3','Not Started','In Progress','2026-12-08T09:00:00+01:00','Manual'],
    ['e9','t3','u3','Not Started','In Progress','2026-12-08T10:00:00+01:00','Manual'],
    ['e8','t2','u3','In Progress','Completed','2026-12-08T12:00:00+01:00','Manual'],
    ['e10','t3','u3','In Progress','Completed','2026-12-08T12:00:00+01:00','Manual'],
    ['e14','t6','u5','Not Started','In Progress','2026-12-09T10:00:00+01:00','Manual'],
    ['e15','t6','u5','In Progress','Completed','2026-12-09T11:00:00+01:00','Manual'],
    ['e11','t4','u4','Not Started','In QA','2026-12-11T14:00:00+01:00','Manual'],
    ['e16','t8','u1','Not Started','In Progress','2026-12-09T09:00:00+01:00','Manual'],
    ['e17','t8','u1','In Progress','Completed','2026-12-09T13:00:00+01:00','Manual'],
    ['e18','t9','u2','Not Started','In Progress','2026-12-10T09:00:00+01:00','Manual'],
    ['e19','t9','u2','In Progress','Completed','2026-12-10T12:00:00+01:00','Manual'],
    ['e20','t10','u6','Not Started','In Progress','2026-12-11T09:00:00+01:00','Manual'],
    ['e21','t10','u6','In Progress','Completed','2026-12-11T12:00:00+01:00','Manual'],
  ].map(([id,task,actor,previous,newStatus,timestamp,source]) => ({ id, task, actor, previous, new: newStatus, timestamp, source } as Event)),
  allocations: [
    { user: 'u5', week: '2026-12-07', percentages: { p1: 50, p2: 30, p3: 20 }, totalHours: 40 },
    { user: 'u5', week: '2026-11-30', percentages: { p1: 40, p2: 40, p3: 20 }, totalHours: 40 },
  ] as Allocation[],
  audit: [{ user: 'u5', actor: 'u5', week: '2026-12-07', timestamp: '2026-12-11T15:00:00+01:00', previous: null, new: { p1: 50, p2: 30, p3: 20 } }] as Audit[],
  phases: [
    { id: 'ph1', project: 'p1', name: 'Reporting discovery', start: '2026-11-01', target: '2026-12-10' },
    { id: 'ph2', project: 'p1', name: 'Implementation', start: '2026-12-11', target: '2027-01-31' },
    { id: 'ph3', project: 'p1', name: 'Rollout', start: null, target: null },
    { id: 'ph4', project: 'p2', name: 'Prototype', start: '2026-11-15', target: '2026-12-31' },
  ] as Phase[],
  milestones: [{ id: 'mi1', project: 'p1', name: 'Prototype review', target: '2026-12-18' }] as Milestone[],
}
