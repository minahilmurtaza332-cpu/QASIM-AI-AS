/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { JarvisHUD } from './components/JarvisHUD';
import { Message, SystemStats } from './types';
import { musicSynth } from './utils/musicSynth';

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      content: "Good day, Sir. J.A.R.V.I.S. systems are fully online and operating at nominal efficiency. How may I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsVoice, setTtsVoice] = useState<string>('');
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [currentTrack, setCurrentTrack] = useState('cyber_synth');

  const [systemStats, setSystemStats] = useState<SystemStats>({
    cpuLoad: 14,
    memoryUsage: 32,
    neuralCore: 'GEMINI-3.6-FLASH',
    latency: 18,
    securityStatus: 'SECURE'
  });

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    musicSynth.onTrackChange = (trackName, isPlaying) => {
      setCurrentTrack(trackName);
      setIsPlayingMusic(isPlaying);
    };
  }, []);

  // Load voices for speech synthesis
  useEffect(() => {
    const updateVoices = () => {
      try {
        const availableVoices = window.speechSynthesis?.getVoices() || [];
        setVoices(availableVoices);
        if (availableVoices.length > 0 && !ttsVoice) {
          const naturalVoice = availableVoices.find(v => v.name.includes('Natural') || v.name.includes('Google UK English Male') || v.name.includes('Daniel') || v.name.includes('Oliver') || v.lang.includes('en-GB') || v.lang.includes('en-US'));
          if (naturalVoice) {
            setTtsVoice(naturalVoice.name);
          } else {
            const english = availableVoices.find(v => v.lang.startsWith('en'));
            setTtsVoice(english ? english.name : availableVoices[0].name);
          }
        }
      } catch (e) {
        console.warn("Speech synthesis voice load notice:", e);
      }
    };

    updateVoices();
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, [ttsVoice]);

  // Simulate slight fluctuation in system stats
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemStats(prev => ({
        ...prev,
        cpuLoad: Math.floor(12 + Math.random() * 15),
        memoryUsage: Math.floor(30 + Math.random() * 5),
        latency: Math.floor(15 + Math.random() * 8)
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const speakText = (text: string) => {
    try {
      if (!autoSpeak || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();

      // Clean markdown and formatting characters for natural speech
      const cleanText = text
        .replace(/[*#_`\[\]()]/g, '')
        .replace(/J\.A\.R\.V\.I\.S\./g, 'Jarvis')
        .replace(/AI/g, 'A I');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      
      if (voices.length > 0) {
        const selected = voices.find(v => v.name === ttsVoice);
        if (selected) {
          utterance.voice = selected;
          if (selected.lang) {
            utterance.lang = selected.lang;
          }
        }
      }
      utterance.pitch = 0.98; // Natural deep conversational pitch
      utterance.rate = 1.02;  // Natural human cadence
      utterance.volume = 1.0;

      utterance.onerror = (e) => {
        console.warn("Speech synthesis utterance notice:", e);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn("Speech synthesis notice:", err);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const lowerText = text.toLowerCase().trim();

    // Direct music command triggers
    const isSongRequest = lowerText.includes('play song') || 
                          lowerText.includes('play music') || 
                          lowerText.includes('gana') || 
                          lowerText.includes('sing a song') || 
                          lowerText.includes('play track') ||
                          lowerText.includes('music chalao') ||
                          lowerText.includes('gana sunao');

    const isStopMusicRequest = lowerText.includes('stop music') || lowerText.includes('stop song') || lowerText.includes('music band');

    if (isStopMusicRequest) {
      musicSynth.stopTrack();
    } else if (isSongRequest) {
      musicSynth.playTrack('cyber_synth');
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history })
      });

      const data = await res.json();
      let responseText = data.text || "I am at your service, Sir.";

      if (isSongRequest && !responseText.toLowerCase().includes('playing')) {
        responseText = "Right away, Sir. Initiating Mark VII Cyber Synth music playback now. " + responseText;
      } else if (isStopMusicRequest) {
        responseText = "Audio music stream terminated, Sir. " + responseText;
      }

      const modelMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        grounding: data.grounding
      };

      setMessages(prev => [...prev, modelMsg]);
      speakText(responseText);
    } catch (err: any) {
      console.warn("API handling warning:", err);
      const fallbackText = isSongRequest 
        ? "Right away, Sir. Initiating Cyber Synth music playback now." 
        : "I am fully operational, Sir. All systems nominal.";

      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
      speakText(fallbackText);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      alert("Speech Recognition is not supported in this browser. Please use Google Chrome or type your command.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          handleSendMessage(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === 'network') {
          // Fallback message or gentle hint
          console.info("Speech recognition network error in sandbox environment. Please use text input if needed.");
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: '1',
        role: 'model',
        content: "Memory buffer purged, Sir. Ready for new instructions.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <JarvisHUD
      messages={messages}
      onSendMessage={handleSendMessage}
      isLoading={isLoading}
      isListening={isListening}
      onToggleListening={toggleListening}
      autoSpeak={autoSpeak}
      onToggleAutoSpeak={() => setAutoSpeak(!autoSpeak)}
      ttsVoice={ttsVoice}
      onChangeVoice={setTtsVoice}
      voices={voices}
      systemStats={systemStats}
      onClearHistory={handleClearHistory}
    />
  );
}
