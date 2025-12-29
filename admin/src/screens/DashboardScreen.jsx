import React from 'react';
import { Users, Car, Navigation, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

function DashboardScreen() {
  const { stats, rides, drivers } = useAdmin();

  const recentRides = rides
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'yellow', label: 'Pending' },
      rejected_by_admin: { class: 'red', label: 'Rejected' },
      assigned: { class: 'blue', label: 'Assigned' },
      arriving: { class: 'blue', label: 'Arriving' },
      started: { class: 'green', label: 'In Progress' },
      completed: { class: 'gray', label: 'Completed' },
      cancelled: { class: 'red', label: 'Cancelled' },
    };
    const config = statusConfig[status] || { class: 'gray', label: status };
    return <span className={`badge ${config.class}`}>{config.label}</span>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div>
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon blue">
              <Users size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalDrivers}</div>
          <div className="stat-card-label">Total Drivers</div>
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--success)' }}>
            {stats.activeDrivers} active
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon green">
              <Navigation size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalRides}</div>
          <div className="stat-card-label">Total Rides</div>
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--primary)' }}>
            {stats.completedRides} completed
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon yellow">
              <Clock size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.activeTrips}</div>
          <div className="stat-card-label">Active Trips</div>
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--warning)' }}>
            {stats.pendingRides} pending
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon green">
              <DollarSign size={24} />
            </div>
          </div>
          <div className="stat-card-value">${stats.revenue.toLocaleString()}</div>
          <div className="stat-card-label">Total Revenue</div>
          <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
            From {stats.completedRides} rides
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 24 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Rides</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>Status</th>
                  <th>Fare</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentRides.map((ride) => (
                  <tr key={ride.id}>
                    <td>{ride.passengerName}</td>
                    <td>{getStatusBadge(ride.status)}</td>
                    <td>${ride.fare}</td>
                    <td>{formatDate(ride.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Driver Overview</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Driver</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th>Rides</th>
                </tr>
              </thead>
              <tbody>
                {drivers.slice(0, 5).map((driver) => (
                  <tr key={driver.id}>
                    <td>{driver.name}</td>
                    <td>
                      <span className={`badge ${driver.status === 'active' ? 'green' : 'gray'}`}>
                        {driver.status}
                      </span>
                    </td>
                    <td>{driver.rating.toFixed(1)}</td>
                    <td>{driver.totalRides}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardScreen;
