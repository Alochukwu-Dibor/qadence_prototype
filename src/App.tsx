import { useMemo, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle, ArrowLeft, BarChart3, Bell, CalendarDays, Check, ChevronDown, ChevronRight,
  Clock3, Copy, Download, FileBarChart, Folder, Gauge, LayoutDashboard, ListChecks,
  Plus, RefreshCcw, Search, Settings, ShieldCheck, Sparkles, Trash2, Users, X
} from 'lucide-react'
import { useDemo } from './store'
import { allocationRows, currentStatus, type AllocationRow } from './calculations'
import { statuses, type Squad } from './data'

const cx = (...items: Array<string | false | undefined>) => items.filter(Boolean).join(' ')
const fmtHours = (v: number | null) => `${(v ?? 0).toFixed(2)}h`
const fmtPct = (v: number | null) => `${(v ?? 0).toFixed(2)}%`
type PersonAllocation = { user: AllocationRow['user']; rows: AllocationRow[]; totalHours: number; projectCount: number; coverage: number; source: string; quality?: string }

function Logo() {
  return <div className="brand"><span className="brand-mark"><i/><i/><i/></span><strong>Qadence</strong></div>
}

function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const active = location.pathname.startsWith('/reporting')
  const placeholder = (label: string) => window.alert(`${label} is outside this Reporting prototype.`)
  return <aside className="sidebar">
    <div><Logo/><button className="new-button" onClick={()=>navigate('/reporting/manual')}><Plus/> <span>New</span><kbd>⌘ K</kbd></button></div>
    <nav className="primary-nav" aria-label="Primary">
      <button onClick={()=>placeholder('Tasks')}><ListChecks/>Tasks</button>
      <button onClick={()=>placeholder('Dashboard')}><LayoutDashboard/>Dashboard</button>
      <button onClick={()=>placeholder('Notifications')}><Bell/>Notifications <span className="alert-dot"/></button>
      <div className="nav-label">YOUR WORKSPACE <ChevronDown/></div>
      <NavLink className={active ? 'active' : ''} to="/reporting"><FileBarChart/>Reporting</NavLink>
      <button onClick={()=>placeholder('Projects')}><Folder/>Projects</button>
      <button onClick={()=>placeholder('Cycles')}><RefreshCcw/>Cycles</button>
      <NavLink to="/settings/reporting"><Settings/>Settings</NavLink>
    </nav>
    <div className="sidebar-bottom"><button className="support">Support <span>◉</span></button><div className="profile"><span className="avatar">AO</span><div><strong>Prototype</strong><small>Reporting demo</small></div></div><small className="version">v0.1 · standalone prototype</small></div>
  </aside>
}

function DemoToolbar() {
  const { users, activeUserId, setUser, reset } = useDemo()
  const [open, setOpen] = useState(false)
  return <div className="demo-toolbar">
    <span className="demo-label">DEMO CONTROLS</span>
    <label><Users/><select value={activeUserId} onChange={e=>setUser(e.target.value)} aria-label="Switch demo user">{users.map(u=><option key={u.id} value={u.id}>{u.name} · {u.role}</option>)}</select></label>
    <button onClick={()=>setOpen(true)}><RefreshCcw/> Reset demo</button>
    {open && <Modal title="Reset all demo data?" onClose={()=>setOpen(false)}><p>This restores the original mock data and removes local changes.</p><div className="modal-actions"><button className="secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="danger" onClick={()=>{reset();setOpen(false)}}>Reset demo</button></div></Modal>}
  </div>
}

function Shell({ children }: {children: React.ReactNode}) { return <div className="app"><Sidebar/><main><DemoToolbar/>{children}</main></div> }

function PageHeader({ title, description, action }: {title:string;description:string;action?:React.ReactNode}) {
  return <header className="page-header"><div><h1>{title}</h1><span className="divider"/><p>{description}</p></div>{action}</header>
}

function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:React.ReactNode}) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><section className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={e=>e.stopPropagation()}><header><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X/></button></header>{children}</section></div>
}

function AccessDenied() { return <Shell><PageHeader title="Access denied" description="This demo role does not have permission to open this area."/><div className="empty"><ShieldCheck/><h2>Permission required</h2><p>Switch to the Super Admin or Reviewer in Demo Controls.</p><Link className="button" to="/reporting">Back to Reporting</Link></div></Shell> }

