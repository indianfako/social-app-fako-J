import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Youtube, Link2, X, Share2, Image as ImageIcon } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function SocialMediaUpload({ isOpen, onClose, onImageUploaded }) {
  const [activeTab, setActiveTab] = useState('disk');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [platformUrl, setPlatformUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setIsUploading(true);
    const uploaded = [];
    for (const file of files) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        uploaded.push({ name: file.name, url: file_url, type: file.type });
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
    setUploadedFiles(prev => [...prev, ...uploaded]);
    setIsUploading(false);
  };

  const copyYoutubeEmbed = () => {
    const match = youtubeUrl.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    if (match) {
      const embedUrl = `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0&origin=${encodeURIComponent(window.location.origin)}`;
      navigator.clipboard?.writeText(embedUrl);
      setUploadedFiles(prev => [...prev, { name: 'YouTube video', url: embedUrl, type: 'video/youtube', embed: true }]);
      setYoutubeUrl('');
    }
  };

  const addPlatformLink = () => {
    if (platformUrl.trim()) {
      setUploadedFiles(prev => [...prev, { name: platformUrl, url: platformUrl, type: 'link', embed: false }]);
      setPlatformUrl('');
    }
  };

  const removeItem = (idx) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleShare = () => {
    if (uploadedFiles.length === 0) return;
    if (onImageUploaded) {
      onImageUploaded(uploadedFiles[0]);
    }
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
            className="bg-slate-950 border border-cyan-900/50 rounded-2xl p-5 max-w-md w-full max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                <Upload size={16} /> Nahrať Médiá
              </h2>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
                <X size={18} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-slate-900/50 p-1 rounded-lg">
              {[
                { id: 'disk', label: 'Disk', icon: ImageIcon },
                { id: 'youtube', label: 'YouTube', icon: Youtube },
                { id: 'link', label: 'Odkaz', icon: Link2 },
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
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
                  accept="image/*,video/*,.pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Upload size={28} className="text-cyan-600" />
                <p className="text-xs text-slate-400 text-center">
                  {isUploading ? 'Nahrávam...' : 'Klikni pre výber súborov z disku'}
                </p>
                <p className="text-[10px] text-slate-600">Obrázky, videá, PDF, dokumenty</p>
              </div>
            )}

            {/* YouTube */}
            {activeTab === 'youtube' && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-500 uppercase">Vlož YouTube URL</p>
                <div className="flex gap-2">
                  <input
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                    className="flex-1 bg-black border border-cyan-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 outline-none"
                  />
                  <button
                    onClick={copyYoutubeEmbed}
                    className="px-3 py-2 bg-red-700 text-white rounded-lg text-xs font-bold hover:bg-red-600"
                  >
                    <Youtube size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Platform link */}
            {activeTab === 'link' && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-500 uppercase">Vlož odkaz z akejkoľvek platformy</p>
                <div className="flex gap-2">
                  <input
                    value={platformUrl}
                    onChange={(e) => setPlatformUrl(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 bg-black border border-cyan-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:border-cyan-500 outline-none"
                  />
                  <button
                    onClick={addPlatformLink}
                    className="px-3 py-2 bg-cyan-700 text-white rounded-lg text-xs font-bold hover:bg-cyan-600"
                  >
                    <Link2 size={14} />
                  </button>
                </div>
                <p className="text-[10px] text-slate-600">TikTok, Instagram, Facebook, Vimeo...</p>
              </div>
            )}

            {/* Uploaded items */}
            {uploadedFiles.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Nahrané ({uploadedFiles.length})</p>
                {uploadedFiles.map((file, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-2 bg-cyan-900/20 border border-cyan-800/50 rounded-lg px-3 py-2"
                  >
                    {file.embed ? <Youtube size={14} className="text-red-400" /> : <ImageIcon size={14} className="text-cyan-400" />}
                    <span className="text-xs text-slate-300 flex-1 truncate">{file.name}</span>
                    <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-300">
                      <X size={12} />
                    </button>
                  </motion.div>
                ))}

                <button
                  onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 mt-2 py-2.5 bg-cyan-600 text-white rounded-lg text-xs font-bold hover:bg-cyan-500 transition-colors"
                >
                  <Share2 size={14} /> Pridať do príspevku
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}