"use client";

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Send } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled: boolean;
  placeholder?: string;
}

export function ChatInput({ onSend, disabled, placeholder = "e.g., 'Find slides that highlight the football fandom on YouTube and why it's the best platform to reach this audience'" }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // For this prototype, we'll just show an alert that this is a demo.
      alert(`File attachment (${e.target.files[0].name}) is a visual demo and won't be processed.`);
      // Reset file input value to allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message);
      setMessage('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex items-center gap-2 bg-white p-2 rounded-full shadow-lg border border-slate-200 hover:shadow-xl transition-shadow duration-300">
       <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
        accept=".pdf,.pptx,.ppt"
      />
      <Button
        type="button"
        onClick={handleAttachClick}
        disabled={disabled}
        aria-label="Attach documents"
        variant="ghost"
        size="sm"
        className="text-slate-500 rounded-full hover:bg-slate-100 disabled:opacity-50 transition-colors flex-shrink-0"
      >
        <Upload className="h-5 w-5" />
      </Button>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-transparent border-none focus:outline-none text-slate-800 text-lg placeholder-slate-400"
        disabled={disabled}
      />
      <Button
        type="submit"
        disabled={disabled || !message.trim()}
        aria-label="Send message"
        className="bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-200 flex-shrink-0"
        size="sm"
      >
        <Send className="h-5 w-5" />
      </Button>
    </form>
  );
}