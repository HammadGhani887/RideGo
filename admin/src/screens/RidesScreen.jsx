import React, { useState } from 'react';
import { Search, MapPin, Clock, DollarSign, User, X, Check, XCircle } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

function RidesScreen() {
  const { rides, drivers, vehicleTypes, assignDriverToRide, rejectRide, getAvailableDrivers } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedRide, setSelectedRide] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState('');

  const filteredRides = rides.filter(ride => {
    const matchesSearch = ride.passengerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.pickup.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ride.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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

  const getVehicleTypeName = (typeId) => {
    const type = vehicleTypes.find(t => t.id === typeId);
    return type ? type.name : typeId;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDriverName = (driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    return driver ? driver.name : 'Not assigned';
  };

  const handleOpenAssignModal = (ride) => {
    setSelectedRide(ride);
    setShowAssignModal(true);
  };

  const handleAssignDriver = () => {
    if (selectedRide && selectedDriver) {
      assignDriverToRide(selectedRide.id, selectedDriver);
      setShowAssignModal(false);
      setSelectedRide(null);
      setSelectedDriver('');
    }
  };

  const handleRejectRide = (rideId) => {
    if (window.confirm('Are you sure you want to reject this ride request?')) {
      rejectRide(rideId);
    }
  };

  const availableDrivers = getAvailableDrivers();

  return (
    <div>
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <div className="search-input">
              <Search size={18} color="var(--text-secondary)" />
              <input
                type="text"
                placeholder="Search rides..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="started">In Progress</option>
              <option value="completed">Completed</option>
              <option value="rejected_by_admin">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Passenger</th>
                <th>Pickup / Dropoff</th>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Fare</th>
                <th>Status</th>
                <th>Scheduled</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRides.map((ride) => (
                <tr key={ride.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <User size={16} color="var(--text-secondary)" />
                      {ride.passengerName || 'Unknown'}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 13 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <MapPin size={12} color="var(--primary)" />
                        <span style={{ 
                          maxWidth: 200, 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          whiteSpace: 'nowrap' 
                        }}>
                          {ride.pickup.address}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <MapPin size={12} color="var(--accent)" />
                        <span style={{ 
                          maxWidth: 200, 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          whiteSpace: 'nowrap' 
                        }}>
                          {ride.dropoff.address}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge blue">{getVehicleTypeName(ride.vehicleTypeId)}</span>
                  </td>
                  <td>{getDriverName(ride.driverId)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <DollarSign size={14} color="var(--success)" />
                      {ride.fare}
                    </div>
                  </td>
                  <td>{getStatusBadge(ride.status)}</td>
                  <td>
                    {ride.scheduledFor ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                        <Clock size={14} color="var(--warning)" />
                        {formatDate(ride.scheduledFor)}
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Immediate</span>
                    )}
                  </td>
                  <td>
                    {ride.status === 'pending' && (
                      <div className="actions-cell">
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => handleOpenAssignModal(ride)}
                        >
                          <Check size={14} />
                          Assign
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleRejectRide(ride.id)}
                        >
                          <XCircle size={14} />
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAssignModal && selectedRide && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h3 className="modal-title">Assign Driver</h3>
              <button className="btn-icon" onClick={() => setShowAssignModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{
                background: 'var(--bg-root)',
                padding: 16,
                borderRadius: 8,
                marginBottom: 20,
              }}>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>Ride Details</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <User size={14} color="var(--text-secondary)" />
                    <span>{selectedRide.passengerName}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <MapPin size={14} color="var(--primary)" style={{ marginTop: 2 }} />
                    <span style={{ fontSize: 13 }}>{selectedRide.pickup.address}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                    <MapPin size={14} color="var(--accent)" style={{ marginTop: 2 }} />
                    <span style={{ fontSize: 13 }}>{selectedRide.dropoff.address}</span>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Select Driver</label>
                <select
                  className="form-select"
                  value={selectedDriver}
                  onChange={(e) => setSelectedDriver(e.target.value)}
                >
                  <option value="">Choose a driver...</option>
                  {availableDrivers.map((driver) => (
                    <option key={driver.id} value={driver.id}>
                      {driver.name} - {driver.rating.toFixed(1)} rating
                    </option>
                  ))}
                </select>
                {availableDrivers.length === 0 && (
                  <p style={{ fontSize: 13, color: 'var(--warning)', marginTop: 8 }}>
                    No drivers currently online. Consider assigning from inactive drivers or wait.
                  </p>
                )}
              </div>

              {availableDrivers.length === 0 && (
                <div className="form-group">
                  <label className="form-label">Or select from all active drivers</label>
                  <select
                    className="form-select"
                    value={selectedDriver}
                    onChange={(e) => setSelectedDriver(e.target.value)}
                  >
                    <option value="">Choose a driver...</option>
                    {drivers.filter(d => d.status === 'active').map((driver) => (
                      <option key={driver.id} value={driver.id}>
                        {driver.name} - {driver.rating.toFixed(1)} rating {!driver.isOnline && '(Offline)'}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAssignModal(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleAssignDriver}
                disabled={!selectedDriver}
              >
                Assign Driver
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RidesScreen;
