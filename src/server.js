const { buildContainer } = require('./container');

const PORT = process.env.PORT || 3000;

const { app } = buildContainer();

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
