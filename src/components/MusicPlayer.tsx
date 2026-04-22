import { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { id: 1, title: 'CYBERNETIC PULSE', artist: 'AI GENERATIVE // CORE', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'SYNTHETIC DREAMS', artist: 'AI GENERATIVE // AMBIENT', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'BIT-SHIFT REVENGE', artist: 'AI GENERATIVE // HARDCORE', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

const formatTime = (time: number | undefined) => {
  if (time === undefined || isNaN(time)) return '00:00';
  const mins = Math.floor(time / 60);
  const secs = Math.floor(time % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play blocked", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handlePlayPause = () => setIsPlaying(!isPlaying);

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleEnded = () => handleNext();

  return (
    <>
      <aside className="bg-surface p-[20px] flex flex-col gap-[20px] md:row-start-2 md:col-start-1 order-2 md:order-none">
        <div className="text-[10px] uppercase text-[#666] tracking-[2px]">Soundtrack</div>
        {TRACKS.map((t, idx) => (
          <div 
            key={t.id} 
            onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
            className={`p-[12px] border rounded-[4px] cursor-pointer transition-all ${
              currentTrackIndex === idx 
                ? 'border-neon-pink bg-[rgba(255,0,255,0.05)]' 
                : 'border-white/10 hover:border-white/30'
            }`}
          >
            <div className="font-bold text-[14px] mb-[4px]">{t.title}</div>
            <div className="text-[11px] text-[#888] font-mono">{t.artist}</div>
          </div>
        ))}
      </aside>

      <footer className="md:col-span-full md:row-start-3 bg-surface border-t border-white/10 flex flex-col md:flex-row items-center md:px-[40px] px-[20px] py-[20px] md:py-0 gap-[20px] md:gap-[40px] order-4 md:order-none min-h-[100px]">
        <audio ref={audioRef} src={track.url} onTimeUpdate={handleTimeUpdate} onEnded={handleEnded} muted={isMuted} />
        
        <div className="flex items-center gap-[15px]">
          <button onClick={handlePrev} className="w-[40px] h-[40px] rounded-full border border-white/30 flex items-center justify-center cursor-pointer text-white hover:bg-white/10 text-[12px] pb-0.5">
            ◀◀
          </button>
          <button onClick={handlePlayPause} className="w-[50px] h-[50px] bg-neon-cyan text-black border-none rounded-full flex items-center justify-center cursor-pointer hover:bg-white transition-colors font-bold text-[14px]">
            {isPlaying ? '||' : '▶'}
          </button>
          <button onClick={handleNext} className="w-[40px] h-[40px] rounded-full border border-white/30 flex items-center justify-center cursor-pointer text-white hover:bg-white/10 text-[12px] pb-0.5">
            ▶▶
          </button>
        </div>

        <div className="flex flex-col grow gap-[8px] w-full md:w-auto">
          <div className="flex justify-between text-[10px] font-mono">
            <span>{track.title}</span>
            <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
          </div>
          <div className="h-[4px] bg-[#333] relative rounded-[2px] cursor-pointer" onClick={(e) => {
            if (audioRef.current) {
              const rect = e.currentTarget.getBoundingClientRect();
              const pos = (e.clientX - rect.left) / rect.width;
              audioRef.current.currentTime = pos * audioRef.current.duration;
            }
          }}>
            <div className="absolute left-0 top-0 h-full bg-neon-cyan shadow-[0_0_10px_var(--color-neon-cyan)] transition-all" style={{ width: `${progress || 0}%` }} />
          </div>
        </div>

        <div className="w-[100px] items-center gap-[10px] hidden md:flex">
          <span className="text-[12px] cursor-pointer hover:text-neon-cyan font-mono" onClick={() => setIsMuted(!isMuted)}>
             {isMuted ? 'MUT' : 'VOL'}
          </span>
          <div className="grow h-[4px] bg-[#333] relative rounded-[2px]">
            <div className="absolute left-0 top-0 h-full bg-white transition-all" style={{ width: isMuted ? '0%' : '80%' }} />
          </div>
        </div>
      </footer>
    </>
  );
}
