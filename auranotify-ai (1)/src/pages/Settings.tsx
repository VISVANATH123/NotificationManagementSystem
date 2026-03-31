import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Bell, 
  Shield, 
  Eye, 
  Globe, 
  Smartphone, 
  Mail, 
  Lock,
  Moon,
  Sun,
  Palette,
  Loader2
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { motion } from 'motion/react';
import { toast } from 'react-toastify';

export const Settings = () => {
  const { t, i18n } = useTranslation();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    securityAlerts: true,
    twoFactorEnabled: false,
    language: 'English',
  });

  useEffect(() => {
    if (user) {
      const userLang = (user as any).language ?? 'English';
      setSettings({
        emailNotifications: (user as any).emailNotifications ?? true,
        pushNotifications: (user as any).pushNotifications ?? true,
        securityAlerts: (user as any).securityAlerts ?? true,
        twoFactorEnabled: (user as any).twoFactorEnabled ?? false,
        language: userLang,
      });
      // Sync i18n language with user setting
      if (i18n.language !== userLang) {
        i18n.changeLanguage(userLang);
      }
    }
  }, [user, i18n]);

  const handleToggle = async (key: keyof typeof settings) => {
    const newValue = !settings[key as keyof typeof settings];
    setSettings(prev => ({ ...prev, [key]: newValue }));
    
    try {
      await userService.updateSettings({ [key]: newValue });
      toast.success(t('update_success'));
    } catch (error) {
      setSettings(prev => ({ ...prev, [key]: !newValue })); // Revert on error
      toast.error(t('update_error'));
    }
  };

  const handleLanguageChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    const oldLang = settings.language;
    setSettings(prev => ({ ...prev, language: newLang }));
    
    try {
      await userService.updateSettings({ language: newLang });
      i18n.changeLanguage(newLang);
      toast.success(t('update_success'));
      // No reload needed as i18n handles it reactively
    } catch (error) {
      setSettings(prev => ({ ...prev, language: oldLang }));
      toast.error(t('update_error'));
    }
  };

  const handleTwoFactorToggle = async () => {
    const newValue = !settings.twoFactorEnabled;
    setSettings(prev => ({ ...prev, twoFactorEnabled: newValue }));
    
    try {
      await userService.updateSettings({ twoFactorEnabled: newValue });
      toast.success(t('update_success'));
    } catch (error) {
      setSettings(prev => ({ ...prev, twoFactorEnabled: !newValue }));
      toast.error(t('update_error'));
    }
  };

  const SettingRow = ({ icon: Icon, title, description, children }: any) => (
    <div className="flex items-center justify-between py-6">
      <div className="flex items-start gap-4">
        <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-400">
          <Icon size={20} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );

  const Toggle = ({ active, onClick }: { active: boolean, onClick: () => void }) => (
    <button
      onClick={onClick}
      className={`w-12 h-6 rounded-full transition-all relative ${active ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'}`}
    >
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${active ? 'left-7' : 'left-1'}`} />
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('settings')}</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">{t('manage_account')}</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Bell size={16} />
              {t('notification_preferences')}
            </h2>
          </div>
          <div className="px-6 divide-y divide-slate-100 dark:divide-slate-800">
            <SettingRow 
              icon={Mail} 
              title={t('email_notifications')} 
              description={t('email_desc')}
            >
              <Toggle active={settings.emailNotifications} onClick={() => handleToggle('emailNotifications')} />
            </SettingRow>
            <SettingRow 
              icon={Smartphone} 
              title={t('push_notifications')} 
              description={t('push_desc')}
            >
              <Toggle active={settings.pushNotifications} onClick={() => handleToggle('pushNotifications')} />
            </SettingRow>
            <SettingRow 
              icon={Shield} 
              title={t('security_alerts')} 
              description={t('security_desc')}
            >
              <Toggle active={settings.securityAlerts} onClick={() => handleToggle('securityAlerts')} />
            </SettingRow>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Palette size={16} />
              {t('appearance_localization')}
            </h2>
          </div>
          <div className="px-6 divide-y divide-slate-100 dark:divide-slate-800">
            <SettingRow 
              icon={isDarkMode ? Moon : Sun} 
              title={t('dark_mode')} 
              description={t('dark_mode_desc')}
            >
              <Toggle active={isDarkMode} onClick={toggleDarkMode} />
            </SettingRow>
            <SettingRow 
              icon={Globe} 
              title={t('language')} 
              description={t('language_desc')}
            >
              <select 
                value={settings.language}
                onChange={handleLanguageChange}
                className="bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="English">English</option>
                <option value="Spanish">Español</option>
                <option value="French">Français</option>
                <option value="German">Deutsch</option>
              </select>
            </SettingRow>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Lock size={16} />
              {t('privacy_security')}
            </h2>
          </div>
          <div className="px-6 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold">{t('two_factor')}</h3>
                <p className="text-sm text-slate-500">{t('two_factor_desc')}</p>
              </div>
              <Toggle active={settings.twoFactorEnabled} onClick={handleTwoFactorToggle} />
            </div>
            <div className="flex flex-wrap gap-4 pt-4">
              <button 
                onClick={() => window.location.href = '/profile'} 
                className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                {t('change_password')}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
