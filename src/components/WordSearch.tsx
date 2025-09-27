import React, { useState, useEffect, useRef } from 'react';
import useClickSound from '../hooks/useClickSound';
import '../styles.css';

type Cell = { row: number; col: number };
type Direction = 'horizontal' | 'vertical' | 'diagonal';

const allWords = [
'SENTIENT','OPEN', 'GLOBAL', 'FUTURE', 'UTILITY', 'MISSION',
'GRID', 'AGENTS', 'MODELS', 'SEARCH', 'COMPUTE',
'ROMA', 'DOBBY', 'LIBRARY', 'TOOLS', 'SOURCE',
'NETWORK', 'WORKFLOW', 'COMPOSE', 'TOKEN', 'STAKING',
'REWARD', 'PAYMENT', 'REVENUE', 'EMISSION', 'VOTING',
'SHARING', 'REPS', 'YIELD', 'BUILDER', 'PARTNER',
'CURATOR', 'SUPPORT', 'MESSARI', 'NAPKIN', 'KAITO',
'CALDO', 'EXA', 'RESEARCH', 'HUMANITY'
];

const generateWordGrid = (size: number, count: number) => {
  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const directions: Direction[] = ['horizontal', 'vertical', 'diagonal'];
  const usedWords: string[] = [];

  const placeWord = (word: string): boolean => {
    for (let attempt = 0; attempt < 100; attempt++) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      let row = Math.floor(Math.random() * size);
      let col = Math.floor(Math.random() * size);
      let dRow = 0, dCol = 0;

      if (dir === 'horizontal') dCol = 1;
      if (dir === 'vertical') dRow = 1;
      if (dir === 'diagonal') dRow = dCol = 1;

      const fits = [...word].every((_, i) => {
        const r = row + i * dRow, c = col + i * dCol;
        return r < size && c < size && (!grid[r][c] || grid[r][c] === word[i]);
      });

      if (fits) {
        [...word].forEach((char, i) => {
          grid[row + i * dRow][col + i * dCol] = char;
        });
        return true;
      }
    }
    return false;
  };

  const shuffled = [...allWords].sort(() => 0.5 - Math.random());
  for (let i = 0; i < shuffled.length && usedWords.length < count; i++) {
    const word = shuffled[i].toUpperCase();
    if (placeWord(word)) {
      usedWords.push(word);
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        grid[r][c] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
      }
    }
  }

  return { grid, words: usedWords };
};

