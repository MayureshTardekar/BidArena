import { useEffect, useState, useRef, useCallback } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  expired: boolean;
}

interface UseAuctionTimerOptions {
  onExpire?: () => void;
  onFinalMinute?: () => void;
  enableSound?: boolean;
}

// Audio context and beep generator
let audioContext: AudioContext | null = null;

function playAlertSound(frequency: number = 880, duration: number = 0.15) {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn('Could not play alert sound:', error);
  }
}

function playUrgentAlert() {
  // Play two quick beeps
  playAlertSound(880, 0.1);
  setTimeout(() => playAlertSound(1100, 0.15), 150);
}

export function useAuctionTimer(
  endTime: string | Date,
  options: UseAuctionTimerOptions = {}
) {
  const { onExpire, onFinalMinute, enableSound = true } = options;
  
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(endTime));
  const [isInFinalMinute, setIsInFinalMinute] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  
  const finalMinuteTriggeredRef = useRef(false);
  const lastSoundSecondRef = useRef<number | null>(null);

  function calculateTimeLeft(end: string | Date): TimeLeft {
    const endDate = typeof end === 'string' ? new Date(end) : end;
    const difference = endDate.getTime() - Date.now();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, expired: true };
    }

    const totalSeconds = Math.floor(difference / 1000);
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((difference % (1000 * 60)) / 1000),
      totalSeconds,
      expired: false,
    };
  }

  const toggleAlerts = useCallback(() => {
    setAlertsEnabled(prev => !prev);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft(endTime);
      setTimeLeft(newTimeLeft);

      // Check for final minute
      if (newTimeLeft.totalSeconds <= 60 && newTimeLeft.totalSeconds > 0) {
        setIsInFinalMinute(true);
        
        // Trigger final minute callback once
        if (!finalMinuteTriggeredRef.current) {
          finalMinuteTriggeredRef.current = true;
          onFinalMinute?.();
        }
        
        // Play sound every 10 seconds in final minute, then every second in last 10
        if (enableSound && alertsEnabled) {
          const seconds = newTimeLeft.totalSeconds;
          
          if (seconds <= 10) {
            // Last 10 seconds - beep every second
            if (lastSoundSecondRef.current !== seconds) {
              lastSoundSecondRef.current = seconds;
              playUrgentAlert();
            }
          } else if (seconds % 10 === 0) {
            // Every 10 seconds
            if (lastSoundSecondRef.current !== seconds) {
              lastSoundSecondRef.current = seconds;
              playAlertSound(660, 0.2);
            }
          }
        }
      } else {
        setIsInFinalMinute(false);
      }

      // Check for expiration
      if (newTimeLeft.expired) {
        onExpire?.();
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [endTime, onExpire, onFinalMinute, enableSound, alertsEnabled]);

  // Reset final minute trigger when endTime changes
  useEffect(() => {
    finalMinuteTriggeredRef.current = false;
    lastSoundSecondRef.current = null;
  }, [endTime]);

  return {
    ...timeLeft,
    isInFinalMinute,
    alertsEnabled,
    toggleAlerts,
  };
}
