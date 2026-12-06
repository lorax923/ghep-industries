import './globals.css';

export const metadata = {
  title: 'GHEP 420',
  description: 'GHEP 420 Platform',
};

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
