import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, User, Car, Activity, RefreshCw } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

function MonitoringScreen() {
  const { rides, drivers, vehicles } = useAdmin();
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const activeRides = rides.filter(r => r.status === 'started' || r.status === 'arriving' || r.status === 'assigned');
  const onlineDrivers = drivers.filter(d => d.isOnline);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setLastUpdate(new Date());
  };

  const getDriverById = (driverId) => {
    return drivers.find(d => d.id === driverId);
  };

  const getVehicleByDriverId = (driverId) => {
    return vehicles.find(v => v.driverId === driverId);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'started': return 'var(--success)';
      case 'arriving': return 'var(--primary)';
      case 'assigned': return 'var(--warning)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Activity size={20} color="var(--success)" />
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            Last updated: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
        <button className="btn btn-secondary" onClick={handleRefresh}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon green">
              <Navigation size={24} />
            </div>
          </div>
          <div className="stat-card-value">{activeRides.length}</div>
          <div className="stat-card-label">Active Trips</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon blue">
              <User size={24} />
            </div>
          </div>
          <div className="stat-card-value">{onlineDrivers.length}</div>
          <div className="stat-card-label">Online Drivers</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Live Trip Monitor</h3>
            <span className="badge green">{activeRides.length} active</span>
          </div>
          <div className="card-body">
            {activeRides.length === 0 ? (
              <div className="empty-state">
                <Navigation size={48} />
                <p>No active trips at the moment</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {activeRides.map((ride) => {
                  const driver = getDriverById(ride.driverId);
                  const vehicle = driver ? getVehicleByDriverId(driver.id) : null;
                  return (
                    <div
                      key={ride.id}
                      style={{
                        background: 'var(--bg-root)',
                        borderRadius: 12,
                        padding: 16,
                        borderLeft: `4px solid ${getStatusColor(ride.status)}`,
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 12,
                      }}>
                        <div>
                          <div style={{ fontWeight: 500, marginBottom: 4 }}>
                            {ride.passengerName}
                          </div>
                          <span className={`badge ${ride.status === 'started' ? 'green' : 'blue'}`}>
                            {ride.status === 'started' ? 'In Progress' : ride.status}
                          </span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 600, color: 'var(--primary)' }}>
                            ${ride.fare}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                            {ride.distance} km
                          </div>
                        </div>
                      </div>

                      <div style={{ fontSize: 13, marginBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                          <MapPin size={14} color="var(--primary)" />
                          <span>{ride.pickup.address}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <MapPin size={14} color="var(--accent)" />
                          <span>{ride.dropoff.address}</span>
                        </div>
                      </div>

                      {driver && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          paddingTop: 12,
                          borderTop: '1px solid var(--border)',
                        }}>
                          <div style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'var(--primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: 12,
                            fontWeight: 600,
                          }}>
                            {driver.name.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{driver.name}</div>
                            {vehicle && (
                              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                {vehicle.make} {vehicle.model} - {vehicle.plateNumber}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Online Drivers</h3>
            <span className="badge blue">{onlineDrivers.length} online</span>
          </div>
          <div className="card-body">
            {onlineDrivers.length === 0 ? (
              <div className="empty-state">
                <User size={48} />
                <p>No drivers currently online</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {onlineDrivers.map((driver) => {
                  const vehicle = getVehicleByDriverId(driver.id);
                  const isOnRide = activeRides.some(r => r.driverId === driver.id);
                  return (
                    <div
                      key={driver.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: 12,
                        background: 'var(--bg-root)',
                        borderRadius: 8,
                      }}
                    >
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
                          position: 'relative',
                        }}>
                          {driver.name.charAt(0)}
                          <div style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: isOnRide ? 'var(--warning)' : 'var(--success)',
                            border: '2px solid white',
                          }} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{driver.name}</div>
                          {vehicle && (
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                              {vehicle.make} {vehicle.model}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`badge ${isOnRide ? 'yellow' : 'green'}`}>
                        {isOnRide ? 'On Trip' : 'Available'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3 className="card-title">Map View (Mock)</h3>
        </div>
        <div className="card-body">
          <div style={{
            height: 300,
            background: 'linear-gradient(135deg, #E0E7FF 0%, #C7D2FE 100%)',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 12,
            color: 'var(--primary)',
          }}>
            <MapPin size={48} />
            <p style={{ fontSize: 16, fontWeight: 500 }}>Live Map View</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Integration with Google Maps / Mapbox coming soon
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MonitoringScreen;
