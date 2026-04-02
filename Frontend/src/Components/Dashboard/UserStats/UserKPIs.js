import { UploadCloud, Download, HardDrive, Activity } from 'lucide-react';
import FormatBytes from '../../../HelperFunctions/FormatBytes';


export const getUserKPIs = (stats) => {
  if (!stats) return [];
  
  return [
    { 
        icon: UploadCloud, 
        label: "Total Uploads", 
        value: stats.lifetime.totalUploads, 
        colorClass: "blue" 
    },
    { 
        icon: Download, 
        label: "Total Downloads", 
        value: stats.lifetime.totalDownloads, 
        colorClass: "green" 
    },
    { 
        icon: HardDrive, 
        label: "Total Traffic", 
        value: FormatBytes(stats.lifetime.totalUploadTraffic + stats.lifetime.totalDownloadTraffic), 
        colorClass: "purple" 
    },
    { 
        icon: Activity, 
        label: "Avg. Weekly Traffic", 
        value: `${FormatBytes((stats.lifetime.totalUploadTraffic + stats.lifetime.totalDownloadTraffic) / 7)} / day`, 
        colorClass: "orange" 
    }
  ];
};
