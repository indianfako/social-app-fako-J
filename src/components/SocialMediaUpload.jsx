import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Youtube, Link2, X, Share2, Image as ImageIcon, Video as VideoIcon, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { parseExternalMediaUrl } from '@/utils/mediaUrl';

export default function SocialMediaUpload({ isOpen, onClose, onImageUploaded, initialTab = 'disk' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [platformUrl, setPlatformUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'disk');
      setUploadError('');
    }
  }, [isOpen, initialTab]);

  const handleClose = () => {
    setUploadedFiles([]);
    setYoutubeUrl('');
    setPlatformUrl('');
    setUploadError('');
    onClose?.();
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setIsUploading(true);
    setUploadError('');
    const uploaded = [];
    for (const file of files) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        if (file_url) {
          const mediaType = file.type?.startsWith('video') ? 'video' : 'image';
          uploaded.push({ name: file.name, url: file_url, type: file.type, mediaType, embed: false });
        }
      } catch (err) {
        console.error('Upload failed:', err);
        setUploadError(`Nepodarilo sa nahrať súbor ${file.name}.`);
      }
    }
    if (uploaded.length > 0) {
      setUploadedFiles((prev) => [...prev, ...uploaded]);
    }
    setIsUploading(false);
  };

  const addMediaUrlItem = (rawInput) => {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) return null;
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = parseExternalMediaUrl(normalized, window.location.origin);
    if (!parsed.embedUrl) {
      setUploadError('Zadajte platný odkaz (napr. https://...).');
      return null;
    }
    setUploadError('');
    const item = {
      name: `${parsed.provider || 'Médium'}: ${trimmed.slice(0, 42)}`,
      url: parsed.embedUrl,
      type: parsed.mediaType === 'video' && parsed.isEmbed ? 'video/embed' : parsed.mediaType,
      mediaType: parsed.mediaType,
      embed: parsed.isEmbed,
    };
    setUploadedFiles((prev) => [...prev, item]);
    return item;
  };

  const handleAddYoutube = () => {
    const parsed = parseExternalMediaUrl(youtubeUrl, window.location.origin);
    if (parsed.mediaType !== 'video' || !parsed.embedUrl) {
      setUploadError('Zadajte platnú YouTube alebo Vimeo URL (napr. youtube.com/watch?v=..., youtu.be/..., shorts/...).');
      return;
    }
    setUploadError('');
    setUploadedFiles((prev) => [
      ...prev,
      {
        name: `${parsed.provider} video`,
        url: parsed.embedUrl,
        type: parsed.isEmbed ? 'video/embed' : 'video/mp4',
        mediaType: 'video',
        embed: parsed.isEmbed,
      },
    ]);
    setYoutubeUrl('');
  };

  const handleAddPlatformLink = () => {
    const added = addMediaUrlItem(platformUrl);
    if (added) {
      setPlatformUrl('');
    }
  };

  const removeItem = (idx) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleShare = () => {
    let selected = uploadedFiles[uploadedFiles.length - 1];
    if (!selected && activeTab === 'youtube' && youtubeUrl.trim()) {
      const parsed = parseExternalMediaUrl(youtubeUrl, window.location.origin);
      if (parsed.mediaType === 'video' && parsed.embedUrl) {
        selected = {
          name: `${parsed.provider} video`,
          url: parsed.embedUrl,
          type: parsed.isEmbed ? 'video/embed' : 'video/mp4',
          mediaType: 'video',
          embed: parsed.isEmbed,
        };
      }
    } else if (!selected && activeTab === 'link' && platformUrl.trim()) {
      const trimmed = platformUrl.trim();
      const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      const parsed = parseExternalMediaUrl(normalized, window.location.origin);
      selected = {
        name: `${parsed.provider || 'Médium'}`,
        url: parsed.embedUrl,
        type: parsed.mediaType === 'video' && parsed.isEmbed ? 'video/embed' : parsed.mediaType,
        mediaType: parsed.mediaType,
        embed: parsed.isEmbed,
      };
    }

    if (!selected) return;
    if (onImageUploaded) {
      onImageUploaded(selected);
    }
    setUploadedFiles([]);
    setYoutubeUrl('');
    setPlatformUrl('');
    setUploadError('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-950 border border-cyan-900/50 rounded-2xl p-5 max-w-md w-full max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                <Upload size={16} /> Nahrať Médiá
              </h2>
              <button type="button" onClick={handleClose} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-slate-900/50 p-1 rounded-lg">
              {[
                { id: 'disk', label: 'Zariadenie', icon: ImageIcon },
                { id: 'youtube', label: 'Video URL', icon: Youtube },
                { id: 'link', label: 'Iná sieť / URL', icon: Link2 },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setUploadError('');
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[11px] font-medium transition-all ${
                      activeTab === tab.id ? 'bg-cyan-700 text-white' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Icon size={12} /> {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Disk upload */}
            {activeTab === 'disk' && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-cyan-900/50 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-cyan-700 transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload size={28} className="text-cyan-600" />
                <p className="text-xs text-slate-300 text-center">
                  {isUploading ? 'Nahrávam médium...' : 'Klikni pre výber fotky alebo videa'}
                </p>
                <p className="text-[10px] text-slate-500">JPG, PNG, WEBP, GIF, MP4, WebM</p>
              </div>
            )}

            {/* YouTube / Vimeo */}
            {activeTab === 'youtube' && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 uppercase">Vlož YouTube, Shorts, Vimeo alebo TikTok URL</p>
                <div className="flex gap-2">
                  <input
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddYoutube())}
                    placeholder="https://youtube.com/watch?v=..."
                    className="flex-1 bg-black border border-cyan-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddYoutube}
                    className="px-3 py-2 bg-red-700 text-white rounded-lg text-xs font-bold hover:bg-red-600 flex items-center gap-1 whitespace-nowrap"
                  >
                    <Youtube size={14} /> Pridať
                  </button>
                </div>
              </div>
            )}

            {/* Platform / Direct media link */}
            {activeTab === 'link' && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400 uppercase">Odkaz na fotku, video alebo príspevok z inej siete</p>
                <div className="flex gap-2">
                  <input
                    value={platformUrl}
                    onChange={(e) => setPlatformUrl(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPlatformLink())}
                    placeholder="https://... (.jpg, .mp4, TikTok, Instagram, FB)"
                    className="flex-1 bg-black border border-cyan-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddPlatformLink}
                    className="px-3 py-2 bg-cyan-700 text-white rounded-lg text-xs font-bold hover:bg-cyan-600 flex items-center gap-1 whitespace-nowrap"
                  >
                    <Link2 size={14} /> Pridať
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">Priame URL obrázkov/videí sa automaticky zobrazia v príspevku.</p>
              </div>
            )}

            {uploadError && (
              <p className="mt-3 text-xs text-red-400 bg-red-950/40 border border-red-900/60 rounded-lg px-3 py-2">
                {uploadError}
              </p>
            )}

            {/* Uploaded items */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <CheckCircle2 size={12} className="text-emerald-400" /> Pripravené ({uploadedFiles.length})
                </p>
                {uploadedFiles.map((file, idx) => (
                  <motion.div
                    key={`${file.url}-${idx}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 bg-cyan-900/20 border border-cyan-800/50 rounded-lg px-3 py-2"
                  >
                    {file.mediaType === 'image' ? (
                      <img src={file.url} alt="" className="w-9 h-9 rounded object-cover flex-shrink-0 bg-black" />
                    ) : file.embed ? (
                      <Youtube size={16} className="text-red-400 flex-shrink-0" />
                    ) : file.mediaType === 'video' ? (
                      <VideoIcon size={16} className="text-cyan-400 flex-shrink-0" />
                    ) : (
                      <Link2 size={16} className="text-cyan-400 flex-shrink-0" />
                    )}
                    <span className="text-xs text-slate-200 flex-1 truncate">{file.name}</span>
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-300">
                      <X size={14} />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

            {(uploadedFiles.length > 0 || (activeTab === 'youtube' && youtubeUrl.trim()) || (activeTab === 'link' && platformUrl.trim())) && (
              <button
                type="button"
                onClick={handleShare}
                className="w-full flex items-center justify-center gap-2 mt-4 py-2.5 bg-cyan-600 text-white rounded-lg text-xs font-bold hover:bg-cyan-500 transition-colors"
              >
                <Share2 size={14} /> Pridať do príspevku
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}