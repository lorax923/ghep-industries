# GHEP 420

- backend/  -> API (progetto Vercel "ghep-api")
- cliente/  -> piattaforma ordini per i clienti
- gestore/  -> pannello del gestore (password predefinita: 1010)

Nomi prodotti: backend/seed.js (cerca "COMPILA") oppure direttamente dal pannello gestore > Catalogo.
Messaggi rapidi del gestore: gestore/src/Chat.jsx (array RAPIDE).

Prova locale:
  cd backend && npm install && npm start     (porta 5001)
  cd cliente && npm install && npm start     (porta 3000)
  cd gestore && npm install && npm start     (porta 3001)
