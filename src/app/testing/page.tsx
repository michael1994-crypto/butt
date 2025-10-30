'use client';

export default function TestingPage() {
  return (
    <div style={{ padding: '50px', textAlign: 'center', background: 'white', height: '100vh' }}>
      <h1 style={{color: 'black'}}>Print Button Test Page</h1>
      <p style={{color: 'black'}}>Click the button below to test the print functionality.</p>
      <button
        onClick={() => window.print()}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          fontSize: '16px',
          cursor: 'pointer',
          color: 'black',
          border: '1px solid black',
          borderRadius: '5px'
        }}
      >
        Print Test
      </button>
    </div>
  );
}
