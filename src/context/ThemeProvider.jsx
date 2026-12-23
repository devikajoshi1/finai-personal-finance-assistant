import { useEffect, useState } from 'react';
import { ThemeContext } from './ThemeContext';

const KEY = 'finai-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// theme = what the user picked: 'light' | 'dark' | 'system'
// resolved = what we actually show: 'light' | 'dark'
function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => localStorage.getItem(KEY) ?? 'light');
    const [systemDark, setSystemDark] = useState(() => matchMedia(DARK_QUERY).matches);

    // Follow the computer's setting while "System" is picked.
    useEffect(() => {
        const mq = matchMedia(DARK_QUERY);
        const onChange = (e) => setSystemDark(e.matches);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    const resolved = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

    useEffect(() => {
        document.documentElement.dataset.theme = resolved;
        localStorage.setItem(KEY, theme);
    }, [theme, resolved]);

    return (
        <ThemeContext.Provider value={{ theme, resolved, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export default ThemeProvider;
