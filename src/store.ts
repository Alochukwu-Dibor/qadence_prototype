import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { seed, type Allocation, type Audit, type Event, type Milestone, type Phase, type Project, type Squad, type Task, type User } from './data'

type Capabilities = { weekly: boolean; tasks: boolean; timeline: boolean; allocation: boolean }
type Store = {
  users: User[]; projects: Project[]; squads: Squad[]; tasks: Task[]; events: Event[];
  allocations: Allocation[]; audit: Audit[]; phases: Phase[]; milestones: Milestone[]; activeUserId: string; capabilities: Capabilities;
  defaultPeriod: 'week' | 'month'; timezone: string;
  setUser: (id: string) => void; setCapability: (key: keyof Capabilities, value: boolean) => void;
  setDefaultPeriod: (value: 'week' | 'month') => void; setProgress: (id: string, value: number) => void;
  saveAllocation: (user: string, percentages: Record<string, number>) => void;
  addEvent: (event: Omit<Event, 'id'>) => void; setRole: (id: string, role: User['role']) => void;
  toggleEligibility: (id: string) => void; saveSquad: (squad: Squad) => void; deleteSquad: (id: string) => void;
  reset: () => void;
}

const initial = () => ({
  users: structuredClone(seed.users), projects: structuredClone(seed.projects), squads: structuredClone(seed.squads),
  tasks: structuredClone(seed.tasks), events: structuredClone(seed.events), allocations: structuredClone(seed.allocations),
  audit: structuredClone(seed.audit), phases: structuredClone(seed.phases), milestones: structuredClone(seed.milestones), activeUserId: 'u1', capabilities: { weekly: true, tasks: true, timeline: true, allocation: true },
  defaultPeriod: 'week' as const, timezone: seed.timezone,
})

export const useDemo = create<Store>()(persist((set, get) => ({
  ...initial(),
  setUser: activeUserId => set({ activeUserId }),
  setCapability: (key, value) => set({ capabilities: { ...get().capabilities, [key]: value } }),
  setDefaultPeriod: defaultPeriod => set({ defaultPeriod }),
  setProgress: (id, actualProgress) => set({ projects: get().projects.map(p => p.id === id ? { ...p, actualProgress } : p) }),
  saveAllocation: (user, percentages) => {
    const previous = get().allocations.find(a => a.user === user && a.week === '2026-12-07')?.percentages ?? null
    const record = { user, week: '2026-12-07', percentages }
    set({
      allocations: [...get().allocations.filter(a => !(a.user === user && a.week === record.week)), record],
      audit: [...get().audit, { user, actor: get().activeUserId, week: record.week, timestamp: new Date().toISOString(), previous, new: percentages }],
    })
  },
  addEvent: event => set({ events: [...get().events, { ...event, id: `e${Date.now()}` }] }),
  setRole: (id, role) => set({ users: get().users.map(u => u.id === id ? { ...u, role } : u) }),
  toggleEligibility: id => set({ users: get().users.map(u => u.id === id ? { ...u, manualEligible: !u.manualEligible } : u) }),
  saveSquad: squad => set({ squads: [...get().squads.filter(s => s.id !== squad.id), squad] }),
  deleteSquad: id => set({ squads: get().squads.filter(s => s.id !== id) }),
  reset: () => set(initial()),
}), { name: 'qadence-reporting-demo-v2' }))
