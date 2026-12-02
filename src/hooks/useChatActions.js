import { useState, useRef, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { sanitizeInput, buildSecurePrompt } from '@/utils/security';

const MODE_PROMPTS = {
  technical: 'Komunikuj technicky, presne a autoritatívne. Si asistent pre Johana F.',
  friendly: 'Komunikuj priateľsky a zrozumiteľne. Si asistent pre Johana F.',
  expert: 'Poskytuj hĺbkovú analýzu a detailné vysvetlenia. Si analytický asistent.',
  creative: 'Myslíš inovatívne a generuješ nové nápady. Si kreatívny asistent.',
};

const STYLE_PROMPTS = {
  modern: "Modernize and enhance this photo: improve quality, sharpness, colors, lighting. Make it look like a professional modern photograph. High resolution, vivid colors, sharp details.",
  restore: "Restore and colorize this old photo: remove damage, scratches, noise. Enhance clarity. Make it look clean and restored while keeping original composition.",
  cinematic: "Transform this photo into a cinematic, professional style: dramatic lighting, color grading, high contrast. Movie poster quality.",
  hdr: "Apply HDR enhancement to this photo: rich colors, high dynamic range, dramatic shadows and highlights, ultra-sharp details.",
};

const STYLE_LABELS = { modern: 'Modernizovaná', restore: 'Obnovená', cinematic: 'Kinematografická', hdr: 'HDR' };
const SOCIAL_KEYWORDS = ['publikuj na sieť', 'zverejni na sieti', 'postni na sieť', 'zdieľaj na sieti'];
const ENHANCE_KEYWORDS = ['vylepši', 'zmodernizuj', 'obnov fotku', 'prerob fotku'];

export function useChatActions({ user, memories, aiMode, webSearchEnabled, saveConversation }) {
  const [chat, setChat] = useState([]);
  const [input, setInput] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isAITyping, setIsAITyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Refs to always have latest state when calling saveConversation after setChat
  const chatRef = useRef([]);
  chatRef.current = chat;
  const aiModeRef = useRef(aiMode);
  aiModeRef.current = aiMode;

  const doSave = useCallback(() => {
    saveConversation(chatRef.current, aiModeRef.current);
  }, [saveConversation]);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setIsUploading(true);
    const uploaded = [];
    for (const file of files) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        uploaded.push({ name: file.name, url: file_url, type: file.type });
      } catch (error) {
        console.error("Upload failed:", error);
      }
    }
    setUploadedFiles(prev => [...prev, ...uploaded]);
    setIsUploading(false);
  };

  const handleVoiceRecording = async (audioFile) => {
    setIsUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: audioFile });
      setUploadedFiles(prev => [...prev, { name: audioFile.name, url: file_url, type: 'audio/webm' }]);
      setInput('Prepíš obsah tohto audio súboru:');
    } catch (error) {
      console.error("Voice upload failed:", error);
    }
    setIsUploading(false);
  };

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleImageGeneration = async (prompt) => {
    setIsAITyping(true);
    try {
      const { url } = await base44.integrations.Core.GenerateImage({ prompt });
      setIsAITyping(false);
      setChat(prev => [...prev, { role: "ai", text: `🎨 Obrázok vygenerovaný:\n![${prompt}](${url})` }]);
      doSave();
    } catch (error) {
      setIsAITyping(false);
      setChat(prev => [...prev, { role: "ai", text: "Generovanie obrázka zlyhalo." }]);
    }
  };

  const handlePhotoEnhance = async (imageUrl, imageName, style = 'modern') => {
    setIsAITyping(true);
    try {
      const { url } = await base44.integrations.Core.GenerateImage({
        prompt: STYLE_PROMPTS[style],
        existing_image_urls: [imageUrl]
      });
      setIsAITyping(false);
      setChat(prev => [...prev, {
        role: "ai",
        text: `✨ ${STYLE_LABELS[style]} verzia fotky **${imageName}**:\n![enhanced](${url})`
      }]);
      doSave();
    } catch (error) {
      setIsAITyping(false);
      setChat(prev => [...prev, { role: "ai", text: "Vylepšenie fotky zlyhalo." }]);
    }
  };

  const handleExtractData = async (fileUrl, fileName) => {
    setIsAITyping(true);
    try {
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url: fileUrl,
        json_schema: {
          type: "object",
          properties: { extracted_data: { type: "array" }, summary: { type: "string" } }
        }
      });
      setIsAITyping(false);
      if (result.status === 'success') {
        setChat(prev => [...prev, {
          role: "ai",
          text: `📊 Dáta extrahované z ${fileName}:\n\`\`\`json\n${JSON.stringify(result.output, null, 2)}\n\`\`\``
        }]);
      } else {
        setChat(prev => [...prev, { role: "ai", text: `❌ Extrakcia zlyhala: ${result.details}` }]);
      }
      doSave();
    } catch (error) {
      setIsAITyping(false);
      setChat(prev => [...prev, { role: "ai", text: "Extrakcia dát zlyhala." }]);
    }
  };

  const handleCommand = async () => {
    if (!input.trim() && uploadedFiles.length === 0) return;
    const cleanInput = sanitizeInput(input);

    // Memory store
    if (cleanInput.toLowerCase().includes('zapamätaj si') || cleanInput.toLowerCase().includes('ulož do pamäte')) {
      const memoryText = cleanInput.replace(/zapamätaj si|ulož do pamäte/gi, '').trim();
      if (memoryText) {
        await base44.entities.Memory.create({ key: `memory_${Date.now()}`, value: memoryText, category: 'fact', tags: [] });
        setChat(prev => [...prev,
          { role: 'user', text: cleanInput },
          { role: 'ai', text: `✓ Zapamätané: "${memoryText}"` }
        ]);
        doSave();
        setInput('');
        return;
      }
    }

    // Memory retrieve
    if (cleanInput.toLowerCase().includes('čo si pamätáš') || cleanInput.toLowerCase().includes('vyhľadaj v pamäti')) {
      const searchTerm = cleanInput.replace(/čo si pamätáš|vyhľadaj v pamäti/gi, '').trim().toLowerCase();
      const relevantMemories = memories.filter(m =>
        m.value.toLowerCase().includes(searchTerm) ||
        m.key.toLowerCase().includes(searchTerm) ||
        m.tags?.some(t => t.toLowerCase().includes(searchTerm))
      );
      const response = relevantMemories.length > 0
        ? `📚 Našiel som v pamäti:\n\n${relevantMemories.map(m => `• **${m.key}**: ${m.value}`).join('\n')}`
        : '🔍 V pamäti som nenašiel nič relevantné.';
      setChat(prev => [...prev,
        { role: 'user', text: cleanInput },
        { role: 'ai', text: response }
      ]);
      doSave();
      setInput('');
      return;
    }

    const hasImage = uploadedFiles.some(f => f.type?.startsWith('image'));
    const isAnalyzeCmd = cleanInput.toLowerCase().includes('analyzuj') || cleanInput.toLowerCase().includes('čo vidíš');
    const isExtractCmd = cleanInput.toLowerCase().includes('extrahuj');

    // Photo editing with custom prompt
    if (hasImage && cleanInput.trim() && !isAnalyzeCmd && !isExtractCmd) {
      const imageFile = uploadedFiles.find(f => f.type?.startsWith('image'));
      setChat(prev => [...prev, { role: 'user', text: cleanInput, files: uploadedFiles }]);
      const currentInput = cleanInput;
      setInput('');
      setUploadedFiles([]);
      setIsAITyping(true);
      try {
        const { url } = await base44.integrations.Core.GenerateImage({
          prompt: currentInput,
          existing_image_urls: [imageFile.url]
        });
        setIsAITyping(false);
        setChat(prev => [...prev, { role: 'ai', text: `✨ Upravený obrázok podľa promptu:\n![${currentInput}](${url})` }]);
        doSave();
      } catch (error) {
        setIsAITyping(false);
        setChat(prev => [...prev, { role: 'ai', text: 'Úprava obrázka zlyhala.' }]);
      }
      return;
    }

    // Preset photo enhancement
    const isEnhanceCommand = ENHANCE_KEYWORDS.some(k => cleanInput.toLowerCase().includes(k));
    if (isEnhanceCommand && uploadedFiles.some(f => f.type?.startsWith('image'))) {
      const imageFile = uploadedFiles.find(f => f.type?.startsWith('image'));
      let style = 'modern';
      if (cleanInput.toLowerCase().includes('obnov') || cleanInput.toLowerCase().includes('reštaur')) style = 'restore';
      else if (cleanInput.toLowerCase().includes('kino') || cleanInput.toLowerCase().includes('cinema')) style = 'cinematic';
      else if (cleanInput.toLowerCase().includes('hdr')) style = 'hdr';
      setChat(prev => [...prev, { role: 'user', text: cleanInput, files: uploadedFiles }]);
      setInput('');
      setUploadedFiles([]);
      await handlePhotoEnhance(imageFile.url, imageFile.name, style);
      return;
    }

    // Data extraction
    if (cleanInput.toLowerCase().includes('extrahuj') && uploadedFiles.length > 0) {
      setChat(prev => [...prev, { role: 'user', text: cleanInput, files: uploadedFiles }]);
      const file = uploadedFiles[0];
      setInput('');
      setUploadedFiles([]);
      await handleExtractData(file.url, file.name);
      return;
    }

    // Image generation
    if (cleanInput.toLowerCase().includes('vygeneruj obrázok') || cleanInput.toLowerCase().includes('vytvor obrázok')) {
      const imagePrompt = cleanInput.replace(/vygeneruj obrázok|vytvor obrázok/gi, '').trim();
      if (imagePrompt) {
        setChat(prev => [...prev, { role: 'user', text: cleanInput }]);
        setInput('');
        await handleImageGeneration(imagePrompt);
        return;
      }
    }

    // Email — admin only
    if (cleanInput.toLowerCase().includes('pošli email')) {
      if (user?.role !== 'admin') {
        setChat(prev => [...prev, { role: 'ai', text: '⛔ Odosielanie emailov je dostupné len pre administrátorov.' }]);
        setInput('');
        return;
      }
      const emailMatch = cleanInput.match(/pošli email na (.+?) s predmetom (.+?) a textom (.+)/i);
      if (emailMatch) {
        const [_, to, subject, body] = emailMatch;
        setChat(prev => [...prev, { role: 'user', text: cleanInput }]);
        setInput('');
        setIsAITyping(true);
        try {
          await base44.integrations.Core.SendEmail({ to: to.trim(), subject: subject.trim(), body: body.trim() });
          setIsAITyping(false);
          setChat(prev => [...prev, { role: 'ai', text: `✉️ Email úspešne odoslaný na ${to}` }]);
          doSave();
        } catch (error) {
          setIsAITyping(false);
          setChat(prev => [...prev, { role: 'ai', text: 'Odoslanie emailu zlyhalo.' }]);
        }
        return;
      }
    }

    // Social post
    const isSocialCommand = SOCIAL_KEYWORDS.some(k => cleanInput.toLowerCase().startsWith(k));
    if (isSocialCommand) {
      if (!user) {
        setChat(prev => [...prev, { role: 'ai', text: '⛔ Musíte byť prihlásený pre zverejňovanie príspevkov na Cybernetic Mind.' }]);
        setInput('');
        return;
      }
      const postText = cleanInput.replace(new RegExp(SOCIAL_KEYWORDS.join('|'), 'gi'), '').trim();
      const mediaFile = uploadedFiles.find(f => f.type?.startsWith('image') || f.type?.startsWith('video'));
      const isVideo = Boolean(mediaFile?.type?.startsWith('video'));
      setChat(prev => [...prev, { role: 'user', text: cleanInput, files: uploadedFiles }]);
      setInput('');
      setUploadedFiles([]);
      setIsAITyping(true);
      try {
        await base44.entities.Post.create({
          content: postText || (mediaFile ? (isVideo ? '📺 Zdieľal video z Terminálu' : '📷 Zdieľal obrázok z Terminálu') : 'Nová aktualizácia z Terminálu'),
          image_url: mediaFile ? mediaFile.url : "",
          author_name: user.full_name || user.email.split('@')[0],
          author_avatar: "",
          media_type: mediaFile ? (isVideo ? "video" : "image") : "text",
          mood: "excited"
        });
        setIsAITyping(false);
        setChat(prev => [...prev, { role: 'ai', text: '✅ Príspevok bol úspešne zverejnený v sociálnej sieti Cybernetic Mind.' }]);
        doSave();
      } catch (error) {
        setIsAITyping(false);
        setChat(prev => [...prev, { role: 'ai', text: '❌ Zverejnenie príspevku zlyhalo.' }]);
      }
      return;
    }

    // Default: InvokeLLM
    const userMessage = {
      role: 'user',
      text: cleanInput || '📎 Súbory pripojené',
      files: uploadedFiles,
      timestamp: new Date().toISOString()
    };
    setChat(prev => [...prev, userMessage]);

    const currentInput = cleanInput;
    const currentFiles = uploadedFiles;
    setInput('');
    setUploadedFiles([]);
    setIsAITyping(true);

    try {
      const fileUrls = currentFiles.length > 0 ? currentFiles.map(f => f.url) : undefined;
      const memoryContext = memories.length > 0
        ? `\n\nKontext z pamäte:\n${memories.slice(0, 5).map(m => `${m.key}: ${m.value}`).join('\n')}`
        : '';
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: buildSecurePrompt(MODE_PROMPTS[aiMode] || MODE_PROMPTS.technical, currentInput, memoryContext),
        file_urls: fileUrls,
        ...(webSearchEnabled ? { add_context_from_internet: true, model: 'gemini_3_flash' } : {}),
      });
      setIsAITyping(false);
      setChat(prev => [...prev, { role: "ai", text: response, timestamp: new Date().toISOString() }]);
      base44.analytics.track({ eventName: 'chat_message_sent' });
      doSave();
    } catch (error) {
      setIsAITyping(false);
      const errMsg = String(error?.message || error || '');
      const text = errMsg.includes('limit')
        ? '⚠️ Bol dosiahnutý mesačný limit AI integrácií. Limit sa obnoví automaticky ďalší mesiac.'
        : 'Jadro je momentálne v stave rekalibrácie. Skúste to o chvíľu.';
      setChat(prev => [...prev, { role: "ai", text }]);
    }
  };

  return {
    chat, setChat,
    input, setInput,
    uploadedFiles,
    isAITyping,
    isUploading,
    handleFileUpload,
    handleVoiceRecording,
    removeFile,
    handleImageGeneration,
    handlePhotoEnhance,
    handleCommand,
  };
}