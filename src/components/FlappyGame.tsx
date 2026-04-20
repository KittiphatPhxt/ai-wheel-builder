import { useEffect, useRef, useState } from 'react';

interface FlappyGameProps {
  lang: 'th' | 'en';
}

/**
 * Simple Flappy Bird style game
 */
export const FlappyGame = ({ lang }: FlappyGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const CANVAS_WIDTH = 280;
    const CANVAS_HEIGHT = 280;
    const BIRD_SIZE = 12;
    const PIPE_WIDTH = 50;
    const PIPE_GAP = 60;
    const PIPE_SPEED = 2;
    const GRAVITY = 0.25;
    const JUMP_STRENGTH = -6;

    let bird = { x: CANVAS_WIDTH / 4, y: CANVAS_HEIGHT / 2, vy: 0 };
    let pipes: Array<{ x: number; top: number; bottom: number }> = [];
    let frameCount = 0;
    let currentScore = 0;
    let isGameOver = false;

    const createPipe = () => {
      const topPipeHeight = Math.random() * (CANVAS_HEIGHT - PIPE_GAP - 40) + 20;
      pipes.push({
        x: CANVAS_WIDTH,
        top: topPipeHeight,
        bottom: topPipeHeight + PIPE_GAP,
      });
    };

    const jump = () => {
      if (!isGameOver && gameStarted) {
        bird.vy = JUMP_STRENGTH;
      }
    };

    const update = () => {
      if (isGameOver) return;

      // Apply gravity
      bird.vy += GRAVITY;
      bird.y += bird.vy;

      // Remove off-screen pipes and check scoring
      pipes = pipes.filter(p => {
        if (p.x + PIPE_WIDTH < bird.x && !p.scored) {
          currentScore++;
          setScore(currentScore);
        }
        return p.x + PIPE_WIDTH > 0;
      });

      // Add new pipes
      if (frameCount % 90 === 0) {
        createPipe();
      }

      // Move pipes
      pipes.forEach(p => {
        p.x -= PIPE_SPEED;
      });

      // Check collisions
      if (bird.y - BIRD_SIZE / 2 < 0 || bird.y + BIRD_SIZE / 2 > CANVAS_HEIGHT) {
        isGameOver = true;
        setGameOver(true);
        return;
      }

      pipes.forEach(p => {
        if (
          bird.x + BIRD_SIZE / 2 > p.x &&
          bird.x - BIRD_SIZE / 2 < p.x + PIPE_WIDTH &&
          (bird.y - BIRD_SIZE / 2 < p.top || bird.y + BIRD_SIZE / 2 > p.bottom)
        ) {
          isGameOver = true;
          setGameOver(true);
        }
      });

      frameCount++;
    };

    const draw = () => {
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw grid
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= CANVAS_WIDTH; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, CANVAS_HEIGHT);
        ctx.stroke();
      }

      // Draw bird
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, BIRD_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw pipes
      ctx.fillStyle = '#10b981';
      pipes.forEach(p => {
        ctx.fillRect(p.x, 0, PIPE_WIDTH, p.top);
        ctx.fillRect(p.x, p.bottom, PIPE_WIDTH, CANVAS_HEIGHT - p.bottom);
      });

      // Draw score
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(String(currentScore), CANVAS_WIDTH - 30, 25);
    };

    const gameLoop = () => {
      update();
      draw();
      requestAnimationFrame(gameLoop);
    };

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!gameStarted) {
          setGameStarted(true);
        }
        jump();
      }
    };

    canvas.addEventListener('click', jump);
    canvas.addEventListener('click', () => {
      if (!gameStarted) setGameStarted(true);
    });
    window.addEventListener('keydown', handleKeyPress);
    gameLoop();

    return () => {
      canvas.removeEventListener('click', jump);
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [gameStarted]);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <div className="text-4xl font-bold text-gradient mb-2">{score}</div>
        <div className="text-sm text-muted-foreground">
          {lang === 'th' ? 'คะแนน' : 'Score'}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={280}
        height={280}
        className="mx-auto border-2 border-primary/50 rounded-xl cursor-pointer hover:border-primary transition-all"
      />

      <div className="text-center text-xs text-muted-foreground space-y-1">
        {!gameStarted && !gameOver && (
          <>
            <p className="text-sm font-semibold text-primary">{lang === 'th' ? 'กดเพื่อเริ่ม' : 'Click to start'}</p>
            <p>{lang === 'th' ? 'หลีกเลี่ยงท่อเขียว' : 'Avoid the pipes'}</p>
          </>
        )}
        {gameOver && (
          <p className="text-warning font-semibold">{lang === 'th' ? 'เกมจบแล้ว' : 'Game Over'}!</p>
        )}
      </div>
    </div>
  );
};
