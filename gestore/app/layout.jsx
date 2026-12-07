import './globals.css';

export const metadata = {
  title: 'GHEP 420 Gestore',
  description: 'GHEP 420',
  manifest: '/manifest.json',
  icons: { icon: [{ url: '/favicon-32.png', sizes: '32x32' }, { url: '/icon-192.png', sizes: '192x192' }], apple: '/apple-touch-icon.png' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'GHEP 420 Gestore' },
};

export const viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

// Applica tema e colore PRIMA che la pagina venga disegnata (niente lampi)
const initTheme = `(function(){try{var m=localStorage.getItem('ghep-mode')||'dark',p=localStorage.getItem('ghep-palette')||'oro';var d=m==='dark'||(m==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.dataset.theme=d?'dark':'light';e.dataset.palette=p;}catch(e){document.documentElement.dataset.theme='dark';document.documentElement.dataset.palette='oro';}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="it" data-theme="dark" data-palette="oro" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
