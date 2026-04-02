import React, { useMemo } from 'react';
import DataTable from 'react-data-table-component';
import { X, Users, Download, Calendar, Key } from 'lucide-react';
import '../../../css/Dashboard/FilesTable.css';

export default function FilesTable({ data, loading, onCancel }) {

  const columns = useMemo(() => [
    {
      name: 'Uploaded',
      selector: row => row.uploadDate,
      sortable: true,
      grow: 1,
      minWidth: '120px',
      cell: row => (
        <div className="ft-date-cell">
          <Calendar size={12} /> {row.formattedDate}
        </div>
      )
    },
    {
      name: 'File Name',
      selector: row => row.filename,
      sortable: true,
      grow: 3,
      minWidth: '200px',
      cell: row => (
        <div className="ft-file-wrapper">
          <div className="ft-ext-badge">
            {row.ext}
          </div>
          <span title={row.filename} className="ft-filename">
            {row.filename.length >= 50 ? `${row.filename.slice(0, 20)}...` : row.filename}
          </span>
        </div>
      )
    },
    {
      name: 'ID',
      selector: row => row.fileId,
      width: '90px',
      cell: row => <span className="ft-id-cell">{row.fileId}</span>
    },
    {
      name: 'Size',
      selector: row => row.fileSize,
      sortable: true,
      width: '90px',
      cell: row => row.formattedSize
    },
    {
      name: 'Status',
      selector: row => row.status,
      grow: 1,
      minWidth: '140px',
      cell: row => (
        <div
          className="ft-status-pill"
          style={{ background: row.statusObj.color, color: row.statusObj.text }}
        >
          {row.statusObj.icon} {row.statusObj.label}
        </div>
      )
    },
    {
      name: 'Time Left',
      grow: 1,
      minWidth: '120px',
      cell: row => row.timeLeft ? (
        <span className="ft-time-active">
          {row.timeLeft}
        </span>
      ) : <span className="ft-text-muted">-</span>
    },
    {
      name: 'Downloads',
      selector: row => row.downloadsCurrent,
      width: '110px',
      cell: row => (
        <div className="ft-downloads-cell">
          <Download size={12} />
          {row.downloadsCurrent} / {row.downloadsMax === -1 ? '∞' : row.downloadsMax}
        </div>
      )
    },
    {
      name: 'PIN',
      width: '80px',
      cell: row => row.pinCode ? (
        <span className="ft-pin-badge">
          <Key size={10} /> {row.pinCode}
        </span>
      ) : <span className="ft-text-muted">-</span>
    },
    {
      name: 'Group',
      grow: 1,
      minWidth: '120px',
      cell: row => row.distributedGroup ? (
        <span className="ft-group-badge">
          <Users size={12} /> {row.distributedGroup}
        </span>
      ) : <span className="ft-text-muted">-</span>
    },
    {
      name: 'Action',
      width: '80px',
      button: true,
      cell: row => (
        <button
          onClick={() => row.isActive && onCancel(row.fileId)}
          disabled={!row.isActive}
          className={`ft-action-btn ${row.isActive ? 'active' : 'disabled'}`}
        >
          <X size={16} />
        </button>
      )
    }
  ], [onCancel]);


  const customStyles = {
    headCells: {
      style: {
        paddingLeft: '12px', paddingRight: '12px',
        color: '#64748b', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase',
        borderBottom: '2px solid #e2e8f0',
      },
    },
    rows: {
      style: {
        minHeight: '60px', fontSize: '13px', color: '#334155',
        '&:not(:last-of-type)': { borderBottom: '1px solid #f8fafc' },
      },
    },
    cells: {
      style: {
        paddingLeft: '12px', paddingRight: '12px',
      }
    },
    pagination: { style: { borderTop: '1px solid #f1f5f9' } },
  };

  return (
    <DataTable
      columns={columns}
      data={data}
      progressPending={loading}
      pagination
      paginationPerPage={8}
      customStyles={customStyles}
      highlightOnHover
    />
  );
}