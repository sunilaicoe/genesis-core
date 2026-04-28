'use client';

import React, { useEffect, useState } from 'react';
import { VoicePoweredOrb } from './VoicePoweredOrb';

type ActivityState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

interface AIActivityVisualizerProps {
  status: string | undefined;
}

const getStatusState = (status: string | undefined): ActivityState => {
  if (!status || status === 'off') return 'idle';
  const lowerStatus = status.toLowerCase();

  if (lowerStatus.includes('listen') || lowerStatus === 'connected') return 'listening';
  if (lowerStatus.includes('think') || lowerStatus.includes('processing')) return 'thinking';
  if (lowerStatus.includes('speak') || lowerStatus.includes('responding')) return 'speaking';
  if (lowerStatus.includes('error') || lowerStatus.includes('failed')) return 'error';

  return 'idle';
};

const getStatusText = (state: ActivityState, status: string | undefined): string => {
  switch (state) {
    case 'idle': return status === 'off' ? 'Ready to start' : 'Connected';
    case 'listening': return 'Listening to you...';
    case 'thinking': return 'Processing...';
    case 'speaking': return 'Genesis is speaking...';
    case 'error': return 'Connection issue';
    default: return status || 'Ready';
  }
};

const AIActivityVisualizer: React.FC<AIActivityVisualizerProps> = ({ status }) => {
  const [state, setState] = useState<ActivityState>('idle');
  const [prevStatus, setPrevStatus] = useState<string | undefined>();

  useEffect(() => {
    if (status !== prevStatus) {
      setState(getStatusState(status));
      setPrevStatus(status);
    }
  }, [status, prevStatus]);

  const statusText = getStatusText(state, status);

  const getOrbProps = (s: ActivityState) => {
    switch (s) {
      case 'idle':
        return { 
          hue: 200, 
          enableVoiceControl: false, 
          maxHoverIntensity: 0.2,
          maxRotationSpeed: 0.5,
          animationMode: 'gentle' as const
        };
      case 'listening':
        return { 
          hue: 0, // Red for Genesis Accent
          enableVoiceControl: true, 
          voiceSensitivity: 2.0,
          maxHoverIntensity: 1.0,
          maxRotationSpeed: 1.5,
          animationMode: 'reactive' as const
        };
      case 'thinking':
        return { 
          hue: 210, // Blue for Genesis Primary
          enableVoiceControl: false,
          maxHoverIntensity: 0.5,
          maxRotationSpeed: 3.0,
          animationMode: 'gentle' as const
        };
      case 'speaking':
        return { 
          hue: 270, // Purple
          enableVoiceControl: false,
          maxHoverIntensity: 1.5,
          maxRotationSpeed: 2.5,
          animationMode: 'active' as const
        };
      case 'error':
        return { 
          hue: 0, 
          enableVoiceControl: false,
          maxHoverIntensity: 0,
          maxRotationSpeed: 0,
          animationMode: 'gentle' as const
        };
      default:
        return { hue: 200, enableVoiceControl: false, animationMode: 'gentle' as const };
    }
  };

  const orbProps = getOrbProps(state);

  return (
    <div className="flex flex-col items-center justify-center py-8 w-full">
      {/* Orb Container */}
      <div className="relative w-96 h-96 mb-6">
        <VoicePoweredOrb {...orbProps} className="w-full h-full" />
      </div>

      {/* Status Text */}
      <p className={`text-sm font-medium transition-colors duration-300 ${
        state === 'idle' ? 'text-genesis-muted' : 'text-genesis-primary'
      }`}>
        {statusText}
      </p>

      {/* Additional Context for Each State */}
      {state === 'idle' && status === 'off' && (
        <p className="mt-2 text-xs text-genesis-muted text-center max-w-xs">
          Click &quot;Start Call&quot; to begin your product discovery session
        </p>
      )}
      {state === 'listening' && (
        <p className="mt-2 text-xs text-genesis-accent text-center max-w-xs animate-pulse">
          Speak clearly, Genesis is capturing your input
        </p>
      )}
      {state === 'thinking' && (
        <p className="mt-2 text-xs text-genesis-primary text-center max-w-xs">
          Analyzing your request and formulating response
        </p>
      )}
    </div>
  );
};

export default AIActivityVisualizer;
