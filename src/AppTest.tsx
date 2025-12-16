import { useState } from 'react';

function AppTest() {
  const [count, setCount] = useState(0);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1 style={{ color: '#333' }}>HeyReader - Teste</h1>
      <p>Se você está vendo isso, o React está funcionando!</p>
      <button 
        onClick={() => setCount(count + 1)}
        style={{ 
          padding: '10px 20px', 
          fontSize: '16px', 
          cursor: 'pointer',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '5px'
        }}
      >
        Cliques: {count}
      </button>
    </div>
  );
}

export default AppTest;
