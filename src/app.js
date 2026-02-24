const express = require('express');
const app = express();
app.use(express.json());
app.listen(8080, () => {
    console.log('listening onto 8080'); 
});
app.get('/',(req, res) => {
    res.send('Hello Express!');
});

const users = [
    {
         id: 'test',
        name: 'tester',
        password: 'test'
    }
];

const userRouter = require('../user');
app.use('/user', userRouter);

const postRouter = require('../post');
app.use('/post', postRouter);
