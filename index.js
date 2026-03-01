const express = require('express');
const db = require('./database');

const app = express();
app.use(express.json());

const PORT = 3000;

// Route de test
app.get('/', (req, res) => {
  res.json("Registre de personnes! Choisissez le bon routage!");
});


// 🔹 GET toutes les personnes
app.get('/personnes', (req, res) => {
  db.all("SELECT * FROM personnes", [], (err, rows) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    res.json({
      message: "success",
      data: rows
    });
  });
});


// 🔹 GET personne par ID
app.get('/personnes/:id', (req, res) => {
  const id = req.params.id;

  db.get("SELECT * FROM personnes WHERE id = ?", [id], (err, row) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!row) {
      return res.status(404).json({ message: "Personne non trouvée" });
    }

    res.json({
      message: "success",
      data: row
    });
  });
});


// 🔹 POST créer une personne
app.post('/personnes', (req, res) => {
  const { nom, adresse } = req.body;

  if (!nom) {
    return res.status(400).json({ error: "Le nom est obligatoire" });
  }

  db.run(
    `INSERT INTO personnes (nom, adresse) VALUES (?, ?)`,
    [nom, adresse],
    function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      res.status(201).json({
        message: "created",
        data: { id: this.lastID }
      });
    }
  );
});


// 🔹 PUT modifier une personne
app.put('/personnes/:id', (req, res) => {
  const id = req.params.id;
  const { nom, adresse } = req.body;

  db.run(
    `UPDATE personnes SET nom = ?, adresse = ? WHERE id = ?`,
    [nom, adresse, id],
    function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: "Personne non trouvée" });
      }

      res.json({ message: "updated" });
    }
  );
});


// 🔹 DELETE supprimer une personne
app.delete('/personnes/:id', (req, res) => {
  const id = req.params.id;

  db.run(`DELETE FROM personnes WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: "Personne non trouvée" });
    }

    res.status(204).send(); // bonne pratique REST
  });
});


// 🔹 Lancer serveur
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});