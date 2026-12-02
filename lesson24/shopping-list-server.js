import express from 'express';
import path from 'path';

import createShoppingListServices from './services/shopping-list-services.js';
import createUserServices from './services/user-services.js';
import createShoppingListWebApi from './web/api/shopping-list-web-api.js';
import createUsersWebApi from './web/api/users-web-api.js';

import createShoppingListWebSite from './web/site/shopping-list-web-site.js';


import * as shoppingListData from './data/shopping-list-data-mem.js';
import * as usersData from './data/users-data.js';
import errorHandler from './web/api/http-errors.js';

const app = express()

app.set('view engine', 'hbs');
app.set('views', path.join(process.cwd(), 'web', 'site', 'views'));


const shoppingListServices = createShoppingListServices(shoppingListData)
const userServices = createUserServices(usersData)
const shoppingListWebApiRouter = createShoppingListWebApi(shoppingListServices, app)     
const usersWebApiRouter = createUsersWebApi(userServices)

const shoppingListWebSiteRouter = createShoppingListWebSite(shoppingListServices)     



const port = 1904

app.use('/api/v1', shoppingListWebApiRouter)
app.use('/api/v1', usersWebApiRouter)
app.use('/lists', shoppingListWebSiteRouter)

errorHandler(app)

app.listen(port, (err) => {
    if (err) {
        console.error('Error starting server:', err)
        return
    }
    console.log(`Example app listening on port ${port}`)
})