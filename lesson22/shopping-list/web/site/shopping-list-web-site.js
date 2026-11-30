import express from 'express';

const RESOURCES = {
  LISTS: '/',
  LISTS_CREATOR: '/list-creator',
  LIST: '/:listId',
  LIST_ITEMS: '/:listId/items',
  LIST_ITEM: '/:listId/items/:itemId',
  LIST_ITEM_TOGGLE: '/:listId/items/:itemId/toggle'
}


export default function (services) {

    const router = express.Router()

    router.use(express.urlencoded());

    router.use(userMiddleware)

    router.get(RESOURCES.LISTS, showLists)
    router.get(RESOURCES.LISTS_CREATOR, getCreateListForm)
    router.post(RESOURCES.LISTS_CREATOR, createList)
    
    return router


    function userMiddleware(req, res, next) {
        // Example user middleware
        req.user = { userId: 1, name: "Prestianni" };
        next();
    }

    function showLists(req, rsp) {
        return services.getAllLists(req.user.userId, req.query.q)
            .then(lists => rsp.render('index', { user: "Prestianni", lists: lists }))
    }

    function getCreateListForm(req, rsp) {
        rsp.render('create-list');
    }

    function createList(req, rsp) {
        services.createList(req.user.userId, req.body.name, req.body.description)
    }
}

