'use client';

import { useState } from 'react';
import { SAMPLE_OUTPUT_JSON, SAMPLE_CONVERSATION } from '@/lib/constants';
import InputScreen from '@/components/InputScreen';
import OutputScreen from '@/components/OutputScreen';

export default function Home() {
  const [screen, setScreen] = useState('input');
  const [analysisData, setAnalysisData] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (inputTranscript, isLiveMode) => {
    setError(null);
    setIsLoading(true);
    setTranscript(inputTranscript);

    try {
      if (!isLiveMode) {
        // Verified mode — simulate a brief loading delay then use sample output
        await new Promise(resolve => setTimeout(resolve, 800));
        setAnalysisData(SAMPLE_OUTPUT_JSON);
        setScreen('output');
      } else {
        // Live API mode
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: inputTranscript }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Analysis failed');
        }
        setAnalysisData(json.data);
        setScreen('output');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setScreen('input');
    setAnalysisData(null);
    setError(null);
  };

  return (
    <main>
      {screen === 'input' && (
        <>
          <InputScreen onSubmit={handleSubmit} isLoading={isLoading} />
          {error && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-lg bg-red-950/80 border border-red-700/50 text-sm text-red-300 shadow-2xl animate-fade-in-up max-w-lg text-center z-50">
              ❌ {error}
            </div>
          )}
        </>
      )}
      {screen === 'output' && analysisData && (
        <OutputScreen
          analysisData={analysisData}
          transcript={transcript}
          onBack={handleBack}
        />
      )}
    </main>
  );
}
