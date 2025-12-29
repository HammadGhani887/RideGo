import React, { useState } from 'react';
import { Save, DollarSign, Car, Bike } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

function PricingScreen() {
  const { vehicleTypes, updateVehicleTypePricing } = useAdmin();
  const [editedPricing, setEditedPricing] = useState({});
  const [savedMessage, setSavedMessage] = useState('');

  const handlePriceChange = (typeId, field, value) => {
    setEditedPricing({
      ...editedPricing,
      [typeId]: {
        ...editedPricing[typeId],
        [field]: parseFloat(value) || 0,
      },
    });
  };

  const getPrice = (type, field) => {
    if (editedPricing[type.id] && editedPricing[type.id][field] !== undefined) {
      return editedPricing[type.id][field];
    }
    return type[field];
  };

  const handleSave = (type) => {
    const updatedType = {
      ...type,
      ...editedPricing[type.id],
    };
    updateVehicleTypePricing(updatedType);
    setEditedPricing({
      ...editedPricing,
      [type.id]: undefined,
    });
    setSavedMessage(`${type.name} pricing updated successfully!`);
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const getIcon = (typeId) => {
    switch (typeId) {
      case 'bike':
        return <Bike size={24} />;
      default:
        return <Car size={24} />;
    }
  };

  const calculateSampleFare = (type) => {
    const distance = 10;
    const duration = 20;
    const baseFare = getPrice(type, 'baseFare');
    const perKm = getPrice(type, 'perKm');
    const perMinute = getPrice(type, 'perMinute');
    return Math.round(baseFare + (perKm * distance) + (perMinute * duration));
  };

  return (
    <div>
      {savedMessage && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.1)',
          color: 'var(--success)',
          padding: '12px 20px',
          borderRadius: 8,
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <Save size={18} />
          {savedMessage}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
        {vehicleTypes.map((type) => (
          <div key={type.id} className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: 'rgba(37, 99, 235, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary)',
                }}>
                  {getIcon(type.id)}
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 600 }}>{type.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {type.capacity} {type.capacity === 1 ? 'seat' : 'seats'}
                  </p>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Base Fare ($)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }} />
                  <input
                    type="number"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    value={getPrice(type, 'baseFare')}
                    onChange={(e) => handlePriceChange(type.id, 'baseFare', e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Per Kilometer ($)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }} />
                  <input
                    type="number"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    value={getPrice(type, 'perKm')}
                    onChange={(e) => handlePriceChange(type.id, 'perKm', e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Per Minute ($)</label>
                <div style={{ position: 'relative' }}>
                  <DollarSign size={16} style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-secondary)',
                  }} />
                  <input
                    type="number"
                    className="form-input"
                    style={{ paddingLeft: 36 }}
                    value={getPrice(type, 'perMinute')}
                    onChange={(e) => handlePriceChange(type.id, 'perMinute', e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div style={{
                background: 'var(--bg-root)',
                padding: 16,
                borderRadius: 8,
                marginBottom: 16,
              }}>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  Sample fare (10 km, 20 min):
                </p>
                <p style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>
                  ${calculateSampleFare(type)}
                </p>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => handleSave(type)}
                disabled={!editedPricing[type.id]}
              >
                <Save size={16} />
                Save Changes
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PricingScreen;
