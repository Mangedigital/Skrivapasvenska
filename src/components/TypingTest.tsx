import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCcw, CheckCircle, Keyboard, ArrowLeft } from 'lucide-react';
import TextDisplay from './TextDisplay';
import ErrorSummary from './ErrorSummary';
import PerformanceTips from './PerformanceTips';
import CharacterHeatmap from './CharacterHeatmap';
import { analyzeText, calculateAccuracy } from '../utils/textAnalysis';
import { analyzeCharErrors } from '../utils/charAnalysis';
import { generateFeedback } from '../utils/feedbackAnalysis';
import { saveResult } from '../utils/progressStorage';
import { sampleTexts } from '../data/sampleTexts';
import type { JobCategory } from '../App';

interface TypingTestProps {
  category: JobCategory;
  onBack: () => void;
}

export default function TypingTest({ category, onBack }: TypingTestProps) {
  const [currentText, setCurrentText] = useState('');
  const [targetText, setTargetText] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [errors, setErrors] = useState<Array<{ type: string; description: string; count: number }>>([]);
  const [tips, setTips] = useState<Array<{ title: string; description: string; priority: number }>>([]);
  const [showTips, setShowTips] = useState(false);
  const [charErrors, setCharErrors] = useState<Record<string, number>>({});

  const getNewText = useCallback(() => {
    const textsForCategory = sampleTexts.filter(
      t => t.difficulty === difficulty && t.category === category
    );
    const randomIndex = Math.floor(Math.random() * textsForCategory.length);
    return textsForCategory[randomIndex]?.text || 'Ingen text tillgänglig för denna kategori.';
  }, [difficulty, category]);

  const resetTest = useCallback(() => {
    setCurrentText('');
    setTargetText(getNewText());
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setIsCompleted(false);
    setShowAnalysis(false);
    setErrors([]);
    setTips([]);
    setShowTips(false);
    setCharErrors({});
  }, [getNewText]);

  useEffect(() => {
    resetTest();
  }, [resetTest, difficulty]);

  const calculateStats = useCallback((text: string, start: number | null) => {
    if (!start) return;
    const timeElapsed = (Date.now() - start) / 1000 / 60;
    const wordsTyped = text.trim().split(/\s+/).length;
    const newWpm = Math.round(wordsTyped / timeElapsed);
    const newAccuracy = calculateAccuracy(text, targetText);
    setWpm(newWpm);
    setAccuracy(newAccuracy);
  }, [targetText]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    let currentStart = startTime;
    if (!startTime && newText.length === 1) {
      currentStart = Date.now();
      setStartTime(currentStart);
    }
    setCurrentText(newText);
    calculateStats(newText, currentStart);
    setIsCompleted(newText.trim().endsWith('.'));
  };

  const handleAnalyze = () => {
    const textErrors = analyzeText(currentText, targetText);
    const charErrs = analyzeCharErrors(currentText, targetText);
    setErrors(textErrors);
    setCharErrors(charErrs);
    setShowAnalysis(true);
    const feedback = generateFeedback(wpm, accuracy, textErrors);
    setTips(feedback);
    setShowTips(feedback.length > 0);

    if (category) {
      saveResult({
        category,
        difficulty,
        wpm,
        accuracy,
        errors: textErrors.map(e => ({ type: e.type, count: e.count })),
        charErrors: charErrs,
        timestamp: Date.now(),
      });
    }
  };

  const difficultyOptions = [
    { id: 'easy', label: 'Lätt', bgColor: 'bg-green-500/30', selectedBg: 'bg-green-100', textColor: 'text-green-800' },
    { id: 'medium', label: 'Medel', bgColor: 'bg-yellow-500/30', selectedBg: 'bg-yellow-100', textColor: 'text-yellow-800' },
    { id: 'hard', label: 'Svår', bgColor: 'bg-red-500/30', selectedBg: 'bg-red-100', textColor: 'text-red-800' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Keyboard className="w-6 h-6 md:w-8 md:h-8 text-indigo-600" />
          <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
            Skriv På Svenska
          </h1>
        </div>
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
          <div className="flex gap-2 bg-white/60 backdrop-blur-sm p-1 rounded-xl shadow-sm">
            {difficultyOptions.map(({ id, label, bgColor, selectedBg, textColor }) => (
              <button
                key={id}
                onClick={() => setDifficulty(id as 'easy' | 'medium' | 'hard')}
                className={`
                  flex-1 md:flex-none px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
                  ${difficulty === id ? `${selectedBg} ${textColor} shadow-sm` : `${bgColor} hover:bg-opacity-40`}
                `}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            onClick={resetTest}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-white/90 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors duration-200 shadow-sm"
          >
            <RefreshCcw className="w-4 h-4" />
            Ny Text
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white/90 px-4 py-3 rounded-xl shadow-sm backdrop-blur-sm">
          <p className="text-gray-600 text-sm">Ord per minut</p>
          <p className="text-xl md:text-2xl font-bold text-indigo-600">{wpm}</p>
        </div>
        <div className="bg-white/90 px-4 py-3 rounded-xl shadow-sm backdrop-blur-sm">
          <p className="text-gray-600 text-sm">Rätt</p>
          <p className="text-xl md:text-2xl font-bold text-green-600">{accuracy}%</p>
        </div>
      </div>

      <TextDisplay targetText={targetText} currentText={currentText} />

      <div className="space-y-4">
        <textarea
          value={currentText}
          onChange={handleInput}
          disabled={showAnalysis}
          className="w-full p-4 md:p-6 rounded-2xl border-2 border-gray-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all duration-200 min-h-[120px] text-base md:text-lg disabled:bg-gray-50 shadow-sm"
          placeholder="Börja skriva här..."
        />

        <button
          onClick={handleAnalyze}
          disabled={!isCompleted}
          className={`w-full flex items-center justify-center gap-2 px-4 py-3 md:py-4 rounded-xl transition-all duration-200 ${
            !isCompleted
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
        >
          <CheckCircle className="w-5 h-5" />
          Visa Resultat
        </button>
      </div>

      {showAnalysis && (
        <ErrorSummary errors={errors} accuracy={accuracy} wpm={wpm} />
      )}

      {showAnalysis && <CharacterHeatmap charErrors={charErrors} />}

      {showTips && tips.length > 0 && (
        <PerformanceTips tips={tips} onClose={() => setShowTips(false)} />
      )}
    </div>
  );
}