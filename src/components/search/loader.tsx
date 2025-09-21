"use client";

import React from 'react';

interface LoaderProps {
  message?: string;
}

export function Loader({ message = "Analyzing your request..." }: LoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative">
        {/* Animated spinner */}
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>

        {/* Pulsing background circle */}
        <div className="absolute inset-0 w-16 h-16 border-4 border-blue-100 rounded-full animate-pulse"></div>
      </div>

      <p className="mt-6 text-slate-600 text-lg font-medium animate-pulse">
        {message}
      </p>

      {/* Loading dots */}
      <div className="flex space-x-1 mt-4">
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  );
}