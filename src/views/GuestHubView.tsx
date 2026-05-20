import React, { useRef, useState } from 'react';
import { Plus, Search, Trash2, UploadCloud, Download } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Guest, CoupleDetails } from '../types';

interface GuestHubViewProps {
  guests: Guest[];
  onGuestsChange: (guests: Guest[]) => void;
  couple: CoupleDetails;
}

const DEMO_GUESTS: Guest[] = [
  { id: 'g1', name: 'Robert Jenkins', email: 'grandpaj@email.com', address: '128 Pine Road', city: 'Seattle', state: 'WA', zip: '98101', plusOnes: 1, status: 'sent', response: '-', message: '', dietary: '' },
  { id: 'g2', name: 'Chloe Miller', email: 'chloebestie@email.com', address: '445 Oak Ave', city: 'San Francisco', state: 'CA', zip: '94102', plusOnes: 1, status: 'accepted', response: 'accepted', message: "Can't wait to dance the night away!", dietary: 'Gluten Free' },
  { id: 'g3', name: 'Uncle Arthur Miller', email: 'arthur.miller@email.com', address: '789 Birch Court', city: 'Portland', state: 'OR', zip: '97201', plusOnes: 0, status: 'declined', response: 'declined', message: 'Sending you both love from afar.', dietary: '' },
  { id: 'g4', name: 'Elena Rostova', email: 'elena.r@email.com', address: '101 Maple Drive', city: 'Boston', state: 'MA', zip: '02108', plusOnes: 2, status: 'sent', response: '-', message: '', dietary: '' }
];

