import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, X, Car } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { sedanModels } from '../data/mockData';

function VehiclesScreen() {
  const { vehicles, drivers, vehicleTypes, addVehicle, updateVehicle, deleteVehicle } = useAdmin();
  const [showModal, setShowModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    driverId: '',
    typeId: 'sedan',
    make: '',
    model: '',
    year: 2024,
    plateNumber: '',
    color: '',
    sedanModelId: '',
  });

  const filteredVehicles = vehicles.filter(vehicle =>
    vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    vehicle.plateNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDriverForVehicle = (driverId) => {
    return drivers.find(d => d.id === driverId);
  };

  const getVehicleTypeName = (typeId) => {
    const type = vehicleTypes.find(t => t.id === typeId);
    return type ? type.name : typeId;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingVehicle) {
      updateVehicle({ ...editingVehicle, ...formData });
    } else {
      addVehicle(formData);
    }
    handleCloseModal();
  };

  const handleEdit = (vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      driverId: vehicle.driverId,
      typeId: vehicle.typeId,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      plateNumber: vehicle.plateNumber,
      color: vehicle.color,
      sedanModelId: vehicle.sedanModelId || '',
    });
    setShowModal(true);
  };

  const handleDelete = (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      deleteVehicle(vehicleId);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVehicle(null);
    setFormData({
      driverId: '',
      typeId: 'sedan',
      make: '',
      model: '',
      year: 2024,
      plateNumber: '',
      color: '',
      sedanModelId: '',
    });
  };

  const handleSedanModelChange = (modelId) => {
    const model = sedanModels.find(m => m.id === modelId);
    if (model) {
      setFormData({
        ...formData,
        sedanModelId: modelId,
        make: model.make,
        model: model.name,
      });
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="search-input">
            <Search size={18} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder="Search vehicles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            Add Vehicle
          </button>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Driver</th>
                <th>Type</th>
                <th>Year</th>
                <th>Plate Number</th>
                <th>Color</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((vehicle) => {
                const driver = getDriverForVehicle(vehicle.driverId);
                return (
                  <tr key={vehicle.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: 8,
                          background: 'var(--bg-root)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                          <Car size={20} color="var(--primary)" />
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{vehicle.make} {vehicle.model}</div>
                          {vehicle.sedanModelId && (
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                              Sedan - {vehicle.sedanModelId}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      {driver ? driver.name : <span style={{ color: 'var(--text-secondary)' }}>Unassigned</span>}
                    </td>
                    <td>
                      <span className="badge blue">{getVehicleTypeName(vehicle.typeId)}</span>
                    </td>
                    <td>{vehicle.year}</td>
                    <td>{vehicle.plateNumber}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 16,
                          height: 16,
                          borderRadius: 4,
                          background: vehicle.color.toLowerCase(),
                          border: '1px solid var(--border)',
                        }} />
                        {vehicle.color}
                      </div>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon" onClick={() => handleEdit(vehicle)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="btn-icon" onClick={() => handleDelete(vehicle.id)}>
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
              <h3 className="modal-title">{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h3>
              <button className="btn-icon" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Assign to Driver</label>
                  <select
                    className="form-select"
                    value={formData.driverId}
                    onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                    required
                  >
                    <option value="">Select Driver</option>
                    {drivers.map((driver) => (
                      <option key={driver.id} value={driver.id}>{driver.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Vehicle Type</label>
                    <select
                      className="form-select"
                      value={formData.typeId}
                      onChange={(e) => setFormData({ ...formData, typeId: e.target.value, sedanModelId: '' })}
                    >
                      {vehicleTypes.map((type) => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                      ))}
                    </select>
                  </div>
                  {formData.typeId === 'sedan' && (
                    <div className="form-group">
                      <label className="form-label">Sedan Model</label>
                      <select
                        className="form-select"
                        value={formData.sedanModelId}
                        onChange={(e) => handleSedanModelChange(e.target.value)}
                        required
                      >
                        <option value="">Select Model</option>
                        {sedanModels.map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.make} {model.name} (2020+)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                {formData.typeId !== 'sedan' && (
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Make</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.make}
                        onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Model</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                )}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Year</label>
                    <select
                      className="form-select"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                    >
                      {[2025, 2024, 2023, 2022, 2021, 2020].map((year) => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Plate Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.plateNumber}
                      onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingVehicle ? 'Update Vehicle' : 'Add Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VehiclesScreen;
