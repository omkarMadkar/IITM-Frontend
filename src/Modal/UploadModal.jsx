import React, { useState, useEffect } from "react";
import {
  X,
  Upload,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Download,
  Search,
} from "lucide-react";
import api from "../utils/api";

const UploadModal = ({ isOpen, onClose, moduleType, refreshData }) => {
  const [activeTab, setActiveTab] = useState("excel");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // For Image Attachment Tab
  const [searchQuery, setSearchQuery] = useState("");
  const [records, setRecords] = useState([]);
  const [selectedRecordId, setSelectedRecordId] = useState("");
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setFile(null);
      setMessage(null);
      setError(null);
      setActiveTab("excel");
      setSearchQuery("");
      setRecords([]);
      setSelectedRecordId("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (activeTab === "image" && searchQuery.length > 2) {
      const fetchRecords = async () => {
        setSearching(true);
        try {
          const endpoint = `/${moduleType}`;
          const res = await api.get(endpoint, {
            params: { search: searchQuery, limit: 10 },
          });
          setRecords(res.data?.data || []);
        } catch (err) {
          console.error("Failed to fetch records:", err);
        } finally {
          setSearching(false);
        }
      };
      const debounce = setTimeout(fetchRecords, 500);
      return () => clearTimeout(debounce);
    }
  }, [searchQuery, activeTab, moduleType]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setMessage(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    if (activeTab === "image" && !selectedRecordId) {
      setError("Please select a record to attach the image to.");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    if (activeTab === "image") {
      formData.append("recordId", selectedRecordId);
    }

    // Determine endpoint based on module and tab
    let endpoint = `/${moduleType}/upload/`;
    if (activeTab === "excel") endpoint += "excel";
    else if (activeTab === "pdf") endpoint += "pdf";
    else if (activeTab === "image") endpoint += "image";

    try {
      const res = await api.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        setMessage(res.data.message || `Successfully uploaded file.`);
        setFile(null);
        refreshData();
      } else {
        setError(res.data.message || "Failed to process the upload.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred during upload.");
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = async () => {
    try {
      const res = await api.get(`/${moduleType}/template`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${moduleType}_template.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert("Failed to download template.");
    }
  };

  const getRecordTitle = (r) => {
    if (moduleType === "books") return r.title;
    if (moduleType === "abstracts") return r.title;  // Articles use 'title' in Abstract model
    if (moduleType === "periodicals") return r.title;
    return r.title || r._id;
  };

  const getModuleLabel = () => {
    if (moduleType === "books") return "Books";
    if (moduleType === "abstracts") return "Articles";
    if (moduleType === "periodicals") return "Journals";
    return moduleType;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-slate-50">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Upload className="w-5 h-5 text-amber-500" />
            Upload {getModuleLabel()} Data
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-full transition"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveTab("excel")}
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              activeTab === "excel"
                ? "bg-amber-50 text-amber-600 border-b-2 border-amber-500"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            📊 Excel Import (Primary)
          </button>
          <button
            onClick={() => setActiveTab("pdf")}
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              activeTab === "pdf"
                ? "bg-blue-50 text-blue-600 border-b-2 border-blue-500"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <FileText className="w-4 h-4" />
            📄 PDF Import
          </button>
          <button
            onClick={() => setActiveTab("image")}
            className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
              activeTab === "image"
                ? "bg-emerald-50 text-emerald-600 border-b-2 border-emerald-500"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            🖼️ Image Attach
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {/* Status Messages */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-start gap-3 text-sm border border-red-100">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block mb-1">Error processing upload</span>
                {error}
              </div>
            </div>
          )}
          {message && (
            <div className="mb-4 p-4 bg-emerald-50 text-emerald-700 rounded-lg flex items-center gap-3 text-sm border border-emerald-100">
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
              <span className="font-semibold">{message}</span>
            </div>
          )}

          {/* Tab 1: Excel Import */}
          {activeTab === "excel" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                <div className="text-sm text-blue-800">
                  <span className="font-semibold block mb-1">Recommended Method</span>
                  Use our standardized Excel template for 100% accurate bulk imports.
                </div>
                <button
                  onClick={downloadTemplate}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 transition shadow-sm text-sm font-medium whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  Download Template
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Select Excel File (.xlsx, .xls, .csv)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-slate-500
                      file:mr-4 file:py-2.5 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-amber-50 file:text-amber-600
                      hover:file:bg-amber-100 transition
                      border border-gray-200 rounded-lg bg-gray-50 cursor-pointer"
                  />
                </div>
                {file && (
                  <p className="mt-2 text-xs text-slate-500">
                    Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: PDF Import */}
          {activeTab === "pdf" && (
            <div className="space-y-6">
              <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 text-amber-800 text-sm">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <span className="font-semibold block">Important Notice</span>
                    PDF import only works with <b>structured library catalog format</b>. For best results and bulk uploading, please use the Excel import method.
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Select Data PDF File (.pdf)
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-2.5 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-600
                    hover:file:bg-blue-100 transition
                    border border-gray-200 rounded-lg bg-gray-50 cursor-pointer"
                />
                {file && (
                  <p className="mt-2 text-xs text-slate-500">
                    Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Image Attach */}
          {activeTab === "image" && (
            <div className="space-y-6">
              <div className="text-sm text-slate-600 mb-2">
                Attach an image cover or scanned document to an existing record.
              </div>

              {/* Record Selector */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  1. Search & Select Record
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title or ID..."
                    className="pl-9 w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                  {searching && <span className="absolute right-3 top-2.5 text-xs text-gray-400">Searching...</span>}
                </div>
                {records.length > 0 && !selectedRecordId && (
                  <div className="mt-2 border border-gray-200 rounded-md max-h-40 overflow-y-auto bg-white shadow-sm">
                    {records.map((r) => (
                      <div
                        key={r._id}
                        onClick={() => {
                          setSelectedRecordId(r._id);
                          setSearchQuery(getRecordTitle(r));
                          setRecords([]);
                        }}
                        className="p-2 text-sm hover:bg-slate-50 cursor-pointer border-b last:border-0 truncate"
                      >
                        {getRecordTitle(r)}
                      </div>
                    ))}
                  </div>
                )}
                {selectedRecordId && (
                  <div className="mt-2 text-sm text-emerald-600 font-medium flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Record selected
                    <button 
                      onClick={() => {
                        setSelectedRecordId("");
                        setSearchQuery("");
                      }}
                      className="ml-2 text-xs text-blue-500 underline"
                    >
                      Change
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  2. Select Image File (.jpg, .jpeg, .png)
                </label>
                <input
                  type="file"
                  accept=".jpg, .jpeg, .png"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-2.5 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-emerald-50 file:text-emerald-600
                    hover:file:bg-emerald-100 transition
                    border border-gray-200 rounded-lg bg-gray-50 cursor-pointer"
                />
                {file && (
                  <p className="mt-2 text-xs text-slate-500">
                    Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition text-sm font-medium"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={loading || !file || (activeTab === "image" && !selectedRecordId)}
            className={`px-6 py-2 rounded-lg text-white font-medium transition shadow-sm text-sm flex items-center gap-2
              ${
                loading || !file || (activeTab === "image" && !selectedRecordId)
                  ? "bg-gray-400 cursor-not-allowed"
                  : activeTab === "excel"
                  ? "bg-amber-500 hover:bg-amber-600"
                  : activeTab === "pdf"
                  ? "bg-blue-600 hover:bg-blue-700"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
          >
            {loading ? (
              <>
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                Processing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Import {activeTab === "excel" ? "Excel" : activeTab === "pdf" ? "PDF" : "Image"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
