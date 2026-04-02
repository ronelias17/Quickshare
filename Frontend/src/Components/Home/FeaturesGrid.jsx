import React from 'react';
import { Clock, ShieldCheck, DownloadCloud, Mail } from 'lucide-react';

const FeaturesGrid = () => {
  return (
    <section className="features-section">
      <h2 className="section-title">Control How You Share</h2>
      <div className="features-grid">
        <div className="feature-card">
          <div className="icon-box"><Clock size={32} /></div>
          <h3>Automatic Deletion</h3>
          <p>No clutter. Every file uploaded is automatically destroyed once its timer runs out or download limit is reached.</p>
        </div>

        <div className="feature-card">
          <div className="icon-box"><ShieldCheck size={32} /></div>
          <h3>Pin Lock Security</h3>
          <p>Add a 4-digit PIN code to your files. Only people with the code can download.</p>
        </div>

        <div className="feature-card">
          <div className="icon-box"><DownloadCloud size={32} /></div>
          <h3>Download Limits</h3>
          <p>Restrict the number of times a file can be downloaded before it vanishes.</p>
        </div>

        <div className="feature-card">
          <div className="icon-box"><Mail size={32} /></div>
          <h3>Email Groups</h3>
          <p>Create distribution lists to blast file links to your team in seconds.</p>
        </div>
      </div>
    </section>
  );
};

export default FeaturesGrid;
