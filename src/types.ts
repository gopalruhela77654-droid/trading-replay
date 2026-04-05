export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface ReplayState {
  isPlaying: boolean;
  playbackSpeed: number;
  currentIndex: number;
  totalCandles: number;
}
