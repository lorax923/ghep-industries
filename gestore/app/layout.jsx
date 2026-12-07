import './globals.css';

export const metadata = {
  title: 'GHEP 420 - Pannello Gestore',
  description: 'Gestione catalogo, ordini e chat clienti',
};

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <body className="antialiased selection:bg-accent selection:text-onaccent">
        {children}
      </body>
    </html>
  );
}
