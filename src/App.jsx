import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import AppRoutes from './routes/AppRoutes';
import { Toaster } from 'react-hot-toast';

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster 
            position="bottom-right"
            toastOptions={{
              // Dark theme toast settings styled for premium visual look
              style: {
                background: '#11131e',
                color: '#f1f3f9',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: '14px',
              },
            }}
          />
        </BrowserRouter>
      </AppProvider>
    </ThemeProvider>
  );
}