function ReportingHome() {
  const { capabilities, users, activeUserId } = useDemo(); const user=users.find(u=>u.id===activeUserId)!
  const cards = [
    ['weekly','Weekly Insights','A focused view of activity and momentum from the selected week.',Sparkles],
    ['allocation','Project Time Allocation','Understand how contributors distribute time across projects.',Clock3],
  ] as const
  return <Shell><PageHeader title="Reporting" description="Review weekly activity and project time in one place." action={user.role==='Super Admin'?<Link className="button secondary" to="/settings/reporting"><Settings/>Configure reports</Link>:undefined}/>
    <section className="intro"><div><span className="eyebrow">WORKSPACE REPORTS</span><h2>Clarity for every project.</h2><p>Explore consistent, locally simulated reporting data. Every report responds to the same tasks, events, people and project structure.</p></div><BarChart3/></section>
    <div className="report-grid">{cards.filter(([key])=>capabilities[key]).map(([key,title,desc,Icon])=><Link className="report-card" key={key} to={`/reporting/${key}`}><span className="report-icon"><Icon/></span><div><h3>{title}</h3><p>{desc}</p></div><ChevronRight/></Link>)}</div>
    {user.manualEligible && <Link className="manual-banner" to="/reporting/manual"><div><span className="eyebrow">ACTION REQUIRED</span><h3>Submit your weekly allocation</h3><p>Review the week of 7–11 December and confirm that your project split totals 100%.</p></div><span className="button">Open allocation</span></Link>}
  </Shell>
}

function Guard({capability,children}:{capability:keyof ReturnType<typeof useDemo.getState>['capabilities'];children:React.ReactNode}) {
  const enabled=useDemo(s=>s.capabilities[capability]); return enabled ? <>{children}</> : <Navigate to="/reporting" replace/>
}

function WeeklyInsights() {
  const {events,users,tasks,projects}=useDemo(); const [week,setWeek]=useState('2026-12-07')
  const weekEnd=new Date(`${week}T00:00:00+01:00`);weekEnd.setDate(weekEnd.getDate()+5)
  const visible=events.filter(e=>new Date(e.timestamp)>=new Date(`${week}T00:00:00+01:00`) && new Date(e.timestamp)<weekEnd)
  const completed=visible.filter(e=>e.new==='Completed').length; const contributors=new Set(visible.map(e=>e.actor)).size
  return <Shell><div className="weekly-hero"><Link to="/reporting" className="back"><ArrowLeft/>Reporting</Link><h1>THIS WEEK'S<br/>RECAP IS IN</h1><div className="hero-controls"><select value={week} onChange={e=>setWeek(e.target.value)}><option value="2026-12-07">Dec 07 – Dec 11, 2026</option><option value="2026-11-30">Nov 30 – Dec 04, 2026</option></select><span><Users/> {contributors} contributors</span><span>Your team moved work forward this week.</span></div></div>
    <div className="weekly-stats"><Metric value={String(new Set(visible.map(e=>tasks.find(t=>t.id===e.task)?.project)).size)} label="ACTIVE PROJECTS"/><Metric value={String(completed)} label="TASKS COMPLETED"/><Metric value={String(visible.filter(e=>e.previous==='Blocked').length)} label="TASKS UNBLOCKED"/><Metric value={visible.length?'14%':'0%'} label="ACTIVITY CHANGE"/></div>
    <section className="panel list-panel"><div className="section-title"><span>WEEKLY ACTIVITY</span><span>{visible.length} EVENTS</span></div>{visible.length ? visible.slice().reverse().map(e=>{const actor=users.find(u=>u.id===e.actor)!;const task=tasks.find(t=>t.id===e.task)!;const project=projects.find(p=>p.id===task.project)!;return <div className="activity-row" key={e.id}><span className="avatar small">{actor.name.split(' ').map(n=>n[0]).join('')}</span><div><strong>{actor.name}</strong> moved <b>{task.title}</b> to <span className="status-inline">{e.new}</span><small>{project.name} · {new Date(e.timestamp).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})} · {e.source}</small></div></div>}):<div className="empty compact">No events for this week.</div>}</section>
  </Shell>
}

