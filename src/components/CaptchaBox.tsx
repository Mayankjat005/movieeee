
import React, { useState, useEffect } from 'react';
import { RefreshCw, Info, Headphones, Loader2 } from 'lucide-react';
import { RecursiveGrid } from './RecursiveGrid';
import { ERROR_MESSAGES } from './constants';
import { apiPost, apiGet } from '../api/client';

interface CaptchaBoxProps {
  onVerified?: (token: string) => void;
}

interface CaptchaChallenge {
  sessionId: string;
  imageFile: string;
  gridSize: number;
  prompt: string;
  expiresIn: number;
}

export const CaptchaBox: React.FC<CaptchaBoxProps> = ({ onVerified }) => {
  const [error, setError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [selections, setSelections] = useState<Record<string, boolean>>({});
  const [success, setSuccess] = useState(false);
  const [challenge, setChallenge] = useState<CaptchaChallenge | null>(null);

  // Load captcha challenge on mount
  useEffect(() => {
    loadChallenge();
  }, [resetKey]);

  const loadChallenge = async () => {
    try {
      const data = await apiGet('/captcha/challenge');
      setChallenge(data);
    } catch (err) {
      console.error('Failed to load captcha challenge:', err);
      setError('Failed to load captcha. Please refresh.');
    }
  };

  const handleSelectionChange = (selected: boolean, tileId: string) => {
    setSelections(prev => {
      const newSelections = { ...prev };
      if (selected) {
        newSelections[tileId] = true;
      } else {
        delete newSelections[tileId];
      }
      return newSelections;
    });
  };

  const handleVerify = async () => {
    if (!challenge) {
      setError('No captcha challenge loaded');
      return;
    }

    setIsLoading(true);
    setError(null);

    const selectedCount = Object.keys(selections).length;

    // Check if at least one tile is selected
    if (selectedCount === 0) {
      const randomMsg = ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
      setError(randomMsg);
      setIsShaking(true);
      setIsLoading(false);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    try {
      // Send verification request to server
      const selectedTiles = Object.keys(selections);
      const response = await apiPost('/captcha/verify', {
        sessionId: challenge.sessionId,
        selectedTiles
      });

      if (response.success && response.verificationToken) {
        setSuccess(true);
        setError(null);
        
        // Call onVerified with the server-generated token
        if (onVerified) {
          setTimeout(() => {
            onVerified(response.verificationToken);
          }, 1000);
        }
      } else {
        const randomMsg = ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
        setError(randomMsg);
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
      }
    } catch (err: any) {
      console.error('Captcha verification failed:', err);
      const errorMsg = err?.response?.data?.error || err?.message || 'Verification failed';
      setError(errorMsg);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setResetKey(prev => prev + 1);
    setError(null);
    setSelections({});
    setSuccess(false);
  };

  return (
    <div className={`bg-white shadow-2xl border border-gray-300 w-[400px] mx-auto overflow-hidden transition-all duration-300 ${isShaking ? 'shake' : ''}`}>
      {success && (
        <div className="bg-green-500 text-white text-center py-3 font-bold animate-pulse">
          ✓ Verification Successful!
        </div>
      )}
      {/* Header */}
      <div className="bg-[#4a90e2] p-6 text-white select-none">
        <p className="text-sm font-light opacity-90 leading-tight">Select all squares with a</p>
        <h2 className="text-3xl font-bold leading-tight">Stop Sign</h2>
        <p className="text-sm font-light opacity-90 leading-tight mt-1">If there are none, click skip.</p>
      </div>

      {/* Grid Area */}
      <div className="p-2 bg-[#f9f9f9]">
        <div className="bg-white border border-gray-200">
          <div className="relative aspect-square w-full">
            <RecursiveGrid key={resetKey} depth={0} globalX={0} globalY={0} size={1} onSelectionChange={handleSelectionChange} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 flex items-center justify-between">
        <div className="flex gap-4 text-gray-500">
          <button onClick={handleRefresh} className="hover:text-gray-800 transition-colors" title="Refresh">
            <RefreshCw size={24} />
          </button>
          <button className="hover:text-gray-800 transition-colors" title="Audio Challenge">
            <Headphones size={24} />
          </button>
          <button className="hover:text-gray-800 transition-colors" title="Help">
            <Info size={24} />
          </button>
        </div>

        <div className="flex flex-col items-end min-w-[140px]">
          {error && (
            <span className="text-red-500 text-[10px] font-medium mb-1 animate-pulse text-right">
              {error}
            </span>
          )}
          <button
            onClick={handleVerify}
            disabled={isLoading}
            className="bg-[#4a90e2] hover:bg-[#357abd] disabled:bg-[#a0c4ed] text-white font-bold py-3 px-8 rounded shadow transition-all active:scale-95 uppercase text-sm tracking-wider flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Wait...
              </>
            ) : (
              'Verify'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
