// =====================================================================
//  CATALOGO INIZIALE: scrivi qui i nomi a mano (cerca ✏️ COMPILA).
//  Dopo il primo avvio puoi cambiare tutto dal pannello gestore:
//  nome, foto e prezzi. Il catalogo iniziale viene letto SOLO quando
//  il database è vuoto.
//
//  grammature = i tasti prezzo che vede il cliente, es. 5, 10, 15 ...
//  label vuoto = il tasto mostra solo il prezzo.
// =====================================================================
const prezzi = (...p) => p.map((prezzo) => ({ label: "", prezzo }));

module.exports = [
  { id: "p1", nome: "NOME PRODOTTO 1", /* ✏️ COMPILA */ descrizione: "", immagine: "", disponibile: true, tipi: [], grammature: prezzi(5, 10, 15, 20, 25, 30) },
  { id: "p2", nome: "NOME PRODOTTO 2", /* ✏️ COMPILA */ descrizione: "", immagine: "", disponibile: true, tipi: [], grammature: prezzi(5, 10, 15, 20, 25, 30) },
  { id: "p3", nome: "NOME PRODOTTO 3", /* ✏️ COMPILA */ descrizione: "", immagine: "", disponibile: true, tipi: [], grammature: prezzi(5, 10, 15, 20, 25, 30) },
  { id: "p4", nome: "NOME PRODOTTO 4", /* ✏️ COMPILA */ descrizione: "", immagine: "", disponibile: true, tipi: [], grammature: prezzi(5, 10, 15, 20, 25, 30) },
  { id: "p5", nome: "NOME PRODOTTO 5", /* ✏️ COMPILA */ descrizione: "", immagine: "", disponibile: true, tipi: [], grammature: prezzi(5, 10, 15, 20, 25, 30) },
];
