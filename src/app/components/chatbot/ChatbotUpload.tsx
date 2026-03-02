import { motion } from 'motion/react';
import React, { useState, useCallback } from 'react';
import { Upload, FileText, Image as ImageIcon, X, ArrowRight } from 'lucide-react';
import type { UploadedFile, Language } from '../../types/chatbot';
import { translations } from '../../data/conversations';

interface ChatbotUploadProps {
  onSubmit: (files?: UploadedFile[]) => void;
  onSkip: () => void;
  files: UploadedFile[];
  onFilesChange: React.Dispatch<React.SetStateAction<UploadedFile[]>>;
  language?: Language;
}

export function ChatbotUpload({ onSubmit, onSkip, files, onFilesChange, language = 'DE' }: ChatbotUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFiles = (fileList: FileList) => {
    const newFiles: UploadedFile[] = [];

    Array.from(fileList).forEach((file) => {
      if (file.type.startsWith('image/') || file.type === 'application/pdf') {
        const id = Math.random().toString(36).substring(7);
        const uploadedFile: UploadedFile = {
          id,
          file,
          type: file.type,
        };

        newFiles.push(uploadedFile);

        // Create preview for images asynchronously and update parent state when ready
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const result = e.target?.result as string;
            onFilesChange((prev) => prev.map((f) => (f.id === id ? { ...f, preview: result } : f)));
          };
          reader.readAsDataURL(file);
        }
      }
    });

    if (newFiles.length > 0) {
      onFilesChange((prev) => [...prev, ...newFiles]);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (id: string) => {
    onFilesChange((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = () => {
    // 5) Log files before sending for debugging
    console.log('ChatbotUpload - submitting files count:', files.length);
    console.log('ChatbotUpload - files:', files.map(f => ({ name: f.file.name, size: f.file.size, type: f.file.type })));

    // 6) Verify selectedFiles state is populated
    if (!files || files.length === 0) {
      console.warn('No files selected to submit');
      onSubmit([]);
      return;
    }

    // Tell parent to proceed; parent holds the canonical files state
    onSubmit(files);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="mt-4 mb-6"
    >
      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
          isDragging
            ? 'border-[#d4a645] bg-[#d4a645]/5'
            : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        }`}
      >
        <input
          type="file"
          id="file-upload"
          multiple
          accept="image/*,.pdf"
            onChange={handleFileInput}
          className="hidden"
        />
        
        <label htmlFor="file-upload" className="cursor-pointer">
          <Upload className={`w-12 h-12 mx-auto mb-4 ${isDragging ? 'text-[#d4a645]' : 'text-gray-400'}`} />
          <p className="text-[#2d2d2d] font-medium mb-2">
            {/** Use translation key "dragFiles" */}
            { (translations as any)[language]?.dragFiles ?? 'Dateien hierher ziehen oder klicken' }
          </p>
          <p className="text-sm text-gray-500">
            { (translations as any)[language]?.uploadFormats ?? 'Bilder (JPG, PNG) oder PDF-Dateien' }
          </p>
        </label>
      </div>

      {/* File Preview List */}
      {files.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-4 space-y-2"
        >
          {files.map((file, index) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg group hover:border-[#d4a645] transition-colors"
            >
              {/* File Icon/Preview */}
              <div className="w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                {file.preview ? (
                  <img src={file.preview} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FileText className="w-6 h-6 text-gray-400" />
                )}
              </div>

              {/* File Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#2d2d2d] truncate">
                  {file.file.name}
                </p>
                <p className="text-xs text-gray-500">
                  {(file.file.size / 1024).toFixed(1)} KB
                </p>
              </div>

              {/* Remove Button */}
                <button
                onClick={() => removeFile(file.id)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={onSkip}
          className="flex-1 px-6 py-4 bg-white border-2 border-gray-200 text-[#2d2d2d] font-semibold rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all"
        >
          { (translations as any)[language]?.skip ?? 'Überspringen' }
        </button>
        <button
          onClick={handleSubmit}
          disabled={files.length === 0}
          className="flex-1 px-6 py-4 bg-gradient-to-r from-[#d4a645] to-[#b8922f] text-white font-semibold rounded-xl hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none flex items-center justify-center gap-2"
        >
          {files.length > 0
            ? `${files.length} ${files.length === 1 ? ((translations as any)[language]?.file ?? 'Datei') : ((translations as any)[language]?.files ?? 'Dateien')} ${(translations as any)[language]?.continueButton ?? 'hochladen'}`
            : ((translations as any)[language]?.continueButton ?? 'Weiter')}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}
