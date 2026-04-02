import { ShieldCheck } from 'lucide-react';

const AdminHeader = () => {
    return (
      <div className="admin-header" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <ShieldCheck size={28} className="text-blue-600" />
        <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '0' }}>Global System Overview</h2>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
                Global Activity (All Users) &bull; Last 7 Days
            </p>
        </div>
      </div>
    )
};

export default AdminHeader;