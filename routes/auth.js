import express from "express";
import authControler from "../controlers/authControler.js";
import { isAuthenticated } from "../middlewares/isAuthenticated.js";


export const authRouter = express.Router();

authRouter.post("/signup", authControler.signup)

authRouter.post("/signin", authControler.signin)

authRouter.use(isAuthenticated)

authRouter.get("/user", authControler.getAuth)

authRouter.patch("/login", authControler.changeLogin)