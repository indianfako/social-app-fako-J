import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Sparkles, Download, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

export default function ProfileSettings({ isOpen, onClose }) {
  const { user, updateMe } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleGenerateAvatar = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const { url } = await base44.integrations.Core.GenerateImage({
        prompt: `Professional profile avatar photo: ${aiPrompt}. High quality, portrait style, suitable for social media profile picture.`
      });
      setAvatarUrl(url);
    } catch (err) {
      console.error('AI generation failed:', err);
    }
    setIsGenerating(false);
  };

  const handleDownloadAvatar = () => {
    if (!avatarUrl) return;
    const a = document.createElement('a');
    a.href = avatarUrl;
    a.download = 'profile-avatar.jpg';
    a.target = '_blank';
    a.click();
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: fullName,
        bio,
        avatar_url: avatarUrl,
      });
      setSavedMsg('Profil uložený!');
      setTimeout(() => setSavedMsg(''), 2000);
    } catch (err) {
      console.error('Save failed:', err);
    }
    setIsSaving(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-950 border border-purple-900/50 rounded-2xl p-5 max-w-md w-full max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
                <User size={16} /> Nastavenie profilu
              </h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>

            {/* Avatar Preview */}
            <div className="flex flex-col items-center gap-3 mb-5">
              <div className="w-24 h-24 rounded-full border-2 border-purple-700/50 overflow-hidden bg-slate-900 flex items-center justify-center">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={36} className="text-purple-700" />
                )}
              </div>
              {avatarUrl && (
                <button
                  onClick={handleDownloadAvatar}
                  className="flex items-center gap-1.5 text-[11px] text-purple-400 hover:text-purple-300"
                >
                  <Download size={12} /> Stiahnuť foto
                </button>
              )}
            </div>

            {/* AI Avatar Generator */}
            <div className="mb-4 space-y-2">
              <p className="text-[10px] text-slate-500 uppercase font-semibold flex items-center gap-1">
                <Sparkles size={10} className="text-purple-400" /> AI generovanie fotky
              </p>
              <div className="flex gap-2">
                <input
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Opíš ako má vyzerať tvoj avatar..."
                  className="flex-1 bg-black border border-purple-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-purple-500 outline-none"
                />
                <button
                  onClick={handleGenerateAvatar}
                  disabled={isGenerating || !aiPrompt.trim()}
                  className="px-3 py-2 bg-purple-700 text-white rounded-lg text-xs font-bold hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div className="mb-3">
              <label className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Meno</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-black border border-purple-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-purple-500 outline-none"
              />
            </div>

            {/* Bio */}
            <div className="mb-4">
              <label className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Niečo o tebe..."
                className="w-full bg-black border border-purple-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-purple-500 outline-none resize-none"
              />
            </div>

            {/* Save */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-700 text-white rounded-lg text-xs font-bold hover:bg-purple-600 disabled:opacity-50 transition-colors"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <ImageIcon size={14} />}
              Uložiť profil
            </button>

            {savedMsg && (
              <p className="text-center text-xs text-green-400 mt-2">{savedMsg}</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}