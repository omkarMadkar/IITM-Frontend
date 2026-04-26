import React, { useState, useEffect } from "react";
import FileUpload from "../Components/FileUpload";
import { X, BookOpen, Layers, Info, Link as LinkIcon, ClipboardList } from "lucide-react";
import api from "../utils/api";

const BookModal = ({ onClose, editingId, refreshData }) => {
  const [formData, setFormData] = useState({
    title: "",
    stmtRes: "",
    mainEntPrsnl: "",
    mainEntCorp: "",
    addEnt: "",
    edition: "",
    publPlc: "",
    publisher: "",
    publDt: "",
    pages: "",
    serNote: "",
    notes: "",
    isbn: "",
    lccNo: "",
    url: "",
    altTitle: "",
    classNo: "",
    bookNo: "",
    subject: "",
    doi: "",
    price: "",
    status: "Active",
    accessLevel: "Display",
    attachmentUrl: "",
  });

  useEffect(() => {
    if (editingId) {
      const fetchSingle = async () => {
        try {
          const res = await api.get(`/books/${editingId}`);
          const item = res.data.data;
          setFormData({
            ...item,
            subject: Array.isArray(item.subject) ? item.subject.join(", ") : item.subject,
          });
        } catch (error) {
          console.error("Error fetching book", error);
        }
      };
      fetchSingle();
    }
  }, [editingId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || formData.title.trim() === "") {
      alert("Title is required!");
      return;
    }

    try {
      const payload = {
        ...formData,
        subject: formData.subject ? formData.subject.split(",").map(s => s.trim()) : [],
      };

      if (editingId) {
        await api.put(`/books/${editingId}`, payload);
      } else {
        await api.post(`/books`, payload);
      }
      refreshData();
      onClose();
    } catch (error) {
      alert(error.response?.data?.message || "Error saving data.");
    }
  };

  const inputClass = "w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-orange-500 outline-none transition-all";
  const requiredInputClass = "w-full border border-orange-300 bg-orange-50 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-orange-500 outline-none transition-all";
  const labelClass = "block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1";
  
  const ListIconBtn = () => (
    <button type="button" className="absolute right-2 top-[30px] text-gray-400 hover:text-orange-500 transition">
      <ClipboardList size={16} />
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-5 border-b bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {editingId ? "Edit Book" : "Add New Book"}
            </h2>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mt-1">
              Library Cataloguing System
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-8 bg-white">

          {/* TOP: DOI & URL Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">DOI</label>
              <input
                className="w-full border border-blue-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                style={{ background: '#EBF5FB', height: '44px' }}
                value={formData.doi}
                onChange={(e) => setFormData({ ...formData, doi: e.target.value })}
                placeholder="e.g. 10.4271/R-199"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">URL</label>
              <input
                className="w-full border border-green-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-green-500 outline-none transition-all"
                style={{ background: '#EAFAF1', height: '44px' }}
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            
            {/* File Attachment Field */}
            <FileUpload 
              attachmentUrl={formData.attachmentUrl} 
              onUploadComplete={(url) => setFormData({ ...formData, attachmentUrl: url })}
              onRemove={() => setFormData({ ...formData, attachmentUrl: "" })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            
            {/* LEFT COLUMN: Bibliographic Information */}
            <div className="space-y-5">
              <div className="flex items-center gap-2 mb-2 text-orange-600 border-b border-orange-100 pb-2">
                <BookOpen size={18} />
                <h3 className="font-bold text-xs uppercase tracking-[0.2em]">Bibliographic Information</h3>
              </div>
              
              <div>
                <label className={labelClass}>Title <span className="text-red-500">*</span></label>
                <textarea
                  required
                  rows={2}
                  className={requiredInputClass}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className={labelClass}>Statement of Responsibility (Stmt Res)</label>
                <textarea
                  rows={2}
                  className={`${inputClass} resize-none`}
                  value={formData.stmtRes}
                  onChange={(e) => setFormData({ ...formData, stmtRes: e.target.value })}
                />
              </div>

              <div className="relative">
                <label className={labelClass}>Main Entry - Personal (Main Ent - Prsnl)</label>
                <input
                  className={`${inputClass} pr-8`}
                  value={formData.mainEntPrsnl}
                  onChange={(e) => setFormData({ ...formData, mainEntPrsnl: e.target.value })}
                />
                <ListIconBtn />
              </div>

              <div className="relative">
                <label className={labelClass}>Main Entry - Corporate (Main Ent - Corp)</label>
                <input
                  className={`${inputClass} pr-8`}
                  value={formData.mainEntCorp}
                  onChange={(e) => setFormData({ ...formData, mainEntCorp: e.target.value })}
                />
                <ListIconBtn />
              </div>

              <div className="relative">
                <label className={labelClass}>Additional Entry (Add. Ent)</label>
                <input
                  className={`${inputClass} pr-8`}
                  value={formData.addEnt}
                  onChange={(e) => setFormData({ ...formData, addEnt: e.target.value })}
                />
                <ListIconBtn />
              </div>

              <div>
                <label className={labelClass}>Edition</label>
                <input
                  className={inputClass}
                  value={formData.edition}
                  onChange={(e) => setFormData({ ...formData, edition: e.target.value })}
                />
              </div>

              <div className="relative">
                <label className={labelClass}>Publication Place (Publ Plc)</label>
                <input
                  className={`${inputClass} pr-8`}
                  value={formData.publPlc}
                  onChange={(e) => setFormData({ ...formData, publPlc: e.target.value })}
                />
                <ListIconBtn />
              </div>

              <div className="relative">
                <label className={labelClass}>Publisher (Publ.)</label>
                <input
                  className={`${inputClass} pr-8`}
                  value={formData.publisher}
                  onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                />
                <ListIconBtn />
              </div>
            </div>

            {/* RIGHT COLUMN: Mixed sections */}
            <div className="space-y-8">
              
              {/* Right Column top: Continuation of Biblio / details */}
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Publication Date (Publ Dt)</label>
                    <input
                      className={inputClass}
                      value={formData.publDt}
                      onChange={(e) => setFormData({ ...formData, publDt: e.target.value })}
                      placeholder="e.g. 2004"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Pages</label>
                    <input
                      type="number"
                      className={inputClass}
                      value={formData.pages}
                      onChange={(e) => setFormData({ ...formData, pages: e.target.value })}
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className={labelClass}>Series Note (Ser Note)</label>
                  <input
                    className={`${inputClass} pr-8`}
                    value={formData.serNote}
                    onChange={(e) => setFormData({ ...formData, serNote: e.target.value })}
                  />
                  <ListIconBtn />
                </div>

                <div>
                  <label className={labelClass}>Notes</label>
                  <textarea
                    rows={2}
                    className={`${inputClass} resize-none`}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>ISBN</label>
                    <input
                      className={inputClass}
                      value={formData.isbn}
                      onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>LCC No.</label>
                    <input
                      className={inputClass}
                      value={formData.lccNo}
                      onChange={(e) => setFormData({ ...formData, lccNo: e.target.value })}
                    />
                  </div>
                </div>



                <div>
                  <label className={labelClass}>Alternate Title (Alt. Ttl.)</label>
                  <input
                    className={inputClass}
                    value={formData.altTitle}
                    onChange={(e) => setFormData({ ...formData, altTitle: e.target.value })}
                  />
                </div>
              </div>

              {/* SECTION 2: CLASSIFICATION */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2 text-teal-600 border-b border-teal-100 pb-2">
                  <Layers size={18} />
                  <h3 className="font-bold text-xs uppercase tracking-[0.2em]">Classification</h3>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Class No</label>
                    <input
                      className={inputClass}
                      value={formData.classNo}
                      onChange={(e) => setFormData({ ...formData, classNo: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Book No</label>
                    <input
                      className={inputClass}
                      value={formData.bookNo}
                      onChange={(e) => setFormData({ ...formData, bookNo: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Subject</label>
                    <input
                      className={inputClass}
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="tag1, tag2"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: ADDITIONAL INFO */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-2 text-emerald-600 border-b border-emerald-100 pb-2">
                  <Info size={18} />
                  <h3 className="font-bold text-xs uppercase tracking-[0.2em]">Additional Info</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <label className={labelClass}>Price (₹)</label>
                    <input
                      type="number"
                      className={inputClass}
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Status</label>
                    <select
                      className={inputClass}
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Withdrawn">Withdrawn</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Access Level</label>
                    <select
                      className={inputClass}
                      value={formData.accessLevel}
                      onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value })}
                    >
                      <option value="Display">Display</option>
                      <option value="Partial">Partial</option>
                      <option value="Full">Full</option>
                    </select>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-6 border-t bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition-all"
          >
            Discard
          </button>
          <button
            onClick={handleSubmit}
            className="px-12 py-2.5 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-lg shadow-orange-100 transition-all"
          >
            {editingId ? "Update Book" : "Create Book"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookModal;
