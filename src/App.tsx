import React, { useState, useEffect } from 'react';
import WordTraceGame from './components/WordSearch';
import './styles.css';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200); // simulate loading time
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="App">
      {loading ? (
        <div className="loading-container">
          <img src="/images/loading.JPG" alt="Loading..." className="loading-gif" />
        </div>
      ) : (

        <div className="game-wrapper">
          <WordTraceGame />
        </div>
      )}
    </div>
  );
};

export default App;