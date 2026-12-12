import React, { useState } from 'react'
import {
  Wrench, Calendar, Plus, Edit, Trash2, CheckCircle,
  Clock, AlertTriangle, ChevronDown, X, Save, Info
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { format, parseISO, isAfter } from 'date-fns'
import './MaintenancePlanner.css'

const STATUS_CONFIG = {
  scheduled: { badge: 'badge-blue', label: 'Scheduled' },
  'in-progress': { badge: 'badge-orange', label: 'In Progress' },
  completed: { badge: 'badge-green', label: 'Completed' },
  overdue: { badge: 'badge-red', label: 'Overdue' },
}

const PRIORITY_CONFIG = {
  high: { badge: 'badge-red', label: 'High' },
  medium: { badge: 'badge-orange', label: 'Medium' },
  low: { badge: 'badge-blue', label: 'Low' },
}

const TYPE_OPTS = ['preventive', 'calibration', 'installation', 'corrective', 'inspection']
const PRIORITY_OPTS = ['high', 'medium', 'low']

function TaskModal({ task, onClose, onSave, currentMachine }) {
  const isNew = !task?.id
  const [form, setForm] = useState(task || {
    title: '',
    description: '',
    machine: currentMachine.id,
    machineName: currentMachine.name,
    scheduledDate: format(new Date(), 'yyyy-MM-dd'),
    type: 'preventive',
    priority: 'medium',
    status: 'scheduled',
    technician: '',
    estimatedDuration: '',
    tasks: [],
    remarks: '',
  })
  const [taskInput, setTaskInput] = useState('')

  function addSubtask() {
    if (!taskInput.trim()) return
    setForm(f => ({ ...f, tasks: [...(f.tasks || []), taskInput.trim()] }))
    setTaskInput('')
  }

  function removeSubtask(i) {
    setForm(f => ({ ...f, tasks: f.tasks.filter((_, idx) => idx !== i) }))
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isNew ? 'Add Maintenance Task' : 'Edit Task'}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="form-group">
          <label className="label">Title *</label>
          <input className="input" placeholder="Task title" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
        </div>
        <div className="form-group">
          <label className="label">Description</label>
          <textarea className="textarea" rows={2} placeholder="Describe the maintenance task"
            value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label className="label">Type</label>
            <select className="select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {TYPE_OPTS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="label">Priority</label>
            <select className="select" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
              {PRIORITY_OPTS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div className="grid-2">
          <div className="form-group">
            <label className="label">Scheduled Date *</label>
            <input className="input" type="date" value={form.scheduledDate}
              onChange={e => setForm(f => ({ ...f, scheduledDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="label">Technician</label>
            <input className="input" placeholder="Technician name" value={form.technician}
              onChange={e => setForm(f => ({ ...f, technician: e.target.value }))} />
          </div>
        </div>
        <div className="form-group">
          <label className="label">Estimated Duration</label>
          <input className="input" placeholder="e.g. 2 hours" value={form.estimatedDuration}
            onChange={e => setForm(f => ({ ...f, estimatedDuration: e.target.value }))} />
        </div>

        {/* Subtasks */}
        <div className="form-group">
          <label className="label">Checklist Items</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <input className="input" placeholder="Add a task item" value={taskInput}
              onChange={e => setTaskInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSubtask()} />
            <button className="btn btn-secondary" onClick={addSubtask}>Add</button>
          </div>
          {(form.tasks || []).map((t, i) => (
            <div key={i} className="subtask-item">
              <span>· {t}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => removeSubtask(i)}><X size={12} /></button>
            </div>
          ))}
        </div>

        {!isNew && (
          <div className="form-group">
            <label className="label">Technician Remarks</label>
            <textarea className="textarea" rows={2} value={form.remarks}
              onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} />
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => { if (form.title) onSave(form) }}>
            <Save size={14} />{isNew ? 'Add Task' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function MaintenancePlanner() {
  const { maintenance, addMaintenance, updateMaintenance, deleteMaintenance, isDemoMode, currentMachine } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState({})

  const upcoming = maintenance.filter(m => m.status === 'scheduled').sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
  const completed = maintenance.filter(m => m.status === 'completed')
  const filtered = filter === 'all' ? maintenance : maintenance.filter(m => m.status === filter || m.priority === filter)

  function handleSave(form) {
    if (form.id) {
      updateMaintenance(form.id, form)
    } else {
      addMaintenance(form)
    }
    setShowModal(false)
    setEditTask(null)
  }

  function handleComplete(id) {
    updateMaintenance(id, { status: 'completed', completedDate: format(new Date(), 'yyyy-MM-dd') })
  }

  return (
    <div className="page maintenance-page">
      {showModal && (
        <TaskModal
          task={editTask}
          onClose={() => { setShowModal(false); setEditTask(null) }}
          onSave={handleSave}
          currentMachine={currentMachine}
        />
      )}

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.3rem' }}>
            <h1 className="page-title">Maintenance Planner</h1>
            {isDemoMode && <span className="demo-banner"><AlertTriangle size={10} />DEMO</span>}
          </div>
          <p className="page-subtitle">Schedule, track and manage machine maintenance activities</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true) }}>
          <Plus size={14} />Add Task
        </button>
      </div>

      {/* Disclaimer */}
      <div className="card ai-disclaimer" style={{ marginBottom: '1rem' }}>
        <Info size={14} />
        <span>
          Maintenance recommendations are based on user scheduling and sensor alert history.
          Precise failure date prediction is not available without a validated predictive model and sufficient operational data.
        </span>
      </div>

      {/* Upcoming Summary */}
      <div className="maintenance-upcoming">
        {upcoming.length === 0 ? (
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem' }}>
            <CheckCircle size={18} style={{ color: 'var(--green)' }} />
            <span style={{ fontSize: '0.82rem' }}>No upcoming maintenance scheduled.</span>
          </div>
        ) : (
          upcoming.map(m => (
            <div key={m.id} className={`card upcoming-task-card upcoming-task--${m.priority}`}>
              <div className="upcoming-task-icon">
                <Wrench size={16} style={{ color: 'var(--cyan)' }} />
              </div>
              <div className="upcoming-task-info">
                <div className="upcoming-task-title">{m.title}</div>
                <div className="upcoming-task-date">
                  <Calendar size={11} /> {m.scheduledDate}
                  {m.estimatedDuration && <span> · {m.estimatedDuration}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <span className={`badge ${PRIORITY_CONFIG[m.priority]?.badge || 'badge-gray'}`}>{m.priority}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Filter */}
      <div className="time-range-selector" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
        {['all', 'scheduled', 'completed'].map(f => (
          <button key={f} className={`time-range-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="maintenance-list">
        {filtered.map(task => {
          const isExpanded = expanded[task.id]
          const statusCfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.scheduled
          const priorityCfg = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium

          return (
            <div key={task.id} className="card maintenance-task-card">
              <div className="maintenance-task-header" onClick={() => setExpanded(e => ({ ...e, [task.id]: !e[task.id] }))}>
                <div className="maintenance-task-icon">
                  {task.status === 'completed'
                    ? <CheckCircle size={18} style={{ color: 'var(--green)' }} />
                    : <Wrench size={18} style={{ color: 'var(--cyan)' }} />
                  }
                </div>
                <div className="maintenance-task-info">
                  <div className="maintenance-task-title">{task.title}</div>
                  <div className="maintenance-task-meta">
                    <span><Calendar size={10} /> {task.scheduledDate}</span>
                    {task.completedDate && <span>· Completed: {task.completedDate}</span>}
                    {task.technician && <span>· {task.technician}</span>}
                    {task.estimatedDuration && <span>· {task.estimatedDuration}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span className={`badge ${priorityCfg.badge}`}>{task.priority}</span>
                  <span className={`badge ${statusCfg.badge}`}>{statusCfg.label}</span>
                  <ChevronDown size={14} style={{ color: 'var(--text-muted)', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                </div>
              </div>

              {isExpanded && (
                <div className="maintenance-task-details animate-fade-in">
                  <hr className="divider" />
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.65rem', lineHeight: 1.6 }}>
                    {task.description}
                  </p>

                  {task.tasks?.length > 0 && (
                    <div style={{ marginBottom: '0.65rem' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Checklist</div>
                      {task.tasks.map((t, i) => (
                        <div key={i} className="subtask-item">
                          <CheckCircle size={11} style={{ color: task.status === 'completed' ? 'var(--green)' : 'var(--text-muted)', flexShrink: 0 }} />
                          <span style={{ fontSize: '0.75rem' }}>{t}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {task.remarks && (
                    <div className="maintenance-remarks">
                      <div style={{ fontSize: '0.68rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Technician Remarks</div>
                      <p style={{ fontSize: '0.75rem' }}>{task.remarks}</p>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                    {task.status !== 'completed' && (
                      <>
                        <button className="btn btn-success btn-sm" onClick={() => handleComplete(task.id)}>
                          <CheckCircle size={12} />Mark Complete
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditTask(task); setShowModal(true) }}>
                          <Edit size={12} />Edit
                        </button>
                      </>
                    )}
                    <button className="btn btn-danger btn-sm" onClick={() => deleteMaintenance(task.id)}>
                      <Trash2 size={12} />Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
