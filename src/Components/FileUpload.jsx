import React, { useState } from 'react';
import { Paperclip, FileText, Image as ImageIcon, FileSpreadsheet, X, Loader2, ExternalLink } from 'lucide-react';
import api from '../utils/api';

const FileUpload = ({ attachmentUrl, onUploadComplete, onRemove }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size exceeds 10MB limit.");
      return;
    }

    setUploadError("");
    setIsUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Direct axios post to handle multipart/form-data properly
      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data?.success) {
        // Derive root URL from API base URL (remove /api suffix)
        const apiBase = import.meta.env.VITE_API_BASE_URL;
        const rootUrl = apiBase.endsWith('/api') ? apiBase.slice(0, -4) : apiBase;
        const fullUrl = `${rootUrl}${response.data.fileUrl}`;
        onUploadComplete(fullUrl);
      } else {
        setUploadError(response.data?.message || "Upload failed");
      }
    } catch (err) {
      console.error("File upload error:", err);
      setUploadError(err.response?.data?.message || "Error uploading file");
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = (url) => {
    if (!url) return <Paperclip size={18} />;
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.endsWith('.pdf')) return <FileText size={18} className="text-red-500" />;
    if (lowerUrl.match(/\.(jpeg|jpg|png|gif)$/)) return <ImageIcon size={18} className="text-blue-500" />;
    if (lowerUrl.match(/\.(xls|xlsx)$/)) return <FileSpreadsheet size={18} className="text-green-600" />;
    return <Paperclip size={18} />;
  };

  const getFileName = (url) => {
    if (!url) return "";
    const parts = url.split('/');
    return parts[parts.length - 1];
  };

  return (
    <div className="w-full">
      <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">File Attachment</label>
      
      {attachmentUrl ? (
        <div className="flex items-center justify-between border border-slate-200 rounded-lg p-2" style={{ background: '#F8FAFC', minHeight: '44px' }}>
          <div className="flex items-center gap-2 overflow-hidden">
            {getFileIcon(attachmentUrl)}
            <span className="text-sm text-slate-700 truncate" title={getFileName(attachmentUrl)}>
              {getFileName(attachmentUrl)}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <a 
              href={attachmentUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"
              title="View File"
            >
              <ExternalLink size={16} />
            </a>
            <button 
              type="button"
              onClick={onRemove}
              className="p-1.5 text-red-500 hover:bg-red-50 rounded transition"
              title="Remove File"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="relative">
          <input
            type="file"
            id="file-upload"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.xls,.xlsx"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <label
            htmlFor="file-upload"
            className={`flex items-center gap-2 w-full border border-slate-200 border-dashed rounded-lg px-3 py-2 text-sm cursor-pointer hover:bg-slate-50 transition-all ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{ minHeight: '44px' }}
          >
            {isUploading ? <Loader2 size={16} className="animate-spin text-slate-500" /> : <Paperclip size={16} className="text-slate-500" />}
            <span className={isUploading ? "text-slate-500" : "text-slate-600"}>
              {isUploading ? "Uploading..." : "Click to upload file (PDF, Image, Excel max 10MB)"}
            </span>
          </label>
        </div>
      )}
      {uploadError && <p className="text-xs text-red-500 mt-1">{uploadError}</p>}
    </div>
  );
};

export default FileUpload;
