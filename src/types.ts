export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  grounding?: Array<{ web?: { uri: string; title: string } }>;
}

export interface SystemStats {
  cpuLoad: number;
  memoryUsage: number;
  neuralCore: string;
  latency: number;
  securityStatus: string;
}
