/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Send, 
  Sparkles, 
  Clock, 
  Users, 
  Paperclip, 
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useUsers } from '../context/UserContext';
import { aiService } from '../services/aiService';
import { notificationService, type SendTimeRecommendation } from '../services/notificationService';
import { motion, AnimatePresence } from 'motion/react';
import { Category, Priority } from '../types';
import { toast } from 'react-toastify';

export const CreateNotification = () => {
  const { refreshNotifications } = useNotifications();
  const { users, loading: usersLoading } = useUsers();
  const [loading, setLoading] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [aiLoading, setAiLoading] = useState({
    title: false,
    summary: false,
    priority: false,
    audience: false,
    sendTime: false
  });
  const [sendTimeRecommendation, setSendTimeRecommendation] = useState<SendTimeRecommendation | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    category: 'academics' as Category,
    priority: 'medium' as Priority,
    recipients: 'all' as string | string[],
    scheduledFor: '',
    expiryDate: '',
    summary: '',
    sendEmail: false
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const getDateTimeLocalMin = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 1);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  const toDateTimeLocal = (isoValue: string): string => {
    const dt = new Date(isoValue);
    if (Number.isNaN(dt.getTime())) return '';
    const local = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  };

  const toggleUser = (userId: string) => {
    console.log('=== TOGGLE USER ===');
    console.log('Toggling user:', userId);
    console.log('Current selectedUsers:', selectedUsers);
    console.log('User already selected:', selectedUsers.includes(userId));
    
    setSelectedUsers(prev => {
      const newSelection = prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId];
      console.log('New selectedUsers:', newSelection);
      
      return newSelection;
    });
  };

  const handleAiTitle = async () => {
    if (!formData.message) return toast.warning('Please enter a message first');
    setAiLoading(prev => ({ ...prev, title: true }));
    const title = await aiService.generateTitle(formData.message);
    setFormData(prev => ({ ...prev, title }));
    setAiLoading(prev => ({ ...prev, title: false }));
  };

  const handleAiSummary = async () => {
    if (!formData.message) return toast.warning('Please enter a message first');
    setAiLoading(prev => ({ ...prev, summary: true }));
    const summary = await aiService.generateSummary(formData.message);
    setFormData(prev => ({ ...prev, summary }));
    setAiLoading(prev => ({ ...prev, summary: false }));
  };

  const handleAiPriority = async () => {
    if (!formData.message) return toast.warning('Please enter a message first');
    setAiLoading(prev => ({ ...prev, priority: true }));
    const priority = await aiService.detectPriority(formData.message);
    setFormData(prev => ({ ...prev, priority }));
    setAiLoading(prev => ({ ...prev, priority: false }));
  };

  const handleAiAudience = async () => {
    if (!formData.message) return toast.warning('Please enter a message first');
    setAiLoading(prev => ({ ...prev, audience: true }));
    const audience = await aiService.suggestAudience(formData.category, formData.message);
    toast.info(`AI Suggestion: ${audience}`);
    setAiLoading(prev => ({ ...prev, audience: false }));
  };

  const handleAiBestSendTime = async () => {
    setAiLoading(prev => ({ ...prev, sendTime: true }));
    try {
      const recommendation = await notificationService.getAiSendTimeRecommendation({
        category: formData.category,
        priority: formData.priority,
        recipients: typeof formData.recipients === 'string' ? formData.recipients : 'all',
      });

      const suggestedDateTime = toDateTimeLocal(recommendation.recommendedAt);
      if (!suggestedDateTime) {
        throw new Error('AI returned invalid schedule recommendation');
      }

      setIsScheduled(true);
      setFormData(prev => ({ ...prev, scheduledFor: suggestedDateTime }));
      setSendTimeRecommendation(recommendation);
      toast.success(`Best send time suggested (${recommendation.confidence}% confidence)`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to get AI send-time recommendation');
    } finally {
      setAiLoading(prev => ({ ...prev, sendTime: false }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.message) return toast.error('Title and message are required');
    
    if (formData.recipients === 'custom' && selectedUsers.length === 0) {
      return toast.error('Please select at least one user');
    }

    if (isScheduled) {
      if (!formData.scheduledFor) {
        return toast.error('Please choose schedule date and time');
      }

      const scheduledAt = new Date(formData.scheduledFor);
      if (Number.isNaN(scheduledAt.getTime())) {
        return toast.error('Invalid schedule date and time');
      }

      if (scheduledAt.getTime() <= Date.now()) {
        return toast.error('Schedule time must be in the future');
      }
    }

    setLoading(true);
    
    // DEBUG: Log the form data
    console.log('=== DEBUG FORM SUBMISSION ===');
    console.log('formData:', formData);
    console.log('selectedUsers:', selectedUsers);
    console.log('selectedUsers.length:', selectedUsers.length);
    console.log('formData.recipients:', formData.recipients);
    
    try {
      // Prepare the request data with explicit selectedUsers handling
      const requestData = {
        ...formData,
        recipients: formData.recipients,  // 'all', 'admins', or 'custom'
        selectedUsers: formData.recipients === 'custom' ? selectedUsers : undefined,
        isScheduled,
        scheduledFor: isScheduled ? formData.scheduledFor : ''
      };
      
      // DEBUG: Log the request data with recipient info
      console.log('=== REQUEST DATA ===');
      console.log('recipients type:', formData.recipients);
      console.log('selectedUsers:', selectedUsers);
      console.log('requestData:', requestData);
      console.log('=== END REQUEST ===');
      
      // Convert to backend format
      const backendRequest = notificationService.convertCreateRequest(requestData);
      
      // DEBUG: Log the backend request
      console.log('backendRequest to send:', backendRequest);
      
      // Send to backend
      const notification = await notificationService.createNotification(backendRequest);
      
      console.log('Notification created successfully:', notification);
      
      await refreshNotifications();
      
      // Reset form
      setFormData({
        title: '',
        message: '',
        category: 'academics',
        priority: 'medium',
        recipients: 'all',
        scheduledFor: '',
        expiryDate: '',
        summary: '',
        sendEmail: false
      });
      setSelectedUsers([]);
      setIsScheduled(false);
      setSendTimeRecommendation(null);
      
      toast.success(isScheduled ? 'Notification scheduled successfully!' : 'Notification created and sent successfully!');
      
    } catch (error) {
      console.error('Failed to create notification:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create notification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Notification</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Compose and send smart notifications with AI assistance.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-100 dark:border-indigo-800">
          <Sparkles size={14} />
          AI Powered
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Message Content</label>
              <textarea 
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Type your notification message here..."
                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              />
              <div className="flex flex-wrap gap-2 mt-3">
                <button 
                  type="button"
                  onClick={handleAiTitle}
                  disabled={aiLoading.title}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  {aiLoading.title ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-indigo-500" />}
                  Generate Title
                </button>
                <button 
                  type="button"
                  onClick={handleAiSummary}
                  disabled={aiLoading.summary}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  {aiLoading.summary ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-indigo-500" />}
                  Generate Summary
                </button>
                <button 
                  type="button"
                  onClick={handleAiPriority}
                  disabled={aiLoading.priority}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  {aiLoading.priority ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-indigo-500" />}
                  Detect Priority
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Notification Title</label>
              <input 
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., System Update Required"
                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Summary Preview (Optional)</label>
              <input 
                type="text"
                value={formData.summary}
                onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
                placeholder="Short summary for lock screen..."
                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
              <Users size={18} className="text-indigo-500" />
              Recipient Selection
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase">Target Audience</label>
                <select 
                  value={formData.recipients}
                  onChange={(e) => {
                    const value = e.target.value;
                    setFormData(prev => ({ 
                      ...prev, 
                      recipients: value
                    }));
                    // Clear selected users when switching away from custom
                    if (value !== 'custom') {
                      setSelectedUsers([]);
                    }
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="all">All Users</option>
                  <option value="admins">Admins Only</option>
                  <option value="custom">Selected Users...</option>
                </select>
              </div>
              <div className="flex items-end">
                <button 
                  type="button"
                  onClick={handleAiAudience}
                  disabled={aiLoading.audience}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-sm font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors disabled:opacity-50"
                >
                  {aiLoading.audience ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  Smart Audience Suggestion
                </button>
              </div>
            </div>

            <AnimatePresence>
              {formData.recipients === 'custom' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-xs font-semibold text-slate-500 mb-3 uppercase">Select Specific Users</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {usersLoading ? (
                        <div className="col-span-2 text-center py-4">
                          <Loader2 className="animate-spin mx-auto mb-2" size={24} />
                          <p className="text-sm text-slate-500">Loading users...</p>
                        </div>
                      ) : users.length === 0 ? (
                        <div className="col-span-2 text-center py-4">
                          <AlertCircle className="mx-auto mb-2 text-slate-400" size={24} />
                          <p className="text-sm text-slate-500">No users found</p>
                        </div>
                      ) : (
                        users.map(user => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => toggleUser(user.id.toString())}
                            className={`flex items-start gap-3 p-3 rounded-xl border-2 transition-all ${
                              selectedUsers.includes(user.id.toString())
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                : 'border-transparent bg-slate-50 dark:bg-slate-800'
                            }`}
                          >
                            <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              selectedUsers.includes(user.id.toString()) ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-slate-300 dark:border-slate-600'
                            }`}>
                              {selectedUsers.includes(user.id.toString()) && <CheckCircle2 size={10} />}
                            </div>
                            <div className="text-left">
                              <p className="text-xs font-bold">{user.name}</p>
                              <p className="text-[10px] text-slate-500">{user.email}</p>
                              <p className="text-[10px] text-indigo-500">{user.role}</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-3">Category</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {['academics', 'cultural', 'sports', 'placement', 'technical', 'general', 'system', 'marketing', 'security', 'alert', 'others'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, category: cat as Category }))}
                    className={`px-3 py-2 rounded-xl text-xs font-bold capitalize border-2 transition-all ${
                      formData.category === cat 
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                        : 'border-transparent bg-slate-50 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3">Priority</label>
              <div className="space-y-2">
                {['low', 'medium', 'high', 'urgent'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, priority: p as Priority }))}
                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold capitalize border-2 transition-all ${
                      formData.priority === p 
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                        : 'border-transparent bg-slate-50 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {p}
                    {formData.priority === p && <CheckCircle2 size={14} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Send size={16} className="text-indigo-500" />
                  Extra Channels
                </label>
              </div>
              
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, sendEmail: !prev.sendEmail }))}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                    formData.sendEmail 
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                      : 'border-transparent bg-slate-50 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Send size={14} className={formData.sendEmail ? 'text-indigo-500' : 'text-slate-400'} />
                    Email Notification
                  </span>
                  {formData.sendEmail && <CheckCircle2 size={14} />}
                </button>
              </div>

              <div className="flex items-center justify-between mb-2 pt-2">
                <label className="text-sm font-semibold flex items-center gap-2">
                  <Calendar size={16} className="text-indigo-500" />
                  Schedule for later
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsScheduled(prev => {
                      const next = !prev;
                      if (!next) {
                        setFormData(current => ({ ...current, scheduledFor: '' }));
                      }
                      return next;
                    });
                  }}
                  className={`w-10 h-5 rounded-full transition-all relative ${isScheduled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isScheduled ? 'left-6' : 'left-1'}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAiBestSendTime}
                disabled={aiLoading.sendTime}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors disabled:opacity-50"
              >
                {aiLoading.sendTime ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Suggest Best Send Time (AI)
              </button>

              <AnimatePresence>
                {isScheduled && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase flex items-center gap-2">
                        <Clock size={14} />
                        Send Date & Time
                      </label>
                      <input 
                        type="datetime-local"
                        value={formData.scheduledFor}
                        onChange={(e) => setFormData(prev => ({ ...prev, scheduledFor: e.target.value }))}
                        min={getDateTimeLocalMin()}
                        className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {sendTimeRecommendation && (
                      <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-900/20 p-3">
                        <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                          AI confidence: {sendTimeRecommendation.confidence}%
                        </p>
                        <p className="text-[11px] text-indigo-700/90 dark:text-indigo-300/90 mt-1">
                          Best hour: {sendTimeRecommendation.bestHour}:00 | History samples: {sendTimeRecommendation.sampleSize}
                        </p>
                        <div className="mt-2 space-y-1">
                          {sendTimeRecommendation.rationale.slice(0, 2).map((item, idx) => (
                            <p key={`${item}-${idx}`} className="text-[11px] text-slate-600 dark:text-slate-300">- {item}</p>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase flex items-center gap-2">
                  <X size={14} />
                  Expiry Date (Optional)
                </label>
                <input 
                  type="datetime-local"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-indigo-200 dark:shadow-none transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
            {isScheduled ? 'Schedule Notification' : 'Send Notification Now'}
          </button>
        </div>
      </form>
    </div>
  );
};
