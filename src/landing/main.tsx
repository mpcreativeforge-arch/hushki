import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/manrope/wght.css';
import './landing.css';
import { Landing } from './Landing';

createRoot(document.getElementById('root')!).render(<StrictMode><Landing /></StrictMode>);
