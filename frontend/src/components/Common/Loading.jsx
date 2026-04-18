import React from 'react';

export default function Loading({ message = 'Loading...' }) {
  return (
    <div style={styles.container}>
      <div className="spinner"></div>
      <p style={styles.text}>{message}</p>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '50vh',
  },
  text: {
    marginTop: '1rem',
    color: '#666',
  },
};
