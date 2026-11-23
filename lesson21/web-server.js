import express from 'express';
import path from 'path';
import { readFile } from 'fs/promises';

const app = express();
const port = 1904;

const publicPath = path.join(process.cwd(), 'public');
app.use('/',express.static(publicPath));


app.get('/', (req, res) => {
    res.sendFile(path.join(publicPath, 'hello.html'));
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});


