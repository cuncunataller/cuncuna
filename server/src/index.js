const { env } = require('./config/env');
const app = require('./app');

app.listen(env.PORT, () => {
  console.log(`🐛 Cuncuna API escuchando en http://localhost:${env.PORT}`);
});
