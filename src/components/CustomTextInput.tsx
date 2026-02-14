import React, { useState } from 'react';
import { PenLine, ArrowLeft, Share2, Download } from 'lucide-react';
import TypingTestCustom from './TypingTestCustom';

interface CustomTextInputProps {
  onBack: () => void;
}

export default function CustomTextInput({ onBack }: CustomTextInputProps) {
  const [customText, setCustomText] = useState('');
  const [isStarted, setIsStarted] = useState(false);

  // Check for shared text in URL on mount
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('text');
    if (shared) {
      try {
        const decoded = decodeURIComponent(shared);
        setCustomText(decoded);
      } catch {
        // invalid encoding, ignore
      }
    }
  }, []);

  const handleStart = () => {
    if (customText.trim().length < 10) return;
    setIsStarted(true);
  };

  const handleShare = () => {
    const url = `${window.location.origin}${window.location.pathname}?text=${encodeURIComponent(customText)}`;
    navigator.clipboard.writeText(url);
    alert('Länk kopierad! Dela den med dina elever.');
  };

  if (isStarted) {
    return (
      <TypingTestCustom
        targetText={customText.trim()}
        onBack={() => setIsStarted(false)}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <PenLine className="w-6 h-6 md:w-8 md:h-8 text-indigo-600" />
        <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          Egen Text
        </h1>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm space-y-4">
        <p className="text-gray-600">
          Klistra in valfri svensk text att öva på. Perfekt för arbetsplatsdokument, nyhetsartiklar eller texter från lärare.
        </p>
        <textarea
          value={customText}
          onChange={e => setCustomText(e.target.value)}
          className="w-full p-4 rounded-xl border-2 border-gray-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all min-h-[160px] text-base"
          placeholder="Skriv eller klistra in din text här..."
        />
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-400">
            {customText.trim().length < 10
              ? `Minst 10 tecken (${customText.trim().length}/10)`
              : `${customText.trim().split(/\s+/).length} ord`}
          </p>
          <div className="flex gap-2">
            {customText.trim().length >= 10 && (
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors text-sm"
              >
                <Share2 className="w-4 h-4" />
                Dela länk
              </button>
            )}
            <button
              onClick={handleStart}
              disabled={customText.trim().length < 10}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-all text-sm font-medium ${
                customText.trim().length < 10
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg'
              }`}
            >
              <Download className="w-4 h-4" />
              Starta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
