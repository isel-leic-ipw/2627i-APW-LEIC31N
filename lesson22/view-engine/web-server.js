import express from 'express';
import path from 'path';


const app = express();
const port = 1904;

const publicPath = path.join(process.cwd(), 'public');

app.set('view engine', 'hbs');
app.set('views', path.join(process.cwd(), 'views'));

app.use(express.static(publicPath));


const lists = ["list1", "list2", "list3"];

app.get('/', (req, res) => {
    res.render('index', { 
        doesWhat: req.query.doesWhat ? req.query.doesWhat : "Does Nothing!", 
        lists: lists
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});


