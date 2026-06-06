import { useState, useEffect } from 'react';
import { Activity, Download, ListPlus, Mail, LogOut, CheckCircle2, Clock, AlertTriangle, Zap, Server } from 'lucide-react';
import { UrlStatus } from '../types';
import { cn } from '../lib/utils';

export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [urlsInput, setUrlsInput] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [statuses, setStatuses] = useState<UrlStatus[]>([]);

  const fetchStatuses = async () => {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = await res.json();
        setStatuses(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStatuses();
    const interval = setInterval(fetchStatuses, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlsInput.trim()) return;

    setLoading(true);
    const urls = urlsInput.split('\n').map(u => u.trim()).filter(u => u);

    try {
      await fetch('/api/boost', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify({ urls, email })
      });
      setUrlsInput('');
      fetchStatuses();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (statuses.length === 0) return;
    const header = "URL,Batch ID,Status,Last Updated\n";
    const csv = statuses.map(s => `"${s.url}","${s.batchId}","${s.status}","${s.lastUpdated}"`).join('\n');
    const blob = new Blob([header + csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zindexing_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Zap className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">SEO Bagpack</span>
              <span className="ml-2 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                 Pro Indexing
              </span>
            </div>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-1.5 text-sm font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
                  <Server className="w-4 h-4" />
                  API Active
               </div>
               <button
                  onClick={onLogout}
                  className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-700"
               >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
               </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Submission Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="p-6 border-b border-gray-100 bg-gray-50/50">
               <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                 <ListPlus className="w-5 h-5 text-gray-400" />
                 Submit URLs
               </h2>
               <p className="text-sm text-gray-500 mt-1">
                 Push links instantly to Google Bots
               </p>
             </div>
             
             <form className="p-6 space-y-5" onSubmit={handleSubmit}>
                <div>
                   <label htmlFor="urls" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Target URLs (One per line)
                   </label>
                   <textarea
                     id="urls"
                     rows={6}
                     className="block w-full rounded-md border-0 py-2.5 px-3 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm font-mono"
                     placeholder="https://yoursite.com/new-page&#10;https://yoursite.com/update"
                     value={urlsInput}
                     onChange={(e) => setUrlsInput(e.target.value)}
                     required
                   />
                </div>

                <div>
                   <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
                      Notification Email
                   </label>
                   <div className="relative rounded-md shadow-sm">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Mail className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        id="email"
                        className="block w-full rounded-md border-0 py-2.5 pl-10 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm"
                        placeholder="reports@agency.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                   </div>
                   <p className="mt-1.5 text-xs text-gray-500">Receive an automated batch report upon completion.</p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading || !urlsInput.trim()}
                    className="w-full flex items-center justify-center gap-2 rounded-md bg-blue-600 px-3.5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 transition-colors"
                  >
                    {loading ? <Clock className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
                    {loading ? 'Queuing for index...' : 'Trigger Instant Crawl'}
                  </button>
                </div>
             </form>
          </div>
        </div>

        {/* Right column: Dashboard & Stats */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
               <div>
                  <h2 className="text-lg font-semibold text-gray-900">Real-Time Monitor</h2>
                  <p className="text-sm text-gray-500 mt-1">Live Zindexing API Dashboard</p>
               </div>
               <button
                  onClick={handleExport}
                  disabled={statuses.length === 0}
                  className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50 transition-colors"
               >
                 <Download className="w-4 h-4 text-gray-500" />
                 Export Report
               </button>
             </div>
             
             <div className="overflow-x-auto min-h-[400px]">
               <table className="min-w-full divide-y divide-gray-200 text-sm">
                 <thead className="bg-gray-50">
                   <tr>
                     <th className="px-6 py-3.5 text-left font-semibold text-gray-900">Submitted URL</th>
                     <th className="px-6 py-3.5 text-left font-semibold text-gray-900">Batch ID</th>
                     <th className="px-6 py-3.5 text-left font-semibold text-gray-900">Status</th>
                     <th className="px-6 py-3.5 text-left font-semibold text-gray-900">Timestamp</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-gray-200 bg-white">
                   {statuses.length === 0 ? (
                     <tr>
                       <td colSpan={4} className="px-6 py-28 text-center text-gray-500">
                          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 mb-4">
                            <Activity className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-base font-medium text-gray-900">No URLs submitted yet</p>
                          <p className="mt-1 text-sm text-gray-500">Enter target URLs in the form to begin monitoring.</p>
                       </td>
                     </tr>
                   ) : (
                     statuses.map((item) => (
                       <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                         <td className="px-6 py-4 whitespace-nowrap text-gray-900 font-mono text-xs">
                            {item.url.length > 45 ? item.url.substring(0, 42) + '...' : item.url}
                         </td>
                         <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-xs font-mono">
                            {item.batchId}
                         </td>
                         <td className="px-6 py-4 whitespace-nowrap">
                            <span className={cn(
                               "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
                               item.status === 'success' ? "bg-green-50 text-green-700 ring-green-600/20" :
                               item.status === 'pending' ? "bg-yellow-50 text-yellow-800 ring-yellow-600/20" :
                               "bg-red-50 text-red-700 ring-red-600/10"
                            )}>
                               {item.status === 'success' && <CheckCircle2 className="w-3.5 h-3.5" />}
                               {item.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                               {item.status === 'failed' && <AlertTriangle className="w-3.5 h-3.5" />}
                               {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                            </span>
                         </td>
                         <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-xs">
                            {new Date(item.lastUpdated).toLocaleTimeString()}
                         </td>
                       </tr>
                     ))
                   )}
                 </tbody>
               </table>
             </div>
           </div>
        </div>
      </main>
    </div>
  );
}
