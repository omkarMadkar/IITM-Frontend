import React, { useState, useEffect } from "react";
import { 
  Search, 
  Book, 
  FileText, 
  Layers, 
  Globe, 
  Filter, 
  ChevronDown, 
  SearchIcon,
  BookOpen,
  Hash,
  Info
} from "lucide-react";
import api from "../utils/api";
import internshipLogo from "../assets/internship_logo.png";

const PublicSearch = () => {
  const [activeTab, setActiveTab] = useState("SEARCH"); // SEARCH, BROWSE, JOURNALS, ISBN
  const [searchBy, setSearchBy] = useState("Title");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("all"); // all, books, abstracts, periodicals
  const [language, setLanguage] = useState("All");
  const [journalType, setJournalType] = useState("All Journals");

  // Options for dropdowns
  const browseOptions = ["Author", "Title", "Classified", "Subject", "Publisher"];
  const searchByOptions = ["Title", "Author", "Publisher", "DOI", "Keywords", "ISBN"];
  const journalTypes = ["All Journals", "Current Journals", "E-Journals"];
  const languages = ["All", "English", "Hindi", "Marathi", "Others"];

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setResults([]);

    try {
      let allResults = [];
      
      // We fetch from all three endpoints if category is 'all'
      const endpoints = [];
      if (category === "all" || category === "books") endpoints.push({ path: "/books", type: "Book" });
      if (category === "all" || category === "abstracts") endpoints.push({ path: "/abstracts", type: "Article" });
      if (category === "all" || category === "periodicals") endpoints.push({ path: "/periodicals", type: "Journal" });

      const requests = endpoints.map(ep => 
        api.get(ep.path, { 
          params: { 
            search: query,
            limit: 20 
          } 
        }).then(res => ({ data: res.data?.data || [], type: ep.type }))
      );

      const responses = await Promise.all(requests);
      responses.forEach(res => {
        const tagged = res.data.map(item => ({ ...item, resultType: res.type }));
        allResults = [...allResults, ...tagged];
      });

      setResults(allResults);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query.length > 2) {
      const debounce = setTimeout(handleSearch, 500);
      return () => clearTimeout(debounce);
    }
  }, [query, category]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] font-sans text-slate-800">
      {/* Header / Nav */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <img src={internshipLogo} alt="Knowledge Center Logo" className="h-10 w-auto" />
          <div className="h-6 w-[1px] bg-slate-200 hidden md:block"></div>
          <h1 className="text-xl font-bold text-slate-900 hidden md:block tracking-tight">
            Knowledge Center <span className="text-indigo-600">OPAC</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition">How to Search</button>
          <a href="/login" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition shadow-md shadow-indigo-100">
            Staff Login
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Search Panel */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          {/* Tabs */}
          <div className="flex bg-slate-50 border-b border-slate-100">
            {["SEARCH", "BROWSE", "JOURNALS", "ISBN"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-4 text-sm font-bold tracking-widest transition-all duration-300 ${
                  activeTab === tab 
                  ? "bg-rose-100 text-rose-800 border-b-2 border-rose-500" 
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-100/50"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Search Controls */}
          <div className="p-8">
            {activeTab === "SEARCH" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="col-span-1">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Search By</label>
                    <div className="relative">
                      <select 
                        value={searchBy}
                        onChange={(e) => setSearchBy(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl appearance-none focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm font-medium"
                      >
                        {searchByOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div className="col-span-1 md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Keywords / Title</label>
                    <div className="relative">
                      <SearchIcon className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                      <input 
                        type="text"
                        placeholder={`Search by ${searchBy}...`}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm font-medium"
                      />
                    </div>
                  </div>
                  <div className="col-span-1 flex flex-col justify-end">
                    <button 
                      onClick={handleSearch}
                      className="w-full py-3 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-700 transition shadow-lg shadow-rose-200 flex items-center justify-center gap-2"
                    >
                      <SearchIcon className="w-4 h-4" />
                      Search Now
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider self-center mr-2">Quick Filters:</span>
                  {[
                    { id: "all", label: "All Items", icon: Layers },
                    { id: "books", label: "Books", icon: Book },
                    { id: "abstracts", label: "Articles", icon: FileText },
                    { id: "periodicals", label: "Journals", icon: Globe }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 transition-all ${
                        category === cat.id 
                        ? "bg-rose-600 text-white shadow-md shadow-rose-100 scale-105" 
                        : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      <cat.icon className="w-3.5 h-3.5" />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "BROWSE" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="flex flex-col md:flex-row gap-6 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Browse by</label>
                    <div className="relative">
                      <select 
                        className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl appearance-none focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm font-medium"
                      >
                        {browseOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div className="flex-[2] w-full">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start At</label>
                    <div className="relative">
                      <input 
                        type="text"
                        placeholder="Enter starting character or name..."
                        className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm font-medium"
                      />
                      <SearchIcon className="absolute right-4 top-3.5 w-5 h-5 text-slate-300" />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-400 italic">Example: Select 'Author' and type 'S' to see all authors starting with S.</p>
              </div>
            )}

            {activeTab === "JOURNALS" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Journals-Type</label>
                    <div className="relative">
                      <select 
                        value={journalType}
                        onChange={(e) => setJournalType(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl appearance-none focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm font-medium"
                      >
                        {journalTypes.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Language</label>
                    <div className="relative">
                      <select 
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl appearance-none focus:ring-2 focus:ring-rose-500 outline-none transition-all text-sm font-medium"
                      >
                        {languages.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "ISBN" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="max-w-md mx-auto text-center">
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 text-center">Enter ISBN-10 or ISBN-13</label>
                  <div className="relative mb-4">
                    <Hash className="absolute left-4 top-3.5 w-5 h-5 text-slate-300" />
                    <input 
                      type="text"
                      placeholder="e.g. 978-0134685991"
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-rose-500 outline-none transition-all text-lg font-bold text-slate-700 text-center tracking-widest"
                    />
                  </div>
                  <button className="px-8 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 transition shadow-lg">Verify ISBN</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Section */}
        <div className="mt-12 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">
              {loading ? "Searching..." : results.length > 0 ? `Found ${results.length} results` : "Start searching to see results"}
            </h3>
            <div className="flex gap-2">
              <button className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-rose-600 transition">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-32 bg-white border border-slate-100 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.map((item, idx) => (
                <div 
                  key={idx} 
                  className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group relative overflow-hidden"
                >
                  <div className={`absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white ${
                    item.resultType === "Book" ? "bg-blue-500" : item.resultType === "Article" ? "bg-emerald-500" : "bg-purple-500"
                  }`}>
                    {item.resultType}
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="w-16 h-20 bg-slate-50 rounded-lg flex items-center justify-center text-slate-200 group-hover:text-rose-200 transition">
                      {item.resultType === "Book" ? <BookOpen className="w-8 h-8" /> : item.resultType === "Article" ? <FileText className="w-8 h-8" /> : <Globe className="w-8 h-8" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-900 group-hover:text-rose-600 transition truncate mb-1">
                        {item.title}
                      </h4>
                      <p className="text-sm text-slate-500 mb-2 truncate">
                        {item.authors?.join(", ") || item.publisher || item.journal || "No details available"}
                      </p>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500">{item.year || item.publDt || "N/A"}</span>
                        <span className="text-[10px] font-bold text-slate-400">{item.isbn || item.issn || item.aaNumber || ""}</span>
                      </div>
                    </div>
                  </div>
                  
                  <button className="mt-4 w-full py-2 bg-slate-50 text-slate-600 text-xs font-bold rounded-lg hover:bg-rose-50 hover:text-rose-600 transition flex items-center justify-center gap-2">
                    <Info className="w-3.5 h-3.5" />
                    View Complete Details
                  </button>
                </div>
              ))}
            </div>
          ) : (
            !loading && query.length > 2 && (
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-medium">No results found for "{query}"</p>
                <button onClick={() => setQuery("")} className="mt-4 text-rose-600 font-bold text-sm">Clear Search</button>
              </div>
            )
          )}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 border-t border-slate-100 py-12 px-6 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <img src={internshipLogo} alt="Knowledge Center Logo" className="h-8 mb-6" />
            <p className="text-sm text-slate-400 leading-relaxed">
              Empowering research and education through digital knowledge sharing. Our library holds over 10,000+ technical assets.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <h5 className="font-bold text-slate-800 text-sm">Modules</h5>
              <ul className="text-sm text-slate-500 space-y-2">
                <li className="hover:text-rose-600 cursor-pointer">Technical Books</li>
                <li className="hover:text-rose-600 cursor-pointer">Research Papers</li>
                <li className="hover:text-rose-600 cursor-pointer">Global Journals</li>
              </ul>
            </div>
            <div className="space-y-4">
              <h5 className="font-bold text-slate-800 text-sm">Support</h5>
              <ul className="text-sm text-slate-500 space-y-2">
                <li className="hover:text-rose-600 cursor-pointer">Help Center</li>
                <li className="hover:text-rose-600 cursor-pointer">Contact Us</li>
                <li className="hover:text-rose-600 cursor-pointer">Feedback</li>
              </ul>
            </div>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl">
            <h5 className="font-bold text-slate-800 text-sm mb-2">Visit the Library</h5>
            <p className="text-xs text-slate-500 leading-relaxed">
              IITM Knowledge Center<br />
              Pune-Mumbai Expressway<br />
              Open: Mon-Fri (9:00 AM - 6:00 PM)
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto mt-12 pt-8 border-t border-slate-50 text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
          &copy; 2026 IITM Knowledge Center. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
};

export default PublicSearch;