function Metric({value,label,onClick,active}:{value:string;label:string;onClick?:()=>void;active?:boolean}) { return <button className={cx('metric',active&&'active')} onClick={onClick} disabled={!onClick}><strong>{value}</strong><span>{label}</span></button> }

function Filters({project,setProject,person,setPerson,squad,setSquad,lockPerson=false}:{project:string;setProject:(v:string)=>void;person:string;setPerson:(v:string)=>void;squad:string;setSquad:(v:string)=>void;lockPerson?:boolean}) {
  const {projects,users,squads}=useDemo(); return <div className="filter-bar"><label><Folder/><select value={project} onChange={e=>setProject(e.target.value)}><option value="">All projects</option>{projects.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label><Users/><select disabled={lockPerson} value={person} onChange={e=>setPerson(e.target.value)}><option value="">All people</option>{users.map(u=><option value={u.id} key={u.id}>{u.name}</option>)}</select></label><label><Gauge/><select value={squad} onChange={e=>setSquad(e.target.value)}><option value="">All Squads</option>{squads.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label>{(project||(!lockPerson&&person)||squad)&&<button onClick={()=>{setProject('');if(!lockPerson)setPerson('');setSquad('')}}><X/>Clear filters</button>}</div>
}

function Status({value}:{value:string}) { return <span className={cx('status',value.toLowerCase().replaceAll(' ','-'))}><span/>{value}</span> }

function AllocationReport() {
  const state=useDemo();const role=state.users.find(u=>u.id===state.activeUserId)?.role;const contributor=role==='Contributor';const [project,setProject]=useState('');const [person,setPerson]=useState(contributor?state.activeUserId:'');const [squad,setSquad]=useState('');const [detail,setDetail]=useState<PersonAllocation|null>(null);const [period,setPeriod]=useState<'week'|'month'|'custom'>('week')
  const all=useMemo(()=>allocationRows(state.users,state.projects,state.tasks,state.events,state.allocations,period==='month'?new Date('2026-12-01T00:00:00+01:00'):undefined,period==='month'?new Date('2027-01-01T00:00:00+01:00'):undefined),[state.users,state.projects,state.tasks,state.events,state.allocations,period]); const members=state.squads.find(s=>s.id===squad)?.members
  const scopedPerson=contributor?state.activeUserId:person;const rows=all.filter(r=>(!project||r.project.id===project)&&(!scopedPerson||r.user.id===scopedPerson)&&(!members||members.includes(r.user.id))).map(r=>period==='month'&&r.source==='Manual'?{...r,quality:'Partial month: missing submitted weeks'}:r)
  const people=Object.values(rows.reduce<Record<string,PersonAllocation>>((result,row)=>{const entry=result[row.user.id]??{user:row.user,rows:[],totalHours:0,projectCount:0,coverage:0,source:'',quality:undefined};entry.rows.push(row);entry.totalHours+=row.hours??0;entry.projectCount=new Set(entry.rows.map(item=>item.project.id)).size;entry.coverage=entry.rows.reduce((sum,item)=>sum+(item.percentage??0),0);entry.source=[...new Set(entry.rows.map(item=>item.source))].join(' + ');entry.quality=entry.rows.find(item=>item.quality)?.quality;result[row.user.id]=entry;return result},{})).sort((a,b)=>a.user.name.localeCompare(b.user.name))
  const exportRows=rows.map(r=>({Person:r.user.name,Project:r.project.name,Squad:state.squads.filter(s=>s.members.includes(r.user.id)).map(s=>s.name).join(', '),Period:period==='month'?'December 2026':'7–11 Dec 2026',Source:r.source,Percentage:r.percentage??0,Hours:r.hours??0,Quality:r.quality??'Valid'}))
  const download=(blob:Blob,name:string)=>{const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
  const exportFile=async(type:'csv'|'xlsx')=>{
    const headers=Object.keys(exportRows[0]??{Person:'',Project:'',Squad:'',Period:'',Source:'',Percentage:'',Hours:'',Quality:''});const data=[headers,...exportRows.map(row=>headers.map(key=>String(row[key as keyof typeof row]??'')))]
    if(type==='csv'){const csv=data.map(row=>row.map(value=>`"${value.replaceAll('"','""')}"`).join(',')).join('\n');download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'qadence-allocation-2026-12-07.csv');return}
    const JSZip=(await import('jszip')).default;const zip=new JSZip();const xml=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');const column=(index:number)=>String.fromCharCode(65+index)
    const sheet=data.map((row,rowIndex)=>`<row r="${rowIndex+1}">${row.map((value,colIndex)=>`<c r="${column(colIndex)}${rowIndex+1}" t="inlineStr"><is><t>${xml(value)}</t></is></c>`).join('')}</row>`).join('')
    zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')
    zip.folder('_rels')!.file('.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    zip.folder('xl')!.file('workbook.xml','<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Allocation" sheetId="1" r:id="rId1"/></sheets></workbook>')
    zip.folder('xl')!.folder('_rels')!.file('workbook.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')
    zip.folder('xl')!.folder('worksheets')!.file('sheet1.xml',`<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>`)
    download(await zip.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),'qadence-allocation-2026-12-07.xlsx')
  }
  return <Shell><PageHeader title="Project Time Allocation" description="Review each person's total time, then open their project breakdown." action={<div className="actions"><button onClick={()=>exportFile('csv')}><Download/>CSV</button><button onClick={()=>exportFile('xlsx')}><Download/>Excel</button></div>}/><div className="period-bar"><button className={period==='week'?'active':''} onClick={()=>setPeriod('week')}><CalendarDays/>Week · 07–11 Dec 2026</button><button className={period==='month'?'active':''} onClick={()=>setPeriod('month')}>December 2026</button><button className={period==='custom'?'active':''} onClick={()=>setPeriod('custom')}>Custom · 07–11 Dec</button></div>{period==='month'&&<div className="notice"><AlertTriangle/><span>Monthly manual results use complete submitted weeks and their submitted 40-hour totals. Missing December weeks remain clearly flagged.</span></div>}<Filters {...{project,setProject,person:contributor?state.activeUserId:person,setPerson,squad,setSquad}} lockPerson={contributor}/><div className="report-tools"><strong>{people.length} {people.length===1?'person':'people'}</strong><div className="legend"><span><i className="green"/>Valid</span><span><i className="amber"/>Review</span><span>Click a name to see their projects and time</span></div></div>
    <section className="panel table-wrap"><table><thead><tr><th>Person</th><th>Projects</th><th>Total time</th><th>Allocation</th><th>Source</th><th>Quality</th><th/></tr></thead><tbody>{people.map(item=><tr key={item.user.id}><td><button className="person-name-button" onClick={()=>setDetail(item)}>{item.user.name}</button></td><td>{item.projectCount} {item.projectCount===1?'project':'projects'}</td><td><strong>{fmtHours(item.totalHours)}</strong></td><td><div className="allocation"><span style={{width:`${Math.min(100,item.coverage)}%`}}/>{fmtPct(item.coverage)}</div></td><td><span className="source">{item.source}</span></td><td>{item.quality?<span className="quality"><AlertTriangle/>{item.quality}</span>:<span className="valid"><Check/>Valid</span>}</td><td><button className="icon-button" aria-label={`View ${item.user.name}`} onClick={()=>setDetail(item)}><ChevronRight/></button></td></tr>)}</tbody></table></section>
    {detail&&<AllocationDrawer person={detail} period={period} onClose={()=>setDetail(null)}/>}</Shell>
}

function AllocationDrawer({person,period,onClose}:{person:PersonAllocation;period:'week'|'month'|'custom';onClose:()=>void}) {
  return <div className="drawer-backdrop" onMouseDown={onClose}><aside className="drawer" onMouseDown={e=>e.stopPropagation()}><header><div><span className="eyebrow">PERSON ALLOCATION</span><h2>{person.user.name}</h2><p>{period==='month'?'December 2026':'7–11 December 2026'}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X/></button></header><div className="drawer-summary"><Metric value={fmtHours(person.totalHours)} label="TOTAL TIME"/><Metric value={String(person.projectCount)} label="PROJECTS"/><Metric value={fmtPct(person.coverage)} label="ALLOCATED"/></div><h3>Projects and time spent</h3><section className="panel table-wrap"><table className="drawer-project-table"><thead><tr><th>Project</th><th>Time spent</th><th>Allocation</th><th>Source</th><th>Quality</th></tr></thead><tbody>{person.rows.map(row=><tr key={`${person.user.id}-${row.project.id}`}><td><strong>{row.project.name}</strong></td><td>{fmtHours(row.hours)}</td><td>{fmtPct(row.percentage)}</td><td><span className="source">{row.source}</span></td><td>{row.quality?<span className="quality"><AlertTriangle/>{row.quality}</span>:<span className="valid"><Check/>Valid</span>}</td></tr>)}</tbody></table></section></aside></div>
}

function ManualAllocation() {
  const {users,projects,activeUserId,allocations,audit,saveAllocation}=useDemo();const user=users.find(u=>u.id===activeUserId)!;const existing=allocations.find(a=>a.user===user.id&&a.week==='2026-12-07');const [values,setValues]=useState<Record<string,number>>(existing?.percentages??{});const [saved,setSaved]=useState(false)
  if(!user.manualEligible)return <AccessDenied/>;const total=Object.values(values).reduce((a,b)=>a+(Number(b)||0),0);const valid=total===100&&Object.values(values).every(v=>v>=0&&v<=100)
  return <Shell><PageHeader title="Manual Allocation" description="Confirm how your project time was distributed for the selected week."/><div className="manual-layout"><section className="panel manual-form"><div className="form-heading"><div><span className="eyebrow">07–11 DECEMBER 2026</span><h2>{user.name}</h2></div><div className={cx('total-ring',valid&&'valid')}>{total}<small>%</small></div></div>{projects.filter(p=>p.members.includes(user.id)).map(p=><label className="allocation-input" key={p.id}><span><Folder/>{p.name}</span><span><input type="number" min="0" max="100" value={values[p.id]??''} onChange={e=>{setSaved(false);setValues({...values,[p.id]:Number(e.target.value)})}}/>%</span></label>)}<div className={cx('validation',valid?'success':'error')}>{valid?<><Check/>Ready to save</>:<><AlertTriangle/>Allocation must total exactly 100%</>}</div><button className="button primary full" disabled={!valid} onClick={()=>{saveAllocation(user.id,values);setSaved(true)}}>{saved?<><Check/>Saved and report updated</>:'Save allocation'}</button></section><aside className="panel history"><span className="eyebrow">AUDIT HISTORY</span><h2>Submission changes</h2>{audit.filter(a=>a.user===user.id).slice().reverse().map((a,i)=><div className="audit" key={i}><span className="timeline-dot"/><div><strong>{new Date(a.timestamp).toLocaleString()}</strong><p>{Object.entries(a.new).map(([id,v])=>`${projects.find(p=>p.id===id)?.name} ${v}%`).join(' · ')}</p><small>Changed by {users.find(u=>u.id===a.actor)?.name}</small></div></div>)}</aside></div></Shell>
}

function ReportingSettings() {
  const {users,activeUserId,capabilities,setCapability,defaultPeriod,setDefaultPeriod,toggleEligibility}=useDemo();if(users.find(u=>u.id===activeUserId)?.role!=='Super Admin')return <AccessDenied/>
  return <Shell><PageHeader title="Reporting Settings" description="Configure simulated report availability, periods and contributor eligibility."/><div className="settings-grid"><section className="panel settings-card"><span className="eyebrow">REPORT AVAILABILITY</span><h2>Enabled reports</h2>{Object.entries(capabilities).map(([k,v])=><label className="toggle-row" key={k}><span><strong>{({weekly:'Weekly Insights',allocation:'Project Time Allocation'} as Record<string,string>)[k]}</strong><small>Controls navigation and direct route access</small></span><input type="checkbox" checked={v} onChange={e=>setCapability(k as keyof typeof capabilities,e.target.checked)}/></label>)}</section><section className="panel settings-card"><span className="eyebrow">DEFAULT PERIOD</span><h2>Report behaviour</h2><label className="field">Default view<select value={defaultPeriod} onChange={e=>setDefaultPeriod(e.target.value as 'week'|'month')}><option value="week">Week</option><option value="month">Month</option></select></label><label className="field">Timezone<input disabled value="Africa/Lagos (WAT)"/></label><div className="notice"><AlertTriangle/><span>Timezone and calculation assumptions are fixed for this demonstration.</span></div></section><section className="panel settings-card wide"><span className="eyebrow">MANUAL ELIGIBILITY</span><h2>Eligible contributors</h2>{users.filter(u=>u.role==='Contributor').map(u=><label className="toggle-row" key={u.id}><span><strong>{u.name}</strong><small>{u.manualEligible?'Can submit manual allocation':'Automatic allocation only'}</small></span><input type="checkbox" checked={u.manualEligible} onChange={()=>toggleEligibility(u.id)}/></label>)}</section></div><div className="settings-links"><Link className="button secondary" to="/settings/members"><Users/>Manage roles</Link><Link className="button secondary" to="/settings/external-access"><Sparkles/>External Access simulation</Link></div></Shell>
}

function MembersSettings() {
  const {users,activeUserId,setRole}=useDemo();if(users.find(u=>u.id===activeUserId)?.role!=='Super Admin')return <AccessDenied/>
  return <Shell><PageHeader title="Members & Roles" description="Simulate reporting roles and verify permission changes."/><section className="panel table-wrap"><table><thead><tr><th>Member</th><th>Reporting role</th><th>Manual eligibility</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td><strong>{u.name}</strong></td><td><select value={u.role} onChange={e=>setRole(u.id,e.target.value as typeof u.role)}><option>Super Admin</option><option>Reviewer</option><option>Contributor</option></select></td><td>{u.manualEligible?'Eligible':'Not eligible'}</td></tr>)}</tbody></table></section></Shell>
}

