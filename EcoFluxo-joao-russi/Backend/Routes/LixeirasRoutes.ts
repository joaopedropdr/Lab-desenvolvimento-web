import { Router } from 'express';
import { autenticacaoToken, autorizacaoPerfil } from "../Middlewares/seguranca.js";
import LixeirasController from '../Controllers/LixeirasController.js';

const routerLixeira = Router();
// Rota com autenticação
routerLixeira.post("/createLixeiras", autenticacaoToken, autorizacaoPerfil("GESTOR"), LixeirasController.Create);
routerLixeira.get("/getLixeirasCriticas", autenticacaoToken, autorizacaoPerfil("GESTOR"), LixeirasController.GetLixeirasCriticas);
routerLixeira.get("/getLixeiras", autenticacaoToken, LixeirasController.GetLixeiras);


export default routerLixeira;
