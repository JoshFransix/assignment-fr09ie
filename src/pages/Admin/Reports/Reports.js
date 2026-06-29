import React from 'react';

import DashContent from '../../../components/micro/DashContent';
import { cardSurface } from '../../../components/ui';

export const AdminReportsPage = () => (
  <DashContent>
    <div className="dash-content-panel">
      <div className="dash-content-inner">
        <div className={cardSurface}>
          <h2 className="text-xl font-semibold text-white">Reports</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Fraud and campaign reports are not configured in this demo environment. Use the Leads and
            Campaigns admin screens to review participant activity.
          </p>
        </div>
      </div>
    </div>
  </DashContent>
);
