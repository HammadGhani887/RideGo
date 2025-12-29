import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, FileText, X, Check } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

function DriversScreen() {
  const { drivers, vehicles, addDriver, updateDriver, deleteDriver } = useAdmin();
  const [showModal, setShowModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    status: 'active',
  });

  const filteredDrivers = drivers.filter(driver =>
    driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    driver.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getVehicleForDriver = (driverId) => {
    return vehicles.find(v => v.driverId === driverId);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingDriver) {
      updateDriver({ ...editingDriver, ...formData });
    } else {
      addDriver(formData);
    }
    handleCloseModal();
  };

  const handleEdit = (driver) => {
    setEditingDriver(driver);
    setFormData({
      name: driver.name,
      email: driver.email,
      phone: driver.phone,
      licenseNumber: driver.licenseNumber,
      status: driver.status,
    });
    setShowModal(true);
  };

  const handleDelete = (driverId) => {
    if (window.confirm('Are you sure you want to delete this driver?')) {
      deleteDriver(driverId);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDriver(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      licenseNumber: '',
      status: 'active',
    });
  };

  const toggleDriverStatus = (driver) => {
    updateDriver({
      ...driver,
      status: driver.status === 'active' ? 'inactive' : 'active',
    });
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="search-input">
            <Search size={18} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="Search drivers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            Add Driver
          </button>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Driver</th>
                <th>Contact</th>
                <th>License</th>
                <th>Vehicle</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Documents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrivers.map((driver) => {
                const vehicle = getVehicleForDriver(driver.id);
                return (
                  <tr key={driver.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: 'var(--primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 600,
                        }}>
                          {driver.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{driver.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {driver.totalRides} rides
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{driver.email}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{driver.phone}</div>
                    </td>
                    <td>{driver.licenseNumber}</td>
                    <td>
                      {vehicle ? (
                        <div>
                          <div>{vehicle.make} {vehicle.model}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {vehicle.plateNumber}
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)' }}>No vehicle</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontWeight: 500 }}>{driver.rating.toFixed(1)}</span>
                    </td>
                    <td>
                      <button
                        className={`badge ${driver.status === 'active' ? 'green' : 'gray'}`}
                        onClick={() => toggleDriverStatus(driver)}
                        style={{ cursor: 'pointer', border: 'none' }}
                      >
                        {driver.status}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {driver.documents.map((doc) => (
                          <span
                            key={doc.id}
                            title={`${doc.name}: ${doc.verified ? 'Verified' : 'Pending'}`}
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: 4,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: doc.verified ? 'rgba(16, 185, 129, 0.1)' : 'rgba(251, 191, 36, 0.1)',
                              color: doc.verified ? 'var(--success)' : 'var(--warning)',
                            }}
                          >
                            {doc.verified ? <Check size={14} /> : <FileText size={14} />}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon" onClick={() => handleEdit(driver)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-icon" onClick={() => handleDelete(driver.id)}>
                          <Trash2 size={16} color="var(--error)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editingDriver ? 'Edit Driver' : 'Add New Driver'}</h3>
              <button className="btn-icon" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">License Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.licenseNumber}
                      onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div style={{
                  background: 'var(--bg-root)',
                  padding: 16,
                  borderRadius: 8,
                  marginTop: 8,
                }}>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                    Document uploads (License, CNIC, Vehicle Papers) can be managed after driver creation.
                  </p>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingDriver ? 'Update Driver' : 'Add Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DriversScreen;
