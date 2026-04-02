import { UploadCloud, Download, HardDrive, Activity } from 'lucide-react';
import FormatBytes from '../../../HelperFunctions/FormatBytes';

export const getAdminKPIs = (totals) => {
  if (!totals) return [];
  
  return [
    { 
        icon: UploadCloud, 
        label: "System Uploads", 
        value: totals.uploads, 
        colorClass: "blue" 
    },
    { 
        icon: Download, 
        label: "System Downloads", 
        value: totals.downloads, 
        colorClass: "green" 
    },
    { 
        icon: HardDrive, 
        label: "Total Traffic", 
        value: FormatBytes(totals.traffic), 
        colorClass: "purple" 
    },
    { 
        icon: Activity, 
        label: "Avg. Weekly Traffic", 
        value: `${FormatBytes(totals.avgTraffic)} / day`, 
        colorClass: "orange" 
    }
  ];
};
