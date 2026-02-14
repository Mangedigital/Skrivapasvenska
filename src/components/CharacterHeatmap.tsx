import React from 'react';

interface CharacterHeatmapProps {
  charErrors: Record<string, number>;
}

// Swedish QWERTY keyboard layout rows
const keyboardRows = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'å'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

function getHeatColor(count: number, max: number): string {
  if (count === 0 || max === 0) return 'bg-gray-100 text-gray-400';
  const ratio = count / max;
  if (ratio > 0.6) return 'bg-red-400 text-white';
  if (ratio > 0.3) return 'bg-orange-300 text-orange-900';
  if (ratio > 0.1) return 'bg-yellow-200 text-yellow-800';
  return 'bg-yellow-100 text-yellow-700';
}

export default function CharacterHeatmap({ charErrors }: CharacterHeatmapProps) {
  const maxErrors = Math.max(...Object.values(charErrors), 0);
  const totalErrors = Object.values(charErrors).reduce((sum, c) => sum + c, 0);

  if (totalErrors === 0) return null;

  // Top 5 most-missed characters
  const topMissed = Object.entries(charErrors)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm space-y-5">
      <h3 className="font-semibold text-gray-800">Tangentbords-heatmap</h3>
      <p className="text-sm text-gray-500">
        Röda tangenter visar bokstäver du oftast skriver fel. Öva extra på dessa!
      </p>

      {/* Keyboard visualization */}
      <div className="flex flex-col items-center gap-1.5">
        {keyboardRows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1.5" style={{ paddingLeft: rowIndex === 1 ? '12px' : rowIndex === 2 ? '30px' : '0' }}>
            {row.map(key => {
              const count = charErrors[key] || charErrors[key.toUpperCase()] || 0;
              const color = getHeatColor(count, maxErrors);
              return (
                <div
                  key={key}
                  className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-md text-sm md:text-base font-mono font-medium transition-colors ${color}`}
                  title={count > 0 ? `${key}: ${count} fel` : key}
                >
                  {key}
                </div>
              );
            })}
          </div>
        ))}
        {/* Space bar */}
        <div className={`w-48 h-8 md:h-10 flex items-center justify-center rounded-md text-xs font-mono ${getHeatColor(charErrors[' '] || 0, maxErrors)}`}>
          mellanslag
        </div>
      </div>

      {/* Top missed characters */}
      {topMissed.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-2">Mest felmissade tecken</h4>
          <div className="flex gap-3">
            {topMissed.map(([char, count]) => (
              <div key={char} className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 rounded-lg">
                <span className="font-mono font-bold text-red-600">{char === ' ' ? '␣' : char}</span>
                <span className="text-xs text-red-400">{count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
