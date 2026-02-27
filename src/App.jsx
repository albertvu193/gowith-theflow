import React, { useState } from 'react';
import Landing from './components/Landing.jsx';
import Studio from './components/Studio.jsx';

export default function App() {
  const [page, setPage] = useState('landing');

  return page === 'landing'
    ? <Landing onStart={() => setPage('studio')} />
    : <Studio onBack={() => setPage('landing')} />;
}
