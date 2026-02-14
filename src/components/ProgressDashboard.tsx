import React from 'react';
import { TrendingUp, Award, Target, Trash2, ArrowLeft } from 'lucide-react';
import { getResults, getBestWpm, getAverageAccuracy, clearProgress } from '../utils/progressStorage';
import type { JobCategory } from '../App';

const categoryLabels: Record<string, string> = {
  cleaning: 'Lokalvård',
  gardening: 'Park/trädgård',
  childcare: 'Barnomsorg',
  healthcare: 'Vård och omsorg',
  retail: 'Butik och service',
};

interface ProgressDashboardProps {
  onBack: () => void;
}

export default function ProgressDashboard({ onBack }: ProgressDashboardProps) {
  const results = getResults();
  const [, forceUpdate] = React.useState(0);

  const bestWpm = getBestWpm();
  const avgAccuracy = getAverageAccuracy();
  const totalTests = results.length;

  // Group results by category
  const categories = ['cleaning', 'gardening', 'childcare', 'healthcare', 'retail'] as const;
  const categoryStats = categories.map(cat => {
    const catResults = results.filter(r => r.category === cat);
    return {
      category: cat,
      label: categoryLabels[cat],
      tests: catResults.length,
      bestWpm: getBestWpm(cat),
      avgAccuracy: getAverageAccuracy(cat),
    };
  }).filter(s => s.tests > 0);

  // Last 10 results for the trend
  const recentResults = results.slice(-10);

  const handleClear = () => {
    clearProgress();
    forceUpdate(n => n + 1);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-indigo-600" />
        <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          Din Framsteg
        </h1>
      </div>

      {totalTests === 0 ? (
        <div className="bg-white p-8 rounded-2xl shadow-sm text-center">
          <p className="text-gray-500 text-lg">Inga resultat ännu. Gör ett skrivtest för att se din framsteg!</p>
        </div>
      ) : (
        <>
          {/* Overview cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/90 px-4 py-3 rounded-xl shadow-sm backdrop-blur-sm text-center">
              <Award className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
              <p className="text-gray-600 text-xs md:text-sm">Bästa WPM</p>
              <p className="text-xl md:text-2xl font-bold text-indigo-600">{bestWpm}</p>
            </div>
            <div className="bg-white/90 px-4 py-3 rounded-xl shadow-sm backdrop-blur-sm text-center">
              <Target className="w-5 h-5 text-green-500 mx-auto mb-1" />
              <p className="text-gray-600 text-xs md:text-sm">Snitt Rätt</p>
              <p className="text-xl md:text-2xl font-bold text-green-600">{avgAccuracy}%</p>
            </div>
            <div className="bg-white/90 px-4 py-3 rounded-xl shadow-sm backdrop-blur-sm text-center">
              <TrendingUp className="w-5 h-5 text-purple-500 mx-auto mb-1" />
              <p className="text-gray-600 text-xs md:text-sm">Totalt</p>
              <p className="text-xl md:text-2xl font-bold text-purple-600">{totalTests}</p>
            </div>
          </div>

          {/* Recent trend as a simple bar chart */}
          {recentResults.length > 1 && (
            <div className="bg-white p-6 rounded-2xl shadow-sm">
              <h3 className="font-semibold text-gray-800 mb-4">Senaste resultat (WPM)</h3>
              <div className="flex items-end gap-2 h-32">
                {recentResults.map((r, i) => {
                  const maxWpm = Math.max(...recentResults.map(x => x.wpm), 1);
                  const height = Math.max((r.wpm / maxWpm) * 100, 4);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <span className="text-xs text-gray-500">{r.wpm}</span>
                      <div
                        className="w-full bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t-md transition-all"
                        style={{ height: `${height}%` }}
                        title={`${r.wpm} WPM, ${r.accuracy}% rätt`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Per-category stats */}
          <div className="bg-white p-6 rounded-2xl shadow-sm">
            <h3 className="font-semibold text-gray-800 mb-4">Per kategori</h3>
            <div className="space-y-3">
              {categoryStats.map(stat => (
                <div key={stat.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="font-medium text-gray-700">{stat.label}</span>
                  <div className="flex gap-4 text-sm">
                    <span className="text-indigo-600 font-medium">{stat.bestWpm} WPM</span>
                    <span className="text-green-600 font-medium">{stat.avgAccuracy}%</span>
                    <span className="text-gray-400">{stat.tests} test</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Clear button */}
          <div className="text-center">
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Rensa all historik
            </button>
          </div>
        </>
      )}
    </div>
  );
}
