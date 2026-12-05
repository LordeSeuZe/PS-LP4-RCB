import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import gameRoutes from "./routes/gameRoutes";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

//GET /
app.get("/", (_req, res) => {
  res.json({ message: "API Platina Steam rodando!" });
});

app.use("/auth", authRoutes);
app.use("/games", gameRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});