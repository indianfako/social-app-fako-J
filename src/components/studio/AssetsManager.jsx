import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, Video, Music, Upload, Trash2, FileText } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function AssetsManager() {
  const [assets, setAssets] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setUploading(true);
    for (const file of files) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const type = file.type.startsWith('video') ? 'video' : file.type.startsWith('audio') ? 'audio' : file.type.startsWith('image') ? 'image' : 'file';
        setAssets(prev => [...prev, { id: Date.now() + Math.random(), name: file.name, url: file_url, type, size: file.size }]);
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
    setUploading(false);
  };

  const removeAsset = (id) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const iconMap = { image: ImageIcon, video: Video, audio: Music, file: FileText };
  const colorMap = { image: 'text-indigo-400', video: 'text-purple-400', audio: 'text-emerald-400', file: 'text-slate-400' };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 text-white"><ImageIcon className="text-indigo-500" size={20} /> Assety</h2>
          <p className="text-neutral-400 text-sm mt-1">Spravujte médiá a súbory projektu</p>
        </div>
        <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-xs font-medium text-white transition-colors">
          {uploading ? 'Nahrávam...' : <><Upload size={14} /> Nahrať</>}
        </button>
        <input ref={fileInputRef} type="file" multiple accept="image/*,video/*,audio/*,.pdf,.txt,.doc" className="hidden" onChange={handleUpload} />
      </div>

      {assets.length === 0 ? (
        <div className="border-2 border-dashed border-neutral-800 rounded-xl p-12 flex flex-col items-center text-neutral-500">
          <Upload size={48} className="mb-4 opacity-20" />
          <p>Zatiaľ žiadne assety. Nahrajte súbory.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {assets.map(asset => {
            const Icon = iconMap[asset.type] || FileText;
            return (
              <motion.div key={asset.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#111] border border-neutral-800 rounded-xl overflow-hidden group">
                <div className="aspect-video bg-neutral-900 flex items-center justify-center relative">
                  {asset.type === 'image' ? (
                    <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                  ) : (
                    <Icon size={32} className={colorMap[asset.type]} />
                  )}
                  <button onClick={() => removeAsset(asset.id)} className="absolute top-2 right-2 p-1.5 bg-black/60 text-red-400 hover:text-red-300 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} />
                  </button>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-white truncate">{asset.name}</p>
                  <p className="text-[10px] text-slate-500">{formatSize(asset.size)}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}