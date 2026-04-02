import React, { useContext } from 'react';
import { UploadContext } from '../../Context/UploadContext';
import { Settings, Clock, Download, Lock, Users, Loader2 } from 'lucide-react';

export default function SettingsPanel() {
  const { 
    settings, user, status, handleUpload, selectedFile 
  } = useContext(UploadContext);
  
  const { 
    expiry, setExpiry, maxDownloads, setMaxDownloads, isUnlimited, setIsUnlimited,
    pin, setPin, isPinActive, setIsPinActive, userGroups, selectedGroup, setSelectedGroup 
  } = settings;

  const timeOptions = [
    { label: '10 Min', value: '10m' }, { label: '30 Min', value: '30m' }, { label: '1 Hour', value: '1h' },
    ...(user ? [{ label: '4 Hours', value: '4h' }, { label: '12 Hours', value: '12h' }, { label: '24 Hours', value: '24h' }] : [])
  ];

  return (
    <div className="upload-section settings-panel">
      <div className="settings-header">
        <Settings size={20} />
        <h3>Configuration</h3>
      </div>

      {/* Time Limit */}
      <div className="setting-group">
        <label><Clock size={16}/> Auto-Delete After</label>
        <div className="chips-grid">
          {timeOptions.map((opt) => (
            <button key={opt.value} className={`chip-btn ${expiry === opt.value ? 'active' : ''}`} onClick={() => setExpiry(opt.value)}>
              {opt.label}
            </button>
          ))}
          {!user && <div className="chip-locked">Login for 24h <Lock size={10}/></div>}
        </div>
      </div>

      {/* Max Downloads */}
      <div className="setting-group">
        <label><Download size={16}/> Max Downloads</label>
        <div className="downloads-control">
          <input type="number" min="1" max="100" value={maxDownloads} onChange={(e) => setMaxDownloads(e.target.value)} disabled={isUnlimited} className="input-field" />
          {user && (
            <label className="checkbox-label">
              <input type="checkbox" checked={isUnlimited} onChange={(e) => setIsUnlimited(e.target.checked)} /> Unlimited
            </label>
          )}
        </div>
        {!user && <span className="helper-text">Login for unlimited downloads</span>}
      </div>

      {/* PIN */}
      <div className="setting-group">
        <div className="label-row">
          <label><Lock size={16}/> PIN Protection</label>
          <input type="checkbox" checked={isPinActive} onChange={() => setIsPinActive(!isPinActive)} />
        </div>
        {isPinActive && (
          <input type="text" placeholder="4-digit PIN" maxLength="4" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g,''))} className="input-field animate-in" />
        )}
      </div>

      {/* Groups */}
      {user ? (
        <div className="setting-group">
          <label><Users size={16}/> Distribute to Group</label>
          <select className="input-field" value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)}>
            <option value="">-- No Group --</option>
            {userGroups.map((g, idx) => ( <option key={idx} value={g.groupName}>{g.groupName}</option> ))}
          </select>
        </div>
      ) : (
         <div className="setting-group locked-group">
            <label><Users size={16}/> Distribution Groups</label>
            <span className="helper-text warning"><Lock size={12}/> Login to broadcast to groups</span>
         </div>
      )}

      <button className="btn-primary upload-btn" disabled={!selectedFile || status === 'uploading' || status === 'initiating'} onClick={handleUpload}>
        {status === 'uploading' || status === 'initiating' ? <><Loader2 className="spin" size={20}/> Processing...</> : 'Secure Upload'}
      </button>
    </div>
  );
}