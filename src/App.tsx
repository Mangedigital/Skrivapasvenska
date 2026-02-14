import React, { useState } from 'react';
import { Keyboard } from 'lucide-react';
import CategorySelection from './components/CategorySelection';
import TypingTest from './components/TypingTest';
import ProgressDashboard from './components/ProgressDashboard';
import CustomTextInput from './components/CustomTextInput';

export type JobCategory = 'cleaning' | 'gardening' | 'childcare' | 'healthcare' | 'retail' | null;

type View = 'home' | 'test' | 'progress' | 'custom';

function App() {
  const [selectedCategory, setSelectedCategory] = useState<JobCategory>(null);
  const [view, setView] = useState<View>('home');

  const handleSelectCategory = (category: JobCategory) => {
    setSelectedCategory(category);
    setView('test');
  };

  const handleBackToHome = () => {
    setSelectedCategory(null);
    setView('home');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2 md:py-3 flex items-center justify-between">
          <button
            onClick={handleBackToHome}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <Keyboard className="w-5 h-5 md:w-6 md:h-6 text-indigo-600" />
            <span className="font-semibold text-gray-800 text-sm md:text-base">Svensk Skrivträning</span>
          </button>
          {view === 'home' && (
            <div className="flex gap-2">
              <button
                onClick={() => setView('progress')}
                className="px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                Framsteg
              </button>
              <button
                onClick={() => setView('custom')}
                className="px-3 py-1.5 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                Egen text
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="container mx-auto py-4 md:py-8 px-4">
        {view === 'test' && selectedCategory ? (
          <TypingTest category={selectedCategory} onBack={handleBackToHome} />
        ) : view === 'progress' ? (
          <ProgressDashboard onBack={handleBackToHome} />
        ) : view === 'custom' ? (
          <CustomTextInput onBack={handleBackToHome} />
        ) : (
          <CategorySelection onSelect={handleSelectCategory} />
        )}
      </main>

      <footer className="mt-8 md:mt-12 py-4 md:py-6 text-center text-gray-600 text-xs md:text-sm">
        <p>Öva din skrivhastighet på svenska</p>
      </footer>
    </div>
  );
}

export default App;
