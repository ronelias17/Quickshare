import React from 'react';
import PublicProfileCard from './UserProfileCard';
import SecurityCard from './SecurityCard';
import DangerZoneCard from './DangerZoneCard';

export default function EditProfileView() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <PublicProfileCard />
      <SecurityCard />
      <DangerZoneCard />
    </div>
  );
}