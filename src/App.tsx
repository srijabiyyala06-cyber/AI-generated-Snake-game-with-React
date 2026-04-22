import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="w-[1024px] max-w-full h-[768px] max-h-full flex flex-col md:grid md:grid-cols-[240px_1fr_240px] md:grid-rows-[auto_1fr_100px] gap-[1px] bg-white/10 shrink-0 md:rounded overflow-hidden">
      <header className="col-span-full px-5 md:px-[40px] py-[20px] bg-surface flex justify-between items-center border-b-[2px] border-neon-cyan">
        <div className="text-[20px] md:text-[28px] font-black uppercase tracking-[4px] text-neon-cyan drop-shadow-[0_0_10px_var(--color-neon-cyan)]">
          NEON-SNAKE.WAV
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[10px] md:text-[12px] text-neon-pink">SYSTEM STATUS: OPTIMIZED</span>
        </div>
      </header>

      <MusicPlayer />
      <SnakeGame />
    </div>
  );
}
