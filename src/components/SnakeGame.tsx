import { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const MIN_SPEED = 60;

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 }
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const directionRef = useRef(direction);
  const lastProcessedDirectionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setFood(generateFood(INITIAL_SNAKE));
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) return;

      if (e.key === ' ') {
        setIsPaused(p => !p);
        return;
      }

      const currentDir = lastProcessedDirectionRef.current;
      let newDir = { ...directionRef.current };

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y === 0) newDir = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y === 0) newDir = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x === 0) newDir = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x === 0) newDir = { x: 1, y: 0 };
          break;
      }
      directionRef.current = newDir;
      setDirection(newDir);
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        lastProcessedDirectionRef.current = directionRef.current;

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          handleGameOver();
          return prevSnake;
        }

        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          handleGameOver();
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const speed = Math.max(MIN_SPEED, INITIAL_SPEED - score * 0.5);
    const gameLoopId = setInterval(moveSnake, speed);

    return () => clearInterval(gameLoopId);
  }, [food, score, gameOver, isPaused, generateFood]);

  const handleGameOver = () => {
    setGameOver(true);
    setHighScore(prev => Math.max(prev, score));
  };

  return (
    <>
      <main className="bg-[#000] flex flex-col items-center justify-center relative md:row-start-2 md:col-start-2 overflow-hidden order-1 md:order-none py-10 md:py-0 min-h-[480px]">
        <div 
          className="w-[320px] h-[320px] md:w-[480px] md:h-[480px] border-[4px] border-surface grid relative shadow-[0_0_30px_rgba(0,0,0,0.5)] z-10"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
            const x = index % GRID_SIZE;
            const y = Math.floor(index / GRID_SIZE);

            const isHead = snake[0].x === x && snake[0].y === y;
            const isBody = snake.some((segment, i) => i !== 0 && segment.x === x && segment.y === y);
            const isFood = food.x === x && food.y === y;

            if (!isHead && !isBody && !isFood) return null;

            return (
              <div
                key={index}
                style={{ gridColumn: x + 1, gridRow: y + 1 }}
                className={
                  isFood 
                    ? 'bg-neon-pink shadow-[0_0_12px_var(--color-neon-pink)] rounded-full scale-[0.8]' 
                    : 'bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)] rounded-[2px]' 
                }
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <div className="flex flex-col items-center">
                <h2 className="text-[28px] md:text-[36px] font-mono font-bold text-neon-pink drop-shadow-[0_0_10px_var(--color-neon-pink)] mb-[16px]">SYSTEM FAILURE</h2>
                <div className="text-[#888] font-mono text-[14px] mb-[24px]">SCORE: {score.toString().padStart(6, '0')}</div>
                <button
                  onClick={resetGame}
                  className="px-[24px] py-[8px] border-[2px] border-neon-cyan text-neon-cyan font-bold font-mono tracking-[2px] cursor-pointer hover:bg-neon-cyan hover:text-black transition-colors"
                >
                  REBOOT
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <h2 className="text-[28px] md:text-[36px] font-mono font-bold text-white tracking-[4px] mb-[8px] animate-pulse">PAUSED</h2>
                <div className="text-[#666] font-mono text-[12px] tracking-[2px]">PRESS SPACE TO RESUME</div>
              </div>
            )}
          </div>
        )}
      </main>

      <aside className="bg-surface p-[20px] md:row-start-2 md:col-start-3 flex flex-col order-3 md:order-none">
        <div className="mb-[30px]">
          <div className="text-[10px] uppercase text-[#666] tracking-[2px] mb-[8px]">Score</div>
          <div className="text-[36px] font-mono font-bold text-neon-green">
            {score.toString().padStart(6, '0')}
          </div>
        </div>
        <div className="mb-[30px]">
          <div className="text-[10px] uppercase text-[#666] tracking-[2px] mb-[8px]">Multiplier</div>
          <div className="text-[36px] font-mono font-bold text-neon-pink">
            x{(1 + (score / 100)).toFixed(1)}
          </div>
        </div>
        <div className="mb-[30px]">
          <div className="text-[10px] uppercase text-[#666] tracking-[2px] mb-[8px]">High Score</div>
          <div className="text-[18px] font-mono font-bold text-[#888]">
            {highScore.toString().padStart(6, '0')}
          </div>
        </div>
        
        <div className="md:mt-auto text-[10px] font-mono text-[#666]">
          <div className="mb-[8px] uppercase text-[#444] tracking-[1px]">Controls</div>
          <div className="grid grid-cols-[30px_1fr] gap-[8px] mb-[4px]">
            <span className="text-white">WASD</span>
            <span>STEER</span>
          </div>
          <div className="grid grid-cols-[30px_1fr] gap-[8px]">
            <span className="text-white">SPC</span>
            <span>PAUSE</span>
          </div>
        </div>
      </aside>
    </>
  );
}
