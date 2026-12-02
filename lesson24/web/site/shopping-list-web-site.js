import express from 'express';

const RESOURCES = {
  LISTS: '/',
  LIST: '/:listId',
  LIST_ITEMS: '/:listId/items',
  LIST_ITEM: '/:listId/items/:itemId',
  LIST_ITEM_TOGGLE: '/:listId/items/:itemId/toggle',
  LISTS_CREATOR: '/creator',
  LISTS_EDITOR: '/:listId/editor',
  LISTS_DELETER: '/:listId/deleter'
}


export default function (services) {

    const router = express.Router()

    router.use(express.urlencoded());

    router.use(userMiddleware)

    router.get(RESOURCES.LISTS, showLists)
    router.get(RESOURCES.LISTS_CREATOR, getCreateListForm)
    router.get(RESOURCES.LISTS_EDITOR, getEditListForm)
    router.post(RESOURCES.LISTS, createList)
    router.get(RESOURCES.LISTS_DELETER, getDeleteListForm)
    router.post(RESOURCES.LISTS_DELETER, deleteList)
    router.get(RESOURCES.LIST, getList)
    
    return router


    function userMiddleware(req, res, next) {
        // Example user middleware
        console.log("userMiddleware called")
        req.user = { userId: 1, name: "Prestianni" };
        next();
    }

    function showLists(req, rsp) {
        return services.getAllLists(req.user.userId, req.query.q)
            .then(lists => rsp.render('lists', { user: "Prestianni", lists: lists }))
    }

    async function getList(req, res) {
        console.log("getList called with listId:", req.params.listId)
        return services.getList(req.user.userId, req.params.listId)
        .then(list => {
            console.log("Retrieved list:", list)
            if(list) {
                console.log(list)
                res.render('list-view', list)
            }
            res.redirect("/lists")
        })
    }

    function getCreateListForm(req, rsp) {
        rsp.render('list-create');
    }

    function getEditListForm(req, rsp) {
        rsp.render('list-edit');
    }

    function getDeleteListForm(req, rsp) {
        req.params.listId = Number(req.params.listId)
        services.getList(req.user.userId, req.params.listId)
            .then(list => rsp.render('list-delete', list))
    }

    function createList(req, rsp) {
        const name = req.body.name
        const description  = req.body.description

        return services.createList(req.user.userId, name, description)
          .then(list => rsp.redirect(`/lists/${list.id}`))
    }

    async function deleteList(req, res) {
        return services.deleteList(req.user.userId, Number(req.params.listId))
            .then(() => //res.status(301).set('Location', '/lists').end()
                        res.redirect(301, '/lists')
            )
    }
}

