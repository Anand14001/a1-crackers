import React, { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from './App.jsx';
import { captureAttribution } from './attribution.js';
import './styles.css';

captureAttribution();

// The admin dashboard (and Tailwind CSS) is a separate lazy chunk: visitors of the landing page never download it.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/admin/*" element={<Suspense fallback={<div style={{ padding: 24 }}>Loading…</div>}><AdminApp /></Suspense>} />
      <Route path="*" element={<App />} />
    </Routes>
  </BrowserRouter>,
);
