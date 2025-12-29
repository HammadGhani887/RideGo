import React, { useState } from 'react';
import { Bell, Send, MessageSquare, Smartphone, Mail, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

function NotificationsScreen() {
  const { drivers } = useAdmin();
  const [notificationType, setNotificationType] = useState('push');
  const [selectedRecipients, setSelectedRecipients] = useState('all');
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const mockNotifications = [
    {
      id: 1,
      type: 'push',
      title: 'New ride request',
      message: 'A new ride request is available in your area',
      recipients: 'All Drivers',
      sentAt: '2024-12-04T10:30:00Z',
      status: 'delivered',
    },
    {
      id: 2,
      type: 'sms',
      title: 'Account verification',
      message: 'Your account has been verified successfully',
      recipients: 'New Users',
      sentAt: '2024-12-04T09:15:00Z',
      status: 'delivered',
    },
    {
      id: 3,
      type: 'email',
      title: 'Weekly earnings report',
      message: 'Your weekly earnings summary is now available',
      recipients: 'All Drivers',
      sentAt: '2024-12-03T18:00:00Z',
      status: 'delivered',
    },
    {
      id: 4,
      type: 'whatsapp',
      title: 'Promotion announcement',
      message: 'Special bonus for rides this weekend!',
      recipients: 'Active Drivers',
      sentAt: '2024-12-03T12:00:00Z',
      status: 'pending',
    },
  ];

  const handleSend = () => {
    if (!title || !message) {
      alert('Please enter a title and message');
      return;
    }
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
    setTitle('');
    setMessage('');
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'push': return <Bell size={16} />;
      case 'sms': return <Smartphone size={16} />;
      case 'email': return <Mail size={16} />;
      case 'whatsapp': return <MessageSquare size={16} />;
      default: return <Bell size={16} />;
    }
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
      {showSuccess && (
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
          <CheckCircle size={18} />
          Notification sent successfully! (Mock)
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Send Notification</h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Notification Type</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { id: 'push', label: 'Push', icon: Bell },
                  { id: 'sms', label: 'SMS', icon: Smartphone },
                  { id: 'email', label: 'Email', icon: Mail },
                  { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                ].map((type) => (
                  <button
                    key={type.id}
                    className={`btn ${notificationType === type.id ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setNotificationType(type.id)}
                  >
                    <type.icon size={16} />
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Recipients</label>
              <select
                className="form-select"
                value={selectedRecipients}
                onChange={(e) => setSelectedRecipients(e.target.value)}
              >
                <option value="all">All Users</option>
                <option value="drivers">All Drivers</option>
                <option value="passengers">All Passengers</option>
                <option value="active_drivers">Active Drivers Only</option>
                <option value="online_drivers">Online Drivers Only</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="Notification title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea
                className="form-input"
                style={{ minHeight: 120, resize: 'vertical' }}
                placeholder="Enter your notification message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <div style={{
              background: 'var(--bg-root)',
              padding: 16,
              borderRadius: 8,
              marginBottom: 16,
            }}>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                <AlertCircle size={14} style={{ display: 'inline', marginRight: 4 }} />
                This is a placeholder. In production, this would integrate with:
              </p>
              <ul style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 8, marginLeft: 20 }}>
                <li>Firebase Cloud Messaging (Push)</li>
                <li>Twilio (SMS)</li>
                <li>SendGrid (Email)</li>
                <li>WhatsApp Business API</li>
              </ul>
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleSend}
            >
              <Send size={16} />
              Send Notification
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Notifications</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Recipients</th>
                  <th>Sent</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mockNotifications.map((notification) => (
                  <tr key={notification.id}>
                    <td>
                      <div style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: 'var(--bg-root)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--primary)',
                      }}>
                        {getTypeIcon(notification.type)}
                      </div>
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 500 }}>{notification.title}</div>
                        <div style={{
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                          maxWidth: 200,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {notification.message}
                        </div>
                      </div>
                    </td>
                    <td>{notification.recipients}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
                        <Clock size={14} color="var(--text-secondary)" />
                        {formatDate(notification.sentAt)}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${notification.status === 'delivered' ? 'green' : 'yellow'}`}>
                        {notification.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3 className="card-title">Notification Templates</h3>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
            {[
              { title: 'Welcome Message', desc: 'Sent to new users after registration' },
              { title: 'Ride Assigned', desc: 'Notify driver of new ride assignment' },
              { title: 'Ride Completed', desc: 'Thank user after ride completion' },
              { title: 'Payment Received', desc: 'Confirm payment to driver' },
              { title: 'Weekly Summary', desc: 'Weekly earnings and stats summary' },
              { title: 'Promotional Offer', desc: 'Special discounts and bonuses' },
            ].map((template, index) => (
              <div
                key={index}
                style={{
                  padding: 16,
                  background: 'var(--bg-root)',
                  borderRadius: 8,
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setTitle(template.title);
                  setMessage(`Template: ${template.desc}`);
                }}
              >
                <div style={{ fontWeight: 500, marginBottom: 4 }}>{template.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{template.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NotificationsScreen;
