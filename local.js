require('dotenv').config();
const app = require('./api');
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`RUSTFORGE открыт: http://localhost:${port}`));
