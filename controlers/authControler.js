import { changeUserLogin, getUser, saveUser } from "../services/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config()

class AuthControler {
    async signup(req, res) {
        const { name, login, password } = req.body;

        if (!name.trim() || !login.trim() || !password.trim()) {
            return res.status(400).send({ message: "missing fields" })
        }
        if (password.length < 6) {
            return res.status(400).send({ message: "password is too short" })
        }

        const found = await getUser(user => user.login === login);
        if (found) {
            return res.status(400).send({ message: "Login is busy" })
        }

        const hashed = await bcrypt.hash(password, 10)
        await saveUser({
            name,
            login,
            password: hashed
        })

        res.status(201).send({ ok: true })
    }


    async signin(req, res) {
        const { login, password } = req.body || {};

        if (!login?.trim() || !password?.trim()) {
            return res.status(400).send({ message: "missing fields" })
        }

        const found = await getUser(user => user.login === login);
        if (!found) {
            return res.status(404).send({ message: "User not found" })
        }

        const match = await bcrypt.compare(password, found.password);
        if (!match) {
            return res.status(400).send({ message: "User not found" })
        }

        const token = jwt.sign({ id: found.id }, process.env.JWT_SECRET, { expiresIn: "20m" });

        res.status(200).send({ token })
    }


    async getAuth(req, res) {
        res.status(200).send({ user: req.user })
    }


    async changeLogin(req, res) {
        const { new_login, password } = req.body || {};
        const userId = req.user?.id;

        if (!new_login?.trim() || !password?.trim()) {
            return res.status(400).send({ message: "Missing fields" });
        }

        const user = await getUser(user => user.id === userId)

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).send({ message: "Incorrect password" });
        }

        const existingUser = await getUser(user => user.login === new_login);
        if (existingUser) {
            return res.status(400).send({ message: "Login not available" });
        }

        await changeUserLogin(user.id, new_login);
        res.status(200).send({ message: "Login changed successfully" });
    }
}

export default new AuthControler();