function SquadsPage() {
  const {id='p1'}=useParams();const {projects,squads,users,activeUserId,saveSquad,deleteSquad}=useDemo();const project=projects.find(p=>p.id===id)??projects[0];const canEdit=users.find(u=>u.id===activeUserId)?.role==='Super Admin';const [editing,setEditing]=useState<Squad|null>(null)
  return <Shell><PageHeader title={`${project.name} Squads`} description="Organise current project members for allocation filtering." action={canEdit?<button className="button" onClick={()=>setEditing({id:`s${Date.now()}`,project:project.id,name:'',members:[]})}><Plus/>New Squad</button>:undefined}/><div className="notice"><AlertTriangle/><span>Reports use current Squad membership. Historical membership treatment is not yet confirmed.</span></div><div className="squad-grid">{squads.filter(s=>s.project===project.id).map(s=><section className="panel squad-card" key={s.id}><header><div><span className="eyebrow">{project.name}</span><h2>{s.name}</h2></div><Users/></header><div className="member-stack">{s.members.map(id=><span key={id} className="member-pill"><span className="avatar small">{users.find(u=>u.id===id)?.name.slice(0,2)}</span>{users.find(u=>u.id===id)?.name}</span>)}</div>{canEdit&&<div className="card-actions"><button onClick={()=>setEditing(s)}>Edit</button><button className="danger-text" onClick={()=>window.confirm(`Delete ${s.name}? Project membership and tasks will be retained.`)&&deleteSquad(s.id)}><Trash2/>Delete</button></div>}</section>)}</div>{editing&&<SquadModal squad={editing} projectMembers={project.members} onClose={()=>setEditing(null)} onSave={s=>{saveSquad(s);setEditing(null)}}/>}</Shell>
}

