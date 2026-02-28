import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

export const metadata: Metadata = {
  title: 'Social Overthinker — Voice Rehearsal Engine',
  description: 'Train for the conversations that change your life. Real-time AI voice rehearsal for high-stakes scenarios.',
  keywords: ['AI', 'voice rehearsal', 'interview prep', 'conversation practice', 'Gemini'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AppProvider>
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
