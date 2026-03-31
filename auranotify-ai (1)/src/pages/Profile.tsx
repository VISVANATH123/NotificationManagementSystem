import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { userService } from '../services/userService';
import { 
  User as UserIcon, 
  Mail, 
  Shield, 
  Bell, 
  Bookmark, 
  Calendar,
  Edit2,
  Camera,
  Check,
  X,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Profile = () => {
  const { t } = useTranslation();
  const { user, setUser } = useAuth();
  const { notifications } = useNotifications();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Sync state with user from context
  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      console.log('Profile state synced with user:', { name: user.name });
    }
  }, [user?.id]); // Only sync when user ID changes

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    try {
      console.log('Updating profile with:', { name, password: password ? '***' : '' });
      
      const response = await userService.updateProfile({ 
        name, 
        password: password || undefined
      });
      
      console.log('Profile update response:', response);
      setMessage({ type: 'success', text: t('profile_updated') });
      
      // Update auth context with new user data
      if (setUser && user) {
        const updatedUser = {
          ...user,
          name: response.name || name
        };
        console.log('Updating user context:', updatedUser);
        setUser(updatedUser);
      }
      
      setIsEditing(false);
      setPassword('');
    } catch (error: any) {
      console.error('Profile update error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || t('profile_update_failed');
      setMessage({ 
        type: 'error', 
        text: errorMessage
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = [
    { label: t('total_received'), value: notifications.length, icon: Bell, color: 'indigo' },
    { label: t('bookmarked'), value: notifications.filter(n => n.isBookmarked).length, icon: Bookmark, color: 'amber' },
    { label: t('read_ratio'), value: `${Math.round((notifications.filter(n => n.isRead).length / (notifications.length || 1)) * 100)}%`, icon:Shield, color: 'emerald' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl shadow-lg" />
        <div className="absolute -bottom-12 left-8 flex items-end gap-6">
          <div className="relative group">
            <img 
              src={user?.avatar} 
              alt="Profile" 
              className="w-32 h-32 rounded-3xl border-4 border-white dark:border-slate-950 shadow-xl object-cover"
              referrerPolicy="no-referrer"
            />
            <button className="absolute bottom-2 right-2 p-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera size={18} />
            </button>
          </div>
          <div className="pb-4">
            {isEditing ? (
              <form onSubmit={handleUpdateProfile} className="space-y-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-2xl font-bold bg-white/50 dark:bg-slate-800/50 border border-indigo-200 dark:border-indigo-800 rounded-lg px-3 py-1 outline-none focus:ring-2 ring-indigo-500"
                  placeholder="Your Name"
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block text-sm bg-white/50 dark:bg-slate-800/50 border border-indigo-200 dark:border-indigo-800 rounded-lg px-3 py-1 outline-none focus:ring-2 ring-indigo-500"
                  placeholder={t('new_password_optional')}
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-1 px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    {t('save')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex items-center gap-1 px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-700"
                  >
                    <X size={14} />
                    {t('cancel')}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                  {user?.name}
                  <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full uppercase tracking-wider">
                    {user?.role}
                  </span>
                </h1>
                <p className="text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-1">
                  <Mail size={16} />
                  {user?.email}
                </p>
              </>
            )}
          </div>
        </div>
        {!isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            className="absolute -bottom-6 right-8 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-50 transition-colors"
          >
            <Edit2 size={16} />
            {t('edit_profile')}
          </button>
        )}
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`p-4 rounded-xl text-sm font-medium ${
              message.type === 'success' 
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800' 
                : 'bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800'
            }`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm"
          >
            <div className={`p-3 w-fit rounded-xl bg-${stat.color}-50 dark:bg-${stat.color}-900/20 text-${stat.color}-600 dark:text-${stat.color}-400 mb-4`}>
              <stat.icon size={24} />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.label}</p>
            <p className="text-2xl font-bold mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Shield size={20} className="text-indigo-500" />
            {t('account_info')}
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">{t('full_name')}</span>
              <span className="font-medium">{user?.name}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">{t('email_address')}</span>
              <span className="font-medium">{user?.email}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">{t('role')}</span>
              <span className="font-medium capitalize">{user?.role}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500">{t('member_since')}</span>
              <span className="font-medium">March 2024</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Bell size={20} className="text-indigo-500" />
            {t('recent_activity')}
          </h2>
          <div className="space-y-4">
            {notifications.slice(0, 4).map((notif) => (
              <div key={notif.id} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{notif.title}</p>
                  <p className="text-xs text-slate-500">{t('received')} {new Date(notif.timestamp).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">{t('no_recent_activity')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