function SquadModal({squad,projectMembers,onClose,onSave}:{squad:Squad;projectMembers:string[];onClose:()=>void;onSave:(s:Squad)=>void}) {const users=useDemo(s=>s.users);const [name,setName]=useState(squad.name);const [members,setMembers]=useState(squad.members);return <Modal title={squad.name?'Edit Squad':'Create Squad'} onClose={onClose}><label className="field">Squad name<input autoFocus value={name} onChange={e=>setName(e.target.value)}/></label><div className="checkbox-list">{users.filter(u=>projectMembers.includes(u.id)).map(u=><label key={u.id}><input type="checkbox" checked={members.includes(u.id)} onChange={e=>setMembers(e.target.checked?[...members,u.id]:members.filter(x=>x!==u.id))}/>{u.name}</label>)}</div><div className="modal-actions"><button className="secondary" onClick={onClose}>Cancel</button><button className="button" disabled={!name.trim()} onClick={()=>onSave({...squad,name:name.trim(),members})}>Save Squad</button></div></Modal>}

function TaskDetails() {
  const {id='t1'}=useParams();const {tasks,events,projects,users,activeUserId,addEvent}=useDemo();const task=tasks.find(t=>t.id===id)??tasks[0];const list=events.filter(e=>e.task===task.id).sort((a,b)=>+new Date(b.timestamp)-+new Date(a.timestamp));const status=currentStatus(task,events);const [next,setNext]=useState(status==='Not Started'?'In Progress':'Completed');const [time,setTime]=useState('2026-12-10T09:00');const [source,setSource]=useState<'Manual'|'AI'>('Manual');const [error,setError]=useState('')
  const submit=()=>{const when=new Date(`${time}:00+01:00`);const last=list[0];if(last&&+when<=+new Date(last.timestamp)){setError('Timestamp must be later than the most recent task event.');return}if(next===status){setError('Choose a different status.');return}addEvent({task:task.id,actor:activeUserId,previous:status,new:next,timestamp:when.toISOString(),source});setError('')}
  return <Shell><PageHeader title={task.title} description={`${projects.find(p=>p.id===task.project)?.name} · Task detail simulation`} action={<Status value={status}/>}/><div className="task-layout"><section className="panel task-form"><span className="eyebrow">SIMULATE STATUS UPDATE</span><h2>Move this task</h2><label className="field">New status<select value={next} onChange={e=>setNext(e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label className="field">Demo timestamp<input type="datetime-local" value={time} onChange={e=>setTime(e.target.value)}/></label><div className="segmented"><button className={source==='Manual'?'active':''} onClick={()=>setSource('Manual')}>Manual</button><button className={source==='AI'?'active':''} onClick={()=>setSource('AI')}><Sparkles/>AI action</button></div>{error&&<div className="validation error"><AlertTriangle/>{error}</div>}<button className="button primary full" onClick={submit}>Append event and recalculate</button></section><section className="panel activity-log"><span className="eyebrow">ACTIVITY LOG</span><h2>{list.length} status events</h2>{list.map(e=><div className="event" key={e.id}><span className="timeline-dot"/><div><strong>{users.find(u=>u.id===e.actor)?.name}</strong><p>{e.previous} → <b>{e.new}</b></p><small>{new Date(e.timestamp).toLocaleString()} · {e.source}</small></div></div>)}</section></div></Shell>
}

function ExternalAccess() {
  const {users,projects,allocations}=useDemo();const [copied,setCopied]=useState(false);const instructions=`When work begins, identify the relevant Qadence task and move it to an active status. Use Blocked when work pauses, resume with a valid active status, and use Completed only when finished. Ask when the task is ambiguous and respect the user's permissions.`;const payload=allocations.map(a=>({person:users.find(u=>u.id===a.user)?.name,period:a.week,allocations:Object.entries(a.percentages).map(([id,percentage])=>({project:projects.find(p=>p.id===id)?.name,percentage}))}))
  return <Shell><PageHeader title="External Access" description="Preview AI skill guidance and an allocation payload without making network calls."/><div className="external-grid"><section className="panel skill-card"><Sparkles/><span className="eyebrow">AI SKILL INSTRUCTIONS</span><h2>Keep Qadence statuses aligned with work</h2><p>{instructions}</p><button className="button" onClick={()=>navigator.clipboard.writeText(instructions).then(()=>setCopied(true))}><Copy/>{copied?'Copied':'Copy instructions'}</button></section><section className="panel payload"><div className="section-title"><span>SIMULATED PAYLOAD</span><span>NO LIVE CONNECTION</span></div><pre>{JSON.stringify(payload,null,2)}</pre></section></div></Shell>
}

function NotFound(){return <Shell><div className="empty"><Search/><h1>Page not found</h1><Link className="button" to="/reporting">Return to Reporting</Link></div></Shell>}

export default function App() { return <Routes><Route path="/" element={<Navigate to="/reporting" replace/>}/><Route path="/reporting" element={<ReportingHome/>}/><Route path="/reporting/weekly" element={<Guard capability="weekly"><WeeklyInsights/></Guard>}/><Route path="/reporting/allocation" element={<Guard capability="allocation"><AllocationReport/></Guard>}/><Route path="/reporting/manual" element={<ManualAllocation/>}/><Route path="/settings/reporting" element={<ReportingSettings/>}/><Route path="/settings/members" element={<MembersSettings/>}/><Route path="/settings/external-access" element={<ExternalAccess/>}/><Route path="/projects/:id/squads" element={<SquadsPage/>}/><Route path="/tasks/:id" element={<TaskDetails/>}/><Route path="*" element={<NotFound/>}/></Routes> }
