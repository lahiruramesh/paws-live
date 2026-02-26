import React, { useEffect, useState } from 'react';
import { Dashboard } from './pages/Dashboard';
import { Landing } from './pages/Landing';

export function App() {
    const [page, setPage] = useState<'landing' | 'dashboard'>(
        () => (window.location.hash === '#dashboard' ? 'dashboard' : 'landing')
    );

    useEffect(() => {
        const handler = () => {
            setPage(window.location.hash === '#dashboard' ? 'dashboard' : 'landing');
        };
        window.addEventListener('hashchange', handler);
        return () => window.removeEventListener('hashchange', handler);
    }, []);

    useEffect(() => {
        if (page === 'landing') {
            document.body.classList.add('landing');
        } else {
            document.body.classList.remove('landing');
        }
    }, [page]);

    return page === 'dashboard'
        ? <Dashboard onGoHome={() => { window.location.hash = ''; }} />
        : <Landing onEnterDashboard={() => { window.location.hash = '#dashboard'; }} />;
}
