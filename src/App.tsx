import React from 'react';
import AppHeader from './components/AppHeader';
import AppFooter from './components/AppFooter';
import AppRoutes from './router';

export default function App() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-main">
        <AppRoutes />
      </main>
      <AppFooter />
    </div>
  );
}
