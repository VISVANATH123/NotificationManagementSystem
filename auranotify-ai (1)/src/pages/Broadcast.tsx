/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Radio, 
  Send, 
  Users, 
  Sparkles, 
  Loader2,
  AlertCircle,
  Megaphone
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { aiService } from '../services/aiService';
import { notificationService } from '../services/notificationService';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';

export const Broadcast = () => {
  const { refreshNotifications } = useNotifications();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    sendEmail: false
  });

  const handleAiRefine = async () => {
    if (!formData.message) return toast.warning('Please enter a message first');
    setAiLoading(true);
    try {
      const refined = await aiService.generateSummary(formData.message);
      setFormData(prev => ({ ...prev, message: refined }));
      toast.success('Message refined by AI');
    } catch (error) {
      toast.error('AI refinement failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.message) {
      return toast.error('Title and message are required');
    }

    setLoading(true);
    try {
      await notificationService.createNotification({
        title: formData.title,
        message: formData.message,
        category: 'GENERAL',
        priority: 'HIGH',
        recipients: 'all',
        summary: formData.title,
        sendEmail: formData.sendEmail,
      });

      await refreshNotifications();
      setFormData({ title: '', message: '', sendEmail: false });
      toast.success('Broadcast sent to everyone!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to send broadcast');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 mb-4">
          <Megaphone size={32} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Global Broadcast</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Send an instant notification to every user in the system.
        </p>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-indigo-100/20 dark:shadow-none"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold mb-2">Broadcast Title</label>
            <input 
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Important System Update"
              className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-bold">Message Content</label>
              <button 
                type="button"
                onClick={handleAiRefine}
                disabled={aiLoading}
                className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
              >
                {aiLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                Refine with AI
              </button>
            </div>
            <textarea 
              rows={6}
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              placeholder="Type your global message here..."
              className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl p-5 text-sm focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, sendEmail: !prev.sendEmail }))}
              className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                formData.sendEmail 
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                  : 'border-transparent bg-slate-50 dark:bg-slate-800 text-slate-500'
              }`}
            >
              <Send size={18} className={formData.sendEmail ? 'text-indigo-500' : 'text-slate-400'} />
              <span className="text-sm font-bold">Email Notify</span>
            </button>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/50 p-4 rounded-2xl flex gap-3">
            <AlertCircle className="text-amber-600 shrink-0" size={20} />
            <div className="text-xs text-amber-800 dark:text-amber-200">
              <p className="font-bold mb-1">Warning: Global Action</p>
              <p>This message will be sent to <strong>all registered users</strong> immediately. This action cannot be undone.</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-indigo-200 dark:shadow-none transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
            Send Broadcast to All Users
          </button>
        </form>
      </motion.div>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
          <Users size={20} className="mx-auto mb-2 text-indigo-500" />
          <p className="text-xs font-bold">1,284 Users</p>
          <p className="text-[10px] text-slate-500">Total Reach</p>
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
          <Radio size={20} className="mx-auto mb-2 text-emerald-500" />
          <p className="text-xs font-bold">Real-time</p>
          <p className="text-[10px] text-slate-500">Instant Delivery</p>
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
          <Sparkles size={20} className="mx-auto mb-2 text-amber-500" />
          <p className="text-xs font-bold">AI Assisted</p>
          <p className="text-[10px] text-slate-500">Smart Content</p>
        </div>
      </div>
    </div>
  );
};
