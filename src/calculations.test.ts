import { describe, expect, it } from 'vitest'
import { allocationRows, intervals } from './calculations'
import { seed } from './data'

describe('reporting calculation fixtures', () => {
  it('excludes blocked time and retains Ready to Test', () => {
    const task = seed.tasks.find(t => t.id === 't1')!
    const values = intervals([task], seed.events).filter(i => i.actor === 'u3')
    expect(values.reduce((sum, item) => sum + item.hours, 0)).toBe(5)
    expect(values.some(item => item.status === 'Ready to Test')).toBe(true)
  })

  it('splits cross-project overlaps without renormalising project filters', () => {
    const rows = allocationRows(seed.users, seed.projects, seed.tasks, seed.events, seed.allocations)
    const emeka = rows.filter(row => row.user.id === 'u3')
    expect(emeka.find(row => row.project.id === 'p1')?.hours).toBe(7)
    expect(emeka.find(row => row.project.id === 'p2')?.hours).toBe(2)
    expect(emeka.find(row => row.project.id === 'p1')?.percentage).toBeCloseTo(77.7777, 3)
    expect(emeka.find(row => row.project.id === 'p2')?.percentage).toBeCloseTo(22.2222, 3)
  })

  it('uses complete manual submissions as the reporting source', () => {
    const rows = allocationRows(seed.users, seed.projects, seed.tasks, seed.events, seed.allocations)
    const ife = rows.filter(row => row.user.id === 'u5')
    expect(ife.map(row => row.percentage)).toEqual([50, 30, 20])
    expect(ife.map(row => row.hours)).toEqual([20, 12, 8])
    expect(ife.every(row => row.source === 'Manual')).toBe(true)
  })

  it('provides populated time data for every person', () => {
    const rows = allocationRows(seed.users, seed.projects, seed.tasks, seed.events, seed.allocations)
    expect(new Set(rows.map(row => row.user.id)).size).toBe(seed.users.length)
    expect(rows.every(row => row.hours !== null && row.percentage !== null)).toBe(true)
  })
})
