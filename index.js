import express from "express";
import { authRouter } from "./routes/auth.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded());


app.use("/auth", authRouter);


app.listen(4000, () => console.log("http://localhost:4000"));
