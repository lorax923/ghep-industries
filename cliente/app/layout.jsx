import './globals.css';

export const metadata = {
  title: 'GHEP 420 - Menu & Ordini',
  description: 'Catalogo prodotti e chat diretta',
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