export const GuestHubView: React.FC<GuestHubViewProps> = ({
  guests,
  onGuestsChange,
  couple,
}) => {
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [plusOnes, setPlusOnes] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [dragOverCSV, setDragOverCSV] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newGuest: Guest = {
      id: 'guest_' + Date.now(),
      name,
      email,
      address,
      city,
      state,
      zip,
      plusOnes,
      status: 'sent',
      response: '-',
      message: '',
      dietary: '',
    };

    onGuestsChange([...guests, newGuest]);
    confetti({ particleCount: 30, spread: 40, origin: { y: 0.8 } });

    // Reset fields
    setName('');
    setEmail('');
    setAddress('');
    setCity('');
    setState('');
    setZip('');
    setPlusOnes(0);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear your guest database?')) {
      onGuestsChange([]);
    }
  };

  const handleLoadDemoGuests = () => {
    onGuestsChange(DEMO_GUESTS);
  };

  // CSV parsing
  const parseCSVFile = (file: File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      const importedList: Guest[] = [];

      for (let i = 1; i < lines.length; i++) {
        const row = lines[i].split(',');
        if (row.length >= 6 && row[0].trim() !== '') {
          importedList.push({
            id: 'guest_' + Date.now() + '_' + i,
            name: row[0].trim(),
            email: row[1].trim(),
            address: row[2].trim(),
            city: row[3].trim(),
            state: row[4].trim(),
            zip: row[5].trim(),
            plusOnes: row[6] ? parseInt(row[6].trim(), 10) || 0 : 0,
            status: 'sent',
            response: '-',
            message: '',
            dietary: '',
          });
        }
      }

      if (importedList.length > 0) {
        onGuestsChange([...guests, ...importedList]);
        confetti({ particleCount: 50, spread: 60 });
        alert(`Successfully imported ${importedList.length} guests from CSV!`);
      } else {
        alert('No valid rows found in CSV. Please ensure you use our template structure.');
      }
    };
    reader.readAsText(file);
  };

  const downloadCSVTemplate = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,Full Name,Email,Address,City,State,Zip Code,Plus Ones\nJohn Doe,johndoe@email.com,123 Willow Lane,Portland,OR,97205,1\nJane Smith,janesmith@email.com,789 Chestnut Blvd,Seattle,WA,98103,0';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'wedding_guest_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteGuest = (id: string) => {
    onGuestsChange(guests.filter((g) => g.id !== id));
  };

  const filteredGuests = guests.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const truncateString = (str: string, num: number) => {
    if (str.length <= num) return str;
    return str.slice(0, num) + '...';
  };

  return (
    <section id="guests-view" className="view-panel active">
      <div className="guest-layout">
        <div className="guest-sidebar">
          <div className="card add-guest-card">
            <h3>Add New Guest</h3>
            <form id="add-guest-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="guest-name">Full Name</label>
                <input
                  type="text"
                  id="guest-name"
                  className="form-input"
                  required
                  placeholder="e.g. Grandma Jenkins"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="guest-email">Email</label>
                <input
                  type="email"
                  id="guest-email"
                  className="form-input"
                  required
                  placeholder="e.g. jenkins@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="guest-address">Mailing Address</label>
                <input
                  type="text"
                  id="guest-address"
                  className="form-input"
                  required
                  placeholder="123 Main St"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group col-6">
                  <label htmlFor="guest-city">City</label>
                  <input
                    type="text"
                    id="guest-city"
                    className="form-input"
                    required
                    placeholder="Portland"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="form-group col-3">
                  <label htmlFor="guest-state">State</label>
                  <input
                    type="text"
                    id="guest-state"
                    className="form-input"
                    required
                    placeholder="OR"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                </div>
                <div className="form-group col-3">
                  <label htmlFor="guest-zip">ZIP</label>
                  <input
                    type="text"
                    id="guest-zip"
                    className="form-input"
                    required
                    placeholder="97201"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="guest-plus-ones">Plus Ones Allowed</label>
                <input
                  type="number"
                  id="guest-plus-ones"
                  className="form-input"
                  min="0"
                  max="5"
                  value={plusOnes}
                  onChange={(e) => setPlusOnes(parseInt(e.target.value, 10) || 0)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-full">
                <Plus size={16} />
                <span>Add to List</span>
              </button>
            </form>
          </div>

          {/* CSV Importer Widget */}
          <div className="card csv-card">
            <h3>Bulk Import Guest List</h3>
            <p>
              Download our spreadsheet template, enter your guest list, and drag &amp; drop to
              import them instantly.
            </p>
            <div
              className="csv-drop-zone"
              id="csv-drop-zone"
              style={{
                borderColor: dragOverCSV ? 'var(--color-gold)' : 'var(--border-color)',
                backgroundColor: dragOverCSV ? 'var(--color-gold-light)' : 'var(--bg-app)',
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCSV(true);
              }}
              onDragLeave={() => setDragOverCSV(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCSV(false);
                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                  parseCSVFile(e.dataTransfer.files[0]);
                }
              }}
              onClick={() => csvInputRef.current?.click()}
            >
              <UploadCloud className="csv-icon" />
              <span>Drop CSV here or browse</span>
              <input
                type="file"
                id="csv-file-input"
                accept=".csv"
                style={{ display: 'none' }}
                ref={csvInputRef}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    parseCSVFile(e.target.files[0]);
                  }
                }}
              />
            </div>
            <div className="csv-actions">
              <button
                id="download-template-btn"
                className="btn btn-link btn-sm"
                onClick={downloadCSVTemplate}
              >
                <Download size={12} style={{ marginRight: '4px' }} /> Download Template CSV
              </button>
              <button
                id="load-demo-guests-btn"
                className="btn btn-secondary btn-sm"
                onClick={handleLoadDemoGuests}
              >
                Load Demo Guests
              </button>
            </div>
          </div>
        </div>

        {/* Guest List Grid / Table */}
        <div className="guest-table-card card">
          <div className="table-header">
            <h3>Guest Database &amp; RSVP Registry</h3>
            <div className="table-actions">
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  id="guest-search"
                  placeholder="Search guests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                id="clear-guests-btn"
                className="btn btn-secondary btn-sm text-red"
                onClick={handleClearAll}
              >
                <Trash2 size={12} />
                <span>Clear All</span>
              </button>
            </div>
          </div>
          <div className="table-container">
            <table className="guest-table" id="guest-list-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact / Email</th>
                  <th>Mailing Address</th>
                  <th>Plus Ones</th>
                  <th>Status</th>
                  <th>RSVP Response</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody id="guest-table-body">
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-table-msg">
                      {searchQuery
                        ? 'No matching guests found.'
                        : 'No guests added yet. Import or add individual guests.'}
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((g) => {
                    let statusClass = 'status-sent';
                    let statusLabel = 'Invitation Sent';
                    if (g.response === 'accepted') {
                      statusClass = 'status-accepted';
                      statusLabel = 'Accepted';
                    } else if (g.response === 'declined') {
                      statusClass = 'status-declined';
                      statusLabel = 'Declined';
                    }

                    return (
                      <tr key={g.id}>
                        <td>
                          <strong>{g.name}</strong>
                        </td>
                        <td>{g.email}</td>
                        <td>
                          {g.address}, {g.city}, {g.state} {g.zip}
                        </td>
                        <td className="text-center">{g.plusOnes}</td>
                        <td>
                          <span className={`badge-status ${statusClass}`}>{statusLabel}</span>
                        </td>
                        <td>
                          <div className="response-note">
                            <span className="dietary-tag">
                              {g.dietary ? '🥗 ' + g.dietary : ''}
                            </span>
                            <span className="guest-msg-text" title={g.message}>
                              {g.message ? `"${truncateString(g.message, 25)}"` : '-'}
                            </span>
                            {g.customAnswers && Object.entries(g.customAnswers).map(([key, value]) => {
                              if (!value.trim()) return null;
                              const fieldDef = (couple.customRsvpFields || []).find(f => f.id === key);
                              const label = fieldDef ? fieldDef.label : key;
                              return (
                                <div key={key} style={{ fontSize: '0.75rem', marginTop: '6px', color: 'var(--text-main)', lineHeight: '1.2' }}>
                                  <strong style={{ color: 'var(--text-muted)' }}>{label}:</strong> {value}
                                </div>
                              );
                            })}
                          </div>
                        </td>
                        <td>
                          <button
                            className="guest-action-btn delete-btn"
                            title="Remove Guest"
                            onClick={() => handleDeleteGuest(g.id)}
                          >
                            <Trash2 size={14} style={{ color: 'var(--color-danger)' }} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
