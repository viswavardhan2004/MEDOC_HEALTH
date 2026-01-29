import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Activity, User, Clock } from 'lucide-react'

// Types
interface Doctor { id: string, name: string }
interface Slot { id: string, timeRange: string, maxCapacity: number, tokens: string[] }

function App() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null)
  const [schedule, setSchedule] = useState<Slot[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  // Fetch Doctors
  useEffect(() => {
    fetch('http://localhost:3001/api/doctors')
      .then(res => res.json())
      .then(data => {
        setDoctors(data)
        if (data.length > 0) setSelectedDocId(data[0].id)
      })
      .catch(err => console.error("API Error", err))
  }, [])

  // Poll Schedule
  useEffect(() => {
    if (!selectedDocId) return
    const fetchSchedule = () => {
      fetch(`http://localhost:3001/api/doctors/${selectedDocId}/schedule`)
        .then(res => res.json())
        .then(data => {
          setSchedule(data)
          setLastUpdated(new Date())
        })
    }
    fetchSchedule()
    const interval = setInterval(fetchSchedule, 2000) // Poll every 2s
    return () => clearInterval(interval)
  }, [selectedDocId])

  const handleBook = async (type: string) => {
    if (!selectedDocId) return
    const name = prompt("Patient Name:")
    if (!name) return

    await fetch('http://localhost:3001/api/tokens/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorId: selectedDocId,
        patientName: name,
        patientType: type,
        // Simple logic: let backend find slot or pass one if selected
      })
    })
  }

  const handleEmergency = async () => {
    if (!selectedDocId) return
    await fetch('http://localhost:3001/api/tokens/emergency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        doctorId: selectedDocId,
        patientName: "EMERGENCY_" + Math.floor(Math.random() * 1000)
      })
    })
  }

  const handleCancel = async (tokenId: string) => {
    if (!confirm("Cancel this token?")) return
    await fetch('http://localhost:3001/api/tokens/cancel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tokenId })
    })
  }

  return (
    <div className="app-container">
      <header className="main-header">
        <h1 className="title">OPD Token Engine</h1>
        <div className="timestamp">
          <Clock className="icon" /> Last Sync: {lastUpdated.toLocaleTimeString()}
        </div>
      </header>

      <div className="dashboard-grid">
        {/* Sidebar: Doctors & Actions */}
        <div className="sidebar">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="card-title"><User className="icon-blue" /> Doctors</CardTitle>
            </CardHeader>
            <CardContent className="card-content">
              {doctors.map(doc => (
                <Button
                  key={doc.id}
                  className={`doctor-btn ${selectedDocId === doc.id ? 'active' : ''}`}
                  onClick={() => setSelectedDocId(doc.id)}
                >
                  {doc.name}
                </Button>
              ))}
              {doctors.length === 0 && <p className="empty-msg">No doctors found. Run simulation backend?</p>}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="card-title"><Activity className="icon-red" /> Actions</CardTitle>
            </CardHeader>
            <CardContent className="card-content vertical-actions">
              <Button onClick={() => handleBook('ONLINE_BOOKING')} className="action-btn btn-primary">Book Online</Button>
              <Button onClick={() => handleBook('WALK_IN')} className="action-btn btn-secondary">Walk-In</Button>
              <Button onClick={handleEmergency} className="action-btn btn-danger">📢 Emergency Insert</Button>
            </CardContent>
          </Card>
        </div>

        {/* Main: Schedule Grid */}
        <div className="schedule-area">
          {schedule.map(slot => (
            <Card key={slot.id} className="glass-card slot-card">
              <CardHeader className="slot-header">
                <div className="slot-title-row">
                  <CardTitle className="card-title">
                    <Clock className="icon-yellow" /> {slot.timeRange}
                  </CardTitle>
                  <span className={`capacity-badge ${slot.tokens.length >= slot.maxCapacity ? 'full' : 'open'}`}>
                    {slot.tokens.length} / {slot.maxCapacity} Capacity
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="tokens-grid">
                  {slot.tokens.map((tokenId) => (
                    <div
                      key={tokenId}
                      className="token-chip clickable"
                      onClick={() => handleCancel(tokenId)}
                      title="Click to cancel"
                    >
                      Token: {tokenId.slice(0, 8)}...
                    </div>
                  ))}
                  {slot.tokens.length === 0 && <span className="empty-slot">Empty Slot</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
