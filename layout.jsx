import './globals.css';

export const metadata = {
  title: 'GHEP 420 — Premium Platform',
  description: 'Exclusive Management & Client Experience',
};

export default function RootLayout({ children }) {
  return (
    <html lang="it" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}