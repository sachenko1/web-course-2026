import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import CopyGuard from './CopyGuard';

const font = Plus_Jakarta_Sans({ subsets: ['latin', 'cyrillic-ext'], weight: ['400', '500', '600', '700'] });

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт личных доходов и расходов',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body className={`${font.className} no-copy`}>
        <CopyGuard />
        <div className="ambient-glow glow-1"></div>
        <div className="ambient-glow glow-2"></div>
        <main className="app-card">{children}</main>
      </body>
    </html>
  );
}