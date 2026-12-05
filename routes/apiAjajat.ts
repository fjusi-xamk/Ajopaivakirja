import express, { type Request, type Response, type Router } from 'express';
import { Virhe } from '../errors/virhekasittelija';
import { prisma } from '../lib/prisma';

const apiAjajatRouter: Router = express.Router();

apiAjajatRouter.use(express.json());

apiAjajatRouter.get("/:id", async (req: Request, res: Response) => {

    const valinta = await prisma.ajaja.count({
        where: { id: Number(req.params.id) }
    }) === 1;

    if (!valinta) {
        throw new Virhe(404, "Ajajaa ei löytynyt");
    }

    res.json(await prisma.ajaja.findUnique({
        where: {
            id: Number(req.params.id)
        }
    }));

});

apiAjajatRouter.get("/", async (req: Request, res: Response) => {

    res.json(await prisma.ajaja.findMany());

});

export default apiAjajatRouter;
