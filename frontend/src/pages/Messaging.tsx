import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Send, 
  History, 
  Search, 
  CheckSquare,
  Mail,
  Clock,
  Layout,
  Link as LinkIcon, 
  Image as ImageIcon, 
  Video, 
  Paperclip,
  Users as UsersIcon,
  X,
  PlusSquare,
  CheckCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../utils/api';
import ColorfulCard from '../components/messaging/ColorfulCard';

interface Message {
  _id: string;
  title: string;
  content: string;
  sender: { username?: string; email?: string } | string;
  recipients: string | any[];
  recipientCount: number;
  templateName: string;
  isRead: boolean;
  createdAt: string;
}

interface MessageStats {
  today: number;
  yesterday: number;
  thisMonth: number;
  lastMonth: number;
  thisYear: number;
  allTime: number;
}

interface Group {
  _id: string;
  name: string;
  description: string;
  members: any[];
}

interface User {
  _id: string;
  username: string;
  email: string;
}

interface MessageTemplate {
  _id: string;
  title: string;
  content: string;
  category: string;
  templateType: string;
  priority: string;
  questions?: {
    text: string;
    choices: { text: string; isCorrect: boolean }[];
  }[];
}

const Messaging: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'send';
  const setActiveTab = (tab: string) => setSearchParams({ tab });
  
  // Data State
  const [history, setHistory] = useState<Message[]>([]);
  const [stats, setStats] = useState<MessageStats>({ today: 0, yesterday: 0, thisMonth: 0, lastMonth: 0, thisYear: 0, allTime: 0 });
  const [groups, setGroups] = useState<Group[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeHistoryFilter, setActiveHistoryFilter] = useState('All Time');

  // Send Message State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [recipient, setRecipient] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [selectedTemplateForSend, setSelectedTemplateForSend] = useState('');

  // Groups State
  const [groupName, setGroupName] = useState('');
  const [groupSearch, setGroupSearch] = useState('');
  const [groupUsersCheck, setGroupUsersCheck] = useState(false);

  // Templates State
  const [templateName, setTemplateName] = useState('');
  const [templateType, setTemplateType] = useState('Standard message');
  const [templateContent, setTemplateContent] = useState('');
  const [templatePriority, setTemplatePriority] = useState('Normal');
  const [mcqQuestions, setMcqQuestions] = useState<{ text: string; choices: { text: string; isCorrect: boolean }[] }[]>([]);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);

  // Modal State
  const [viewingMessage, setViewingMessage] = useState<Message | null>(null);
  const [viewingReport, setViewingReport] = useState<Message | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      const [historyRes, statsRes, groupsRes, templatesRes, usersRes] = await Promise.all([
        api.get('/messages/history'),
        api.get('/messages/stats'),
        api.get('/messages/groups'),
        api.get('/messages/templates'),
        api.get('/users')
      ]);
      
      setHistory(Array.isArray(historyRes) ? historyRes : []);
      setStats(statsRes || { today: 0, yesterday: 0, thisMonth: 0, lastMonth: 0, thisYear: 0, allTime: 0 });
      setGroups(Array.isArray(groupsRes) ? groupsRes : []);
      setTemplates(Array.isArray(templatesRes) ? templatesRes : []);
      setUsers(Array.isArray(usersRes) ? usersRes : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!title.trim() || !content.trim()) return;
    setIsSending(true);
    try {
      await api.post('/messages', {
        title,
        content,
        recipients: recipient || 'Users (1)',
        isPrivate,
        sender: users[0]?._id,
        templateName: templates.find(t => t._id === selectedTemplateForSend)?.title || 'No template/template deleted'
      });
      setTitle('');
      setContent('');
      setRecipient('');
      setIsPrivate(false);
      setSelectedTemplateForSend('');
      fetchInitialData();
      setActiveTab('history');
      alert('Message sent successfully!');
    } catch (error) {
      alert('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const clearSendForm = () => {
    setTitle('');
    setContent('');
    setRecipient('');
    setIsPrivate(false);
    setSelectedTemplateForSend('');
  };

  const handleAddGroup = async () => {
    if (!groupName.trim()) return;
    try {
      await api.post('/messages/groups', {
        name: groupName,
        members: []
      });
      setGroupName('');
      fetchInitialData();
    } catch (error) {
      alert('Failed to add group');
    }
  };

  const handleAddTemplate = async () => {
    if (!templateName.trim() || !templateContent.trim()) return;
    try {
      const templateData = {
        title: templateName,
        content: templateContent,
        category: 'General',
        templateType,
        priority: templatePriority,
        questions: templateType === 'Multiple choice questionnaire' ? mcqQuestions : [],
        createdBy: users[0]?._id
      };

      if (editingTemplateId) {
        await api.put(`/messages/templates/${editingTemplateId}`, templateData);
      } else {
        await api.post('/messages/templates', templateData);
      }

      setTemplateName('');
      setTemplateContent('');
      setTemplateType('Standard message');
      setTemplatePriority('Normal');
      setMcqQuestions([]);
      setEditingTemplateId(null);
      fetchInitialData();
      alert(`Template ${editingTemplateId ? 'updated' : 'added'} successfully!`);
    } catch (error) {
      alert(`Failed to ${editingTemplateId ? 'update' : 'add'} template`);
    }
  };

  const handleSelectTemplate = (t: MessageTemplate) => {
    setEditingTemplateId(t._id);
    setTemplateName(t.title);
    setTemplateContent(t.content);
    setTemplateType(t.templateType);
    setTemplatePriority(t.priority);
    setMcqQuestions(t.questions || []);
  };

  const handleClearTemplate = () => {
    setEditingTemplateId(null);
    setTemplateName('');
    setTemplateContent('');
    setTemplateType('Standard message');
    setTemplatePriority('Normal');
    setMcqQuestions([]);
  };

  const handleAddQuestion = () => {
    setMcqQuestions([...mcqQuestions, { text: '', choices: [{ text: 'yes', isCorrect: true }, { text: 'no', isCorrect: false }] }]);
  };

  const handleRemoveQuestion = (index: number) => {
    const newQuestions = [...mcqQuestions];
    newQuestions.splice(index, 1);
    setMcqQuestions(newQuestions);
  };

  const handleAddChoice = (qIndex: number) => {
    const newQuestions = [...mcqQuestions];
    newQuestions[qIndex].choices.push({ text: '', isCorrect: false });
    setMcqQuestions(newQuestions);
  };
  const handleDeleteTemplate = async () => {
    if (!editingTemplateId) return;
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    try {
      await api.delete(`/messages/templates/${editingTemplateId}`);
      handleClearTemplate();
      fetchInitialData();
      alert('Template deleted successfully!');
    } catch (error) {
      alert('Failed to delete template');
    }
  };

  const getFilteredHistory = () => {
    const now = new Date();
    return history.filter(msg => {
      const msgDate = new Date(msg.createdAt);
      if (activeHistoryFilter === 'Today') {
        return msgDate.toDateString() === now.toDateString();
      }
      if (activeHistoryFilter === 'Yesterday') {
        const yesterday = new Date(now);
        yesterday.setDate(now.getDate() - 1);
        return msgDate.toDateString() === yesterday.toDateString();
      }
      if (activeHistoryFilter === 'This Month') {
        return msgDate.getMonth() === now.getMonth() && msgDate.getFullYear() === now.getFullYear();
      }
      if (activeHistoryFilter === 'Last Month') {
        const lastMonth = new Date(now);
        lastMonth.setMonth(now.getMonth() - 1);
        return msgDate.getMonth() === lastMonth.getMonth() && msgDate.getFullYear() === lastMonth.getFullYear();
      }
      if (activeHistoryFilter === 'This Year') {
        return msgDate.getFullYear() === now.getFullYear();
      }
      return true; // All Time
    });
  };

  const getSenderDisplay = (sender: any) => {
    if (sender && typeof sender === 'object') {
       if (sender.username) return sender.username;
       if (sender.email) return sender.email;
    }
    return String(sender || 'Unknown');
  };

  // Helper to dynamically build the report data from real message data
  const getDynamicReportData = (msg: Message) => {
    // Get sender full name dynamically from message object
    let name = '';
    if (msg.sender && typeof msg.sender === 'object') {
      if (msg.sender.username) name = msg.sender.username;
      else if (msg.sender.email) name = msg.sender.email.split('@')[0];
    } else if (typeof msg.sender === 'string') {
      name = msg.sender.includes('@') ? msg.sender.split('@')[0] : msg.sender;
    }
    if (!name) name = 'Unknown Sender';

    // Determine recipients string dynamically
    let recipientsStr = '';
    if (Array.isArray(msg.recipients)) {
      recipientsStr = msg.recipients.join(', ');
    } else {
      recipientsStr = String(msg.recipients || '');
    }

    // Extract vehicle ID/Reference from title if it follows "Something - [ID]" pattern
    let referenceId = msg._id ? msg._id.slice(-6).toUpperCase() : '';
    const titleParts = msg.title.split(' - ');
    if (titleParts.length > 1) {
      // If the part after '-' is a short alphanumeric string (likely an ID), use it
      const potentialId = titleParts[titleParts.length - 1].trim();
      if (potentialId.length >= 4 && potentialId.length <= 10) {
        referenceId = potentialId;
      }
    }

    return [
      {
        name: name,
        division: 'Transport',
        region: recipientsStr || 'General',
        id: referenceId,
        sendChannel: 'Message',
        status: msg.isRead ? 'Read' : 'Delivered',
        responseReceived: msg.isRead ? 'Acknowledged' : 'None'
      }
    ];
  };
 
  const downloadStatusCSV = () => {
    if (!viewingReport) return;
    
    const rows = getDynamicReportData(viewingReport);
    const headers = ['Name', 'Division', 'Region', 'ID', 'Send Channel', 'Status', 'Response/Acknowledgement Received'];
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += headers.join(",") + "\r\n";
    
    rows.forEach((r: any) => {
      const rowArr = [r.name, r.division, r.region, r.id, r.sendChannel, r.status, r.responseReceived];
      csvContent += rowArr.join(",") + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `message-status-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Restored the previous uncolored simple aesthetic for RichText icons
  const RichTextToolbar = () => (
    <div className="flex items-center gap-4 p-3 bg-slate-50 border-b border-slate-200 rounded-t-xl overflow-x-auto">
      <LinkIcon size={15} className="text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors" />
      <ImageIcon size={15} className="text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors" />
      <Video size={15} className="text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors" />
      <Paperclip size={15} className="text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors" />
      <CheckSquare size={15} className="text-slate-400 hover:text-indigo-500 cursor-pointer transition-colors" />
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-3 w-full animate-in fade-in duration-500">
      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm" style={{ overflow: 'visible' }}>
        <div className="flex flex-wrap border-b border-slate-200 bg-slate-50">
          {[
            { id: 'send', label: 'Send Message' },
            { id: 'history', label: 'History' },
            { id: 'groups', label: 'Manage Groups' },
            { id: 'templates', label: 'Manage Templates' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest transition-all whitespace-nowrap outline-none focus:outline-none border-b-2 ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'text-slate-800 border-transparent hover:text-indigo-500 hover:bg-indigo-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

      <div className="flex-1 p-5 w-full">
        
        {/* --- SEND MESSAGE TAB --- */}
        {activeTab === 'send' && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <p className="text-[12px] text-slate-600 font-normal">
              Create and send a message. You can incorporate any groups and/or templates created on the other tabs.
            </p>

            <div className="flex flex-col gap-5 w-full">
              <div className="grid grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Load template (optional)</label>
                    <div className="relative">
                      <select 
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white appearance-none cursor-pointer"
                        value={selectedTemplateForSend}
                        onChange={(e) => {
                          const templateId = e.target.value;
                          setSelectedTemplateForSend(templateId);
                          const t = templates.find(temp => temp._id === templateId);
                          if (t) {
                            const nt = t.title.trim().toLowerCase();
                            let displayTitle = t.title;
                            if (nt === 'mcq' || nt === 'msq' || nt === 'no template') displayTitle = 'MSQ';
                            else if (nt === 'mcq template' || nt === 'msq template') displayTitle = 'MSQ Template';
                            
                            setTitle(displayTitle);
                            setContent(t.content);
                          } else {
                            setTitle('');
                            setContent('');
                          }
                        }}
                      >
                        <option value="">No template selected</option>
                        {templates.map(t => {
                          const nt = t.title.trim().toLowerCase();
                          let displayTitle = t.title;
                          if (nt === 'mcq' || nt === 'msq' || nt === 'no template') displayTitle = 'MSQ';
                          else if (nt === 'mcq template' || nt === 'msq template') displayTitle = 'MSQ Template';
                          return <option key={t._id} value={t._id}>{displayTitle}</option>;
                        })}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-3 bg-indigo-100 rounded-r group hover:bg-indigo-200 pointer-events-none transition-colors">
                        <svg className="w-3.5 h-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Select recipients</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        placeholder="User search"
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white"
                        value={recipient}
                        onChange={e => setRecipient(e.target.value)}
                      />
                      <button className="absolute right-0 top-0 bottom-0 px-3 bg-indigo-500 text-white rounded-r hover:bg-indigo-600 transition-colors">
                        <X size={14} />
                      </button>
                    </div>
                    
                    <div className="mt-2 border border-slate-200 rounded-lg divide-y divide-slate-100 bg-slate-50">
                      <label className="flex items-center gap-3 p-2.5 cursor-pointer hover:bg-slate-100">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-400" />
                        <span className="text-[12px] text-slate-700">Users (0)</span>
                      </label>
                      <label className="flex items-center gap-3 p-2.5 cursor-pointer hover:bg-slate-100">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-400" />
                        <span className="text-[12px] text-slate-700">User region groups (0)</span>
                      </label>
                      <label className="flex items-center gap-3 p-2.5 cursor-pointer hover:bg-slate-100">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-400" />
                        <span className="text-[12px] text-slate-700">Created groups (0)</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Message title *</label>
                    <input 
                      type="text" 
                      placeholder="Enter message title"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Message *</label>
                    <div className="border border-slate-200 rounded-lg bg-white flex flex-col overflow-hidden">
                      <RichTextToolbar />
                      <textarea 
                        rows={6}
                        placeholder="Enter message details (please note you cannot copy and paste in to this field)"
                        className="w-full p-3 text-[12px] text-slate-900 border-none outline-none resize-none placeholder-slate-400"
                        value={content}
                        onChange={e => setContent(e.target.value)}
                      />
                      <div className="bg-slate-50 px-3 py-1.5 text-[11px] text-slate-400 border-t border-slate-200 tracking-wide text-right whitespace-nowrap overflow-hidden text-ellipsis">
                        The total of all attachments can be up to 50MB and a single attachment can be up to 10MB.
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="flex items-center gap-2 cursor-pointer w-max">
                      <input 
                        type="checkbox" 
                        checked={isPrivate}
                        onChange={e => setIsPrivate(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-400" 
                      />
                      <span className="text-[12px] text-slate-700">Private message</span>
                    </label>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={handleSendMessage}
                      className="px-5 py-1.5 bg-indigo-600 text-white text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
                    >
                      {isSending ? 'Sending...' : 'Send'}
                    </button>
                    <button 
                      onClick={clearSendForm}
                      className="px-5 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all shadow-sm"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- HISTORY TAB --- */}
        {activeTab === 'history' && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <div>
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-4">
                <div className="px-5 py-2.5 border-b border-indigo-100 bg-indigo-50">
                  <h3 className="text-[11px] font-semibold text-indigo-700 uppercase tracking-widest">Statistics</h3>
                </div>
                <div className="p-4 grid grid-cols-2 md:grid-cols-6 gap-3">
                  <div className="cursor-pointer" onClick={() => setActiveHistoryFilter('Today')}>
                    <ColorfulCard title="Today" value={stats.today} icon={Clock} gradient={`bg-gradient-to-br ${activeHistoryFilter === 'Today' ? 'from-indigo-600 to-indigo-700' : 'from-indigo-500 to-indigo-600'}`} />
                  </div>
                  <div className="cursor-pointer" onClick={() => setActiveHistoryFilter('Yesterday')}>
                    <ColorfulCard title="Yesterday" value={stats.yesterday} icon={Send} gradient={`bg-gradient-to-br ${activeHistoryFilter === 'Yesterday' ? 'from-emerald-500 to-emerald-700' : 'from-emerald-500 to-emerald-600'}`} />
                  </div>
                  <div className="cursor-pointer" onClick={() => setActiveHistoryFilter('This Month')}>
                    <ColorfulCard title="This Month" value={stats.thisMonth} icon={Mail} gradient={`bg-gradient-to-br ${activeHistoryFilter === 'This Month' ? 'from-blue-600 to-blue-800' : 'from-blue-500 to-blue-700'}`} />
                  </div>
                  <div className="cursor-pointer" onClick={() => setActiveHistoryFilter('Last Month')}>
                    <ColorfulCard title="Last Month" value={stats.lastMonth} icon={Clock} gradient={`bg-gradient-to-br ${activeHistoryFilter === 'Last Month' ? 'from-rose-500 to-rose-600' : 'from-pink-500 to-rose-500'}`} />
                  </div>
                  <div className="cursor-pointer" onClick={() => setActiveHistoryFilter('This Year')}>
                    <ColorfulCard title="This Year" value={stats.thisYear} icon={Layout} gradient={`bg-gradient-to-br ${activeHistoryFilter === 'This Year' ? 'from-amber-500 to-orange-600' : 'from-amber-500 to-orange-500'}`} />
                  </div>
                  <div className="cursor-pointer" onClick={() => setActiveHistoryFilter('All Time')}>
                    <ColorfulCard title="All Time" value={stats.allTime} icon={CheckSquare} gradient={`bg-gradient-to-br ${activeHistoryFilter === 'All Time' ? 'from-violet-500 to-purple-600' : 'from-violet-500 to-purple-600'}`} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-2.5 border-b border-indigo-100 bg-indigo-50">
                <h3 className="text-[11px] font-semibold text-indigo-700 uppercase tracking-widest">History</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="py-3 px-4 text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Date Sent</th>
                      <th className="py-3 px-4 text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Sender</th>
                      <th className="py-3 px-4 text-[11px] font-semibold text-slate-600 uppercase tracking-widest">Template Name</th>
                      <th className="py-3 px-4 text-[11px] font-semibold text-slate-600 uppercase tracking-widest">View Message</th>
                      <th className="py-3 px-4 text-[11px] font-semibold text-slate-600 uppercase tracking-widest text-center">Recipients</th>
                      <th className="py-3 px-4 text-[11px] font-semibold text-slate-600 uppercase tracking-widest text-center">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getFilteredHistory().map((msg, idx) => (
                      <tr key={msg._id} className={`${idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'} hover:bg-indigo-50 transition-colors`}>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{format(new Date(msg.createdAt), 'HH:mm:ss dd MMM yyyy')}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{getSenderDisplay(msg.sender)}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{msg.templateName}</td>
                        <td className="py-2.5 px-4 text-[12px] text-indigo-600 underline cursor-pointer hover:text-indigo-800" onClick={() => setViewingMessage(msg)}>
                          View
                        </td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700 text-center">{msg.recipientCount}</td>
                        <td className="py-2.5 px-4 text-slate-400 flex justify-center cursor-pointer hover:text-indigo-500 pt-2.5">
                          <Search size={15} onClick={() => setViewingReport(msg)} />
                        </td>
                      </tr>
                    ))}
                    {getFilteredHistory().length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[12px] text-slate-400 italic">No messages found for this period.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* --- MANAGE GROUPS TAB --- */}
        {activeTab === 'groups' && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <p className="text-[12px] text-slate-600 font-normal">
              Create a new group or choose an existing group to view/edit. Division groups are automatically created and available to select when sending a message.
            </p>
            
            <div className="grid grid-cols-2 gap-8 w-full">
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-2.5 border-b border-indigo-100 bg-indigo-50">
                  <h4 className="text-[11px] font-semibold text-indigo-700 uppercase tracking-widest">Created Groups</h4>
                </div>
                <div className="p-3 space-y-2 max-h-[500px] overflow-y-auto">
                  {groups.length === 0 ? <p className="text-[12px] text-slate-400 italic p-2">No groups exist.</p> : null}
                  {groups.map(g => (
                    <div key={g._id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3 cursor-pointer hover:bg-indigo-50 hover:border-indigo-200 transition-all">
                      <UsersIcon size={14} className="text-indigo-500" />
                      <span className="text-[12px] text-slate-700">{g.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Group name *</label>
                  <input 
                    type="text" 
                    placeholder="Enter new group name"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white"
                    value={groupName}
                    onChange={e => setGroupName(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Select recipients</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="User search"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white"
                      value={groupSearch}
                      onChange={e => setGroupSearch(e.target.value)}
                    />
                    <button className="absolute right-0 top-0 bottom-0 px-3 bg-indigo-500 text-white rounded-r hover:bg-indigo-600 transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                  
                  <div className="mt-1 border border-slate-200 rounded-lg bg-slate-50">
                    <label className="flex items-center gap-3 p-2.5 cursor-pointer hover:bg-slate-100 transition-colors rounded-lg">
                      <input 
                        type="checkbox" 
                        className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-400"
                        checked={groupUsersCheck}
                        onChange={e => setGroupUsersCheck(e.target.checked)}
                      />
                      <span className="text-[12px] text-slate-700">Users ({users.length})</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={handleAddGroup}
                    className="px-5 py-1.5 bg-indigo-600 text-white text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
                  >
                    Add
                  </button>
                  <button 
                    onClick={() => { setGroupName(''); setGroupSearch(''); setGroupUsersCheck(false); }}
                    className="px-5 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all shadow-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- MANAGE TEMPLATES TAB --- */}
        {activeTab === 'templates' && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <p className="text-[12px] text-slate-600 font-normal">
              Use templates to create a new message and select recipients to receive the communication.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
              {/* Saved Templates Column */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-2.5 border-b border-indigo-100 bg-indigo-50">
                  <h4 className="text-[11px] font-semibold text-indigo-700 uppercase tracking-widest">Saved Templates</h4>
                </div>
                <div className="p-3 space-y-1 max-h-[400px] overflow-y-auto custom-scrollbar">
                  {templates.map(t => (
                    <div 
                      key={t._id} 
                      className={`flex items-center gap-3 cursor-pointer group p-2.5 rounded-lg transition-colors ${editingTemplateId === t._id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50 border border-transparent'}`}
                      onClick={() => handleSelectTemplate(t)}
                    >
                      <UsersIcon size={14} className="text-slate-500 group-hover:text-indigo-500" />
                      <span className="text-[12px] font-normal text-slate-700 group-hover:text-indigo-500">
                        {(() => {
                          const nt = t.title.trim().toLowerCase();
                          if (nt === 'mcq' || nt === 'msq' || nt === 'no template') return 'MSQ';
                          if (nt === 'mcq template' || nt === 'msq template') return 'MSQ Template';
                          return t.title;
                        })()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Column */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Template name *</label>
                  <input 
                    type="text" 
                    placeholder="Enter new template name"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white"
                    value={templateName}
                    onChange={e => setTemplateName(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Template type</label>
                  <div className="relative">
                    <select 
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white appearance-none cursor-pointer"
                      value={templateType}
                      onChange={e => setTemplateType(e.target.value)}
                    >
                      <option value="Standard message">Standard message</option>
                      <option value="Notification">Notification</option>
                      <option value="Multiple choice questionnaire">MSQ Questionnaire</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center px-3 bg-slate-200 rounded-r text-slate-600 pointer-events-none">
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                    </div>
                  </div>
                </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Message *</label>
                    <div className="border border-slate-200 rounded-lg bg-white flex flex-col overflow-hidden">
                      <RichTextToolbar />
                      <textarea 
                        rows={4}
                        placeholder="Enter message details"
                        className="w-full p-3 text-[12px] text-slate-900 border-none outline-none resize-none"
                        value={templateContent}
                        onChange={e => setTemplateContent(e.target.value)}
                      />
                      <div className="bg-slate-50 px-3 py-1.5 text-[11px] text-slate-400 border-t border-slate-200 tracking-wide text-right whitespace-nowrap overflow-hidden text-ellipsis">
                        The total of all attachments can be up to 50MB and a single attachment can be up to 10MB.
                      </div>
                    </div>
                  </div>

                  {/* MSQ Questions Section */}
                  {templateType === 'Multiple choice questionnaire' && (
                    <div className="space-y-6 pt-3 border-t border-slate-100">
                      <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">MSQ Questions <span className="text-slate-400 font-normal normal-case">(enter at least one question)</span></h5>
                      
                      {mcqQuestions.map((q, qIndex) => (
                        <div key={qIndex} className="space-y-3 animate-in slide-in-from-top-2 duration-300">
                          <div className="flex justify-between items-center">
                            <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Question {qIndex + 1}</label>
                            {mcqQuestions.length > 1 && (
                              <button onClick={() => handleRemoveQuestion(qIndex)} className="text-[11px] text-rose-500 hover:underline">Remove question</button>
                            )}
                          </div>
                          
                          <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
                            <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex gap-4">
                              <LinkIcon size={13} className="text-slate-500 cursor-pointer" />
                              <ImageIcon size={13} className="text-slate-500 cursor-pointer" />
                              <Video size={13} className="text-slate-500 cursor-pointer" />
                            </div>
                            <textarea 
                              rows={3}
                              className="w-full p-3 text-[12px] text-slate-900 border-none outline-none resize-none"
                              value={q.text}
                              onChange={(e) => {
                                const newQuestions = [...mcqQuestions];
                                newQuestions[qIndex].text = e.target.value;
                                setMcqQuestions(newQuestions);
                              }}
                            />
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <label className="text-[11px] font-semibold text-slate-600 italic">Answers <span className="font-normal">(add at least two answers and tick the correct one)</span></label>
                              <button onClick={() => handleAddChoice(qIndex)} className="text-[11px] text-blue-600 hover:underline font-semibold">Add another answer</button>
                            </div>
                            
                            {q.choices.map((choice, cIndex) => (
                              <div key={cIndex} className="flex items-center gap-3 group">
                                <label className="flex items-center justify-center p-1.5 rounded hover:bg-slate-100 cursor-pointer transition-colors">
                                  <input 
                                    type="checkbox" 
                                    checked={choice.isCorrect}
                                    onChange={(e) => {
                                      const newQuestions = [...mcqQuestions];
                                      newQuestions[qIndex].choices[cIndex].isCorrect = e.target.checked;
                                      setMcqQuestions(newQuestions);
                                    }}
                                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-400 accent-blue-600"
                                  />
                                </label>
                                <input 
                                  type="text" 
                                  value={choice.text}
                                  onChange={(e) => {
                                    const newQuestions = [...mcqQuestions];
                                    newQuestions[qIndex].choices[cIndex].text = e.target.value;
                                    setMcqQuestions(newQuestions);
                                  }}
                                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-[12px] text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all bg-white"
                                />
                                {q.choices.length > 2 && (
                                  <button onClick={() => {
                                    const newQuestions = [...mcqQuestions];
                                    newQuestions[qIndex].choices.splice(cIndex, 1);
                                    setMcqQuestions(newQuestions);
                                  }} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <X size={13} />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      
                      <button 
                        onClick={handleAddQuestion}
                        className="px-5 py-1.5 bg-slate-800 text-white text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-700 transition-all shadow-sm"
                      >
                        Add next question
                      </button>
                    </div>
                  )}

                <div className="flex flex-col gap-2 pt-2">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Priority</label>
                  <div className="flex gap-6">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="priority" 
                        value="Normal" 
                        checked={templatePriority === 'Normal'} 
                        onChange={e => setTemplatePriority(e.target.value)} 
                        className="w-3.5 h-3.5 text-blue-600 border-slate-300 focus:ring-blue-400" 
                      />
                      <span className="text-[12px] text-slate-700 group-hover:text-indigo-500 transition-colors">Normal</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="priority" 
                        value="High priority" 
                        checked={templatePriority === 'High priority'} 
                        onChange={e => setTemplatePriority(e.target.value)} 
                        className="w-3.5 h-3.5 text-blue-600 border-slate-300 focus:ring-blue-400" 
                      />
                      <span className="text-[12px] text-slate-700 group-hover:text-indigo-500 transition-colors">High priority</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="priority" 
                        value="Priority 1 alert!" 
                        checked={templatePriority === 'Priority 1 alert!'} 
                        onChange={e => setTemplatePriority(e.target.value)} 
                        className="w-3.5 h-3.5 text-blue-600 border-slate-300 focus:ring-blue-400" 
                      />
                      <span className="text-[12px] text-slate-700 group-hover:text-indigo-500 transition-colors">Priority 1 alert!</span>
                    </label>
                  </div>
                </div>

                  <div className="flex gap-3 pt-4 border-t border-slate-100">
                    <button 
                      onClick={handleAddTemplate}
                      className="px-5 py-1.5 bg-indigo-600 text-white text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
                    >
                      {editingTemplateId ? 'Update' : 'Add'}
                    </button>
                    <button 
                      onClick={handleClearTemplate}
                      className="px-5 py-1.5 bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-slate-50 transition-all shadow-sm"
                    >
                      Clear
                    </button>
                    <button 
                      onClick={handleDeleteTemplate}
                      disabled={!editingTemplateId}
                      className="px-6 py-2 bg-white border border-slate-200 text-rose-600 text-[11px] font-semibold uppercase tracking-widest rounded-lg hover:bg-rose-50 transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Delete
                    </button>
                  </div>
              </div>
            </div>
          </div>
        )}

      </div>
      </div>

      {/* Viewing Message Modal */}
      {viewingMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white shadow-xl w-full max-w-[800px] rounded-xl border border-slate-200">
            <div className="px-5 py-3 flex items-center justify-between border-b border-indigo-100 bg-indigo-50 rounded-t-xl">
              <h3 className="text-[11px] font-semibold text-indigo-700 uppercase tracking-widest">Message Details</h3>
              <button 
                onClick={() => setViewingMessage(null)} 
                className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600 transition-all"
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>
            
            <div className="p-5 space-y-5">
              {(() => {
                let refId = viewingMessage._id ? viewingMessage._id.slice(-6).toUpperCase() : '';
                const parts = viewingMessage.title.split(' - ');
                if (parts.length > 1) {
                  const potential = parts[parts.length - 1].trim();
                  if (potential.length >= 4 && potential.length <= 10) refId = potential;
                }
                const displayTitle = viewingMessage.title.toLowerCase().includes('defect update') 
                  ? viewingMessage.title 
                  : `Defect Update - ${refId}`;
                const displayContent = viewingMessage.content.toLowerCase().includes('defect update')
                  ? viewingMessage.content
                  : `You have been sent the following defect update for vehicle ${refId}:\n${viewingMessage.content}`;
                return (
                  <>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Message title</p>
                      <p className="text-[12px] text-slate-700">{displayTitle}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Message</p>
                      <p className="text-[12px] text-slate-700 leading-relaxed whitespace-pre-wrap">{displayContent}</p>
                    </div>
                  </>
                );
              })()}
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Date Sent</p>
                <p className="text-[12px] text-slate-700">{format(new Date(viewingMessage.createdAt), 'HH:mm:ss dd MMM yyyy')}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Sender</p>
                <p className="text-[12px] text-blue-600">{getSenderDisplay(viewingMessage.sender)}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Template</p>
                <p className="text-[12px] text-slate-700">{viewingMessage.templateName || 'No template'}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-1">Recipients</p>
                <p className="text-[12px] text-slate-700">{viewingMessage.recipientCount} ({viewingMessage.isRead ? 'Read' : 'Not read'})</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Viewing Report Modal */}
      {viewingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white shadow-xl w-full max-w-[900px] rounded-xl border border-slate-200">
            <div className="px-5 py-3 flex items-center justify-between border-b border-indigo-100 bg-indigo-50 rounded-t-xl">
              <h3 className="text-[11px] font-semibold text-indigo-700 uppercase tracking-widest">Report Details</h3>
              <button 
                onClick={() => setViewingReport(null)} 
                className="p-1.5 rounded-lg hover:bg-blue-100 text-blue-600 transition-all"
              >
                <X size={16} strokeWidth={2} />
              </button>
            </div>
            
            <div className="px-5 py-4 space-y-5">
              <div className="grid grid-cols-[90px_1fr] gap-y-3">
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest self-center">Date</div>
                <div className="text-[12px] text-slate-700">{format(new Date(viewingReport.createdAt), 'HH:mm:ss dd MMM yyyy')}</div>
                
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest self-center">Sender</div>
                <div className="text-[12px] text-blue-600">{getSenderDisplay(viewingReport.sender)}</div>
                
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest self-center">Recipients</div>
                <div className="text-[12px] text-slate-700">
                  {viewingReport.recipientCount} (Read {viewingReport.isRead ? 1 : 0} / Not read {viewingReport.isRead ? 0 : 1})
                </div>

                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest self-center">Status</div>
                <div>
                  <button 
                    onClick={downloadStatusCSV}
                    className="text-[12px] text-indigo-600 underline hover:text-blue-800 font-semibold cursor-pointer"
                  >
                    Download status
                  </button>
                </div>
              </div>

              {/* Internal Report Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-indigo-600 text-white">
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest border-r border-blue-500">Name</th>
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest border-r border-blue-500">Division</th>
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest border-r border-blue-500">Region</th>
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest border-r border-blue-500">ID</th>
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest border-r border-blue-500">Send Channel</th>
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest border-r border-blue-500">Status</th>
                      <th className="py-2.5 px-4 text-[11px] font-semibold uppercase tracking-widest">Response / Acknowledgement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {getDynamicReportData(viewingReport).map((row, index) => (
                      <tr key={index} className="bg-slate-50 hover:bg-indigo-50 transition-colors">
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.name}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.division}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.region}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.id}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.sendChannel}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.status}</td>
                        <td className="py-2.5 px-4 text-[12px] text-slate-700">{row.responseReceived}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Messaging;