function WordSearch() {
  const [grid, setGrid] = useState<string[][]>([]);
  const [targetWords, setTargetWords] = useState<string[]>([]);
  const [selectedCells, setSelectedCells] = useState<Cell[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundPaths, setFoundPaths] = useState<Cell[][]>([]);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startCell, setStartCell] = useState<Cell | null>(null);
  const [selectedTime, setSelectedTime] = useState<number>(30);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const { playClick } = useClickSound('/sounds/Clicks.mp3', 150);

  const getLinePath = (start: Cell, end: Cell): Cell[] => {
    const path: Cell[] = [];
    const dRow = end.row - start.row;
    const dCol = end.col - start.col;
    const stepRow = dRow === 0 ? 0 : dRow / Math.abs(dRow);
    const stepCol = dCol === 0 ? 0 : dCol / Math.abs(dCol);

    if (Math.abs(dRow) === Math.abs(dCol) || dRow === 0 || dCol === 0) {
      const steps = Math.max(Math.abs(dRow), Math.abs(dCol));
      for (let i = 0; i <= steps; i++) {
        path.push({ row: start.row + i * stepRow, col: start.col + i * stepCol });
      }
    }
    return path;
  };

  const isSelected = (row: number, col: number) =>
    selectedCells.some(cell => cell.row === row && cell.col === col) ||
    foundPaths.some(path =>
      path.some(cell => cell.row === row && cell.col === col)
    );

  const handleStartGame = () => {
    const { grid: newGrid, words: selected } = generateWordGrid(10, 8);
    setTargetWords(selected);
    setGrid(newGrid);
    setFoundWords([]);
    setFoundPaths([]);
    setGameStarted(true);
    setGameOver(false);
    setGameWon(false);
    setTimeLeft(selectedTime);

    if (bgAudioRef.current) {
      bgAudioRef.current.loop = true;
      bgAudioRef.current.play().catch(() => {});
    }
  };

  const handleDown = (row: number, col: number) => {
    if (!gameStarted || gameOver) return;
    setIsMouseDown(true);
    const cell = { row, col };
    setStartCell(cell);
    setSelectedCells([cell]);
  };

  const handleEnter = (row: number, col: number) => {
    if (!isMouseDown || !startCell || !gameStarted || gameOver) return;
    const path = getLinePath(startCell, { row, col });
    setSelectedCells(path);
    playClick();
  };

  const handleUp = () => {
    if (!gameStarted || gameOver) return;

    const word = selectedCells.map(cell => grid[cell.row][cell.col]).join('');
    const reversed = word.split('').reverse().join('');

    const matched =
      (targetWords.includes(word) && !foundWords.includes(word)) ||
      (targetWords.includes(reversed) && !foundWords.includes(reversed));

    if (matched) {
      const actualWord = targetWords.includes(word) ? word : reversed;
      const newFoundWords = [...foundWords, actualWord];
      setFoundWords(newFoundWords);
      setFoundPaths(prev => [...prev, selectedCells]);

      if (newFoundWords.length === targetWords.length) {
        setGameWon(true);
        setGameStarted(false);
      }
    }

    setSelectedCells([]);
    setStartCell(null);
    setIsMouseDown(false);
  };

  const handleTouchStart = (e: React.TouchEvent, row: number, col: number) => {
    e.preventDefault();
    handleDown(row, col);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isMouseDown || !gameStarted || gameOver) return;
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement;
    if (target?.dataset?.row && target?.dataset?.col) {
      handleEnter(Number(target.dataset.row), Number(target.dataset.col));
    }
  };

  useEffect(() => {
    const { grid: initialGrid } = generateWordGrid(10, 0);
    setGrid(initialGrid);
    bgAudioRef.current = new Audio('/sounds/BackSound.mp3');
    bgAudioRef.current.volume = 0.3;
    return () => bgAudioRef.current?.pause();
  }, []);

  useEffect(() => {
    if (gameStarted && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }

    if (timeLeft === 0 && gameStarted) {
      setGameOver(true);
      setGameStarted(false);
    }
  }, [gameStarted, timeLeft]);

  return (
    <div className="game-container">
      <h1 className="game-title">
        <span className="highlight">Sentient</span> Trace
      </h1>

      <div
        className={`grid ${!gameStarted && !gameOver && !gameWon ? 'blurred' : ''}`}
        onMouseUp={handleUp}
        onMouseLeave={handleUp}
        onTouchEnd={handleUp}
        onTouchMove={handleTouchMove}
      >
        {grid.map((row, rowIndex) =>
          row.map((letter, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              data-row={rowIndex}
              data-col={colIndex}
              className={`cell ${isSelected(rowIndex, colIndex) ? 'selected' : ''}`}
              onMouseDown={() => handleDown(rowIndex, colIndex)}
              onMouseEnter={() => handleEnter(rowIndex, colIndex)}
              onTouchStart={e => handleTouchStart(e, rowIndex, colIndex)}
            >
              {letter}
            </div>
          ))
        )}
      </div>

      {gameOver && <div className="game-over" style={{ color: 'red' }}>⏱ Game Over!</div>}
      {gameWon && <div className="game-over" style={{ color: '#10b981' }}>🎉 Congratulations!</div>}

      <div className="targets">
        <strong style={{ color: 'white' }}>Target:</strong>
        <div className="word-list">
          {targetWords.map(word => (
            <span key={word} className={foundWords.includes(word) ? 'found' : ''}>
              {word}
            </span>
          ))}
        </div>
      </div>

      <div className="time-options">
        <span style={{ color: 'white' }}>Time:</span>
        {[30, 60, 120, 180].map(time => (
          <button
            key={time}
            className={`time-btn ${selectedTime === time ? 'active' : ''}`}
            onClick={() => setSelectedTime(time)}
          >
            {time} secs
          </button>
        ))}
      </div>

      <div className="countdown">
        {gameStarted && !gameOver && !gameWon && (
          <div className="timer" style={{ color: 'white' }}>⏳ {timeLeft}s</div>
        )}
      </div>

      <button
        className="start-btn"
        onClick={e => {
          e.preventDefault();
          handleStartGame();
        }}
      >
        Start Game
      </button>

      <footer className="footer">
        Innovated with 🤍 by{' '}
        <a href="https://x.com/snicholasxiv" target="_blank" rel="noopener noreferrer">
          @Bandz (✧ᴗ✧)
        </a>
      </footer>
    </div>
  );
}

export default WordSearch;