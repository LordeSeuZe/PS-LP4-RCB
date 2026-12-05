import { Router, Response } from "express";
import { prisma } from "../lib/prisma";
import { authMiddleware, AuthRequest } from "../middlewares/authMiddleware";

const router = Router();

// Todas as rotas de jogos exigem usuário autenticado
router.use(authMiddleware);

const VALID_STATUS = ["NAO_INICIADO", "EM_ANDAMENTO", "PLATINADO"];

//GET /games — Lista os jogos do usuário logado
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const games = await prisma.game.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json(games);
  } catch (error) {
    console.error("Erro ao listar jogos:", error);
    return res.status(500).json({ error: "Erro interno ao listar os jogos." });
  }
});

//GET /games/:id — Busca um jogo específico (apenas se for do usuário)
router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "ID do jogo inválido." });
    }

    const game = await prisma.game.findUnique({ where: { id } });

    if (!game) {
      return res.status(404).json({ error: "Jogo não encontrado." });
    }

    if (game.userId !== req.userId) {
      return res.status(403).json({ error: "Você não tem permissão para acessar este jogo." });
    }

    return res.status(200).json(game);
  } catch (error) {
    console.error("Erro ao buscar jogo:", error);
    return res.status(500).json({ error: "Erro interno ao buscar o jogo." });
  }
});

//POST /games — Cadastra um novo jogo para platinar
router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const {
      title,
      appId,
      unlockedAchievements = 0,
      totalAchievements,
      hoursPlayed = 0,
      status = "EM_ANDAMENTO",
      notes,
    } = req.body;

    if (!title || totalAchievements === undefined) {
      return res.status(400).json({
        error: "Título do jogo e total de conquistas são obrigatórios.",
      });
    }

    const unlocked = Number(unlockedAchievements);
    const total = Number(totalAchievements);
    const hours = Number(hoursPlayed);

    if (Number.isNaN(total) || total <= 0) {
      return res.status(400).json({
        error: "O total de conquistas deve ser um número maior que zero.",
      });
    }

    if (Number.isNaN(unlocked) || unlocked < 0 || unlocked > total) {
      return res.status(400).json({
        error: "Conquistas desbloqueadas deve estar entre 0 e o total de conquistas.",
      });
    }

    if (Number.isNaN(hours) || hours < 0) {
      return res.status(400).json({ error: "Horas jogadas não pode ser negativo." });
    }

    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({
        error: "Status inválido. Use: NAO_INICIADO, EM_ANDAMENTO ou PLATINADO.",
      });
    }

    // Se bateu 100% das conquistas, já marca como PLATINADO automaticamente
    const finalStatus = unlocked === total ? "PLATINADO" : status;

    const game = await prisma.game.create({
      data: {
        title: String(title).trim(),
        appId: appId ? String(appId).trim() : null,
        unlockedAchievements: unlocked,
        totalAchievements: total,
        hoursPlayed: hours,
        status: finalStatus,
        notes: notes ? String(notes).trim() : null,
        userId: req.userId!,
      },
    });

    return res.status(201).json(game);
  } catch (error) {
    console.error("Erro ao criar jogo:", error);
    return res.status(500).json({ error: "Erro interno ao cadastrar o jogo." });
  }
});

//PUT /games/:id — Atualiza um jogo (verifica dono -> 403)
router.put("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "ID do jogo inválido." });
    }

    const existingGame = await prisma.game.findUnique({ where: { id } });

    if (!existingGame) {
      return res.status(404).json({ error: "Jogo não encontrado." });
    }

    if (existingGame.userId !== req.userId) {
      return res.status(403).json({
        error: "Acesso negado: você só pode editar jogos que você mesmo cadastrou.",
      });
    }

    const {
      title,
      appId,
      unlockedAchievements,
      totalAchievements,
      hoursPlayed,
      status,
      notes,
    } = req.body;

    const total =
      totalAchievements !== undefined
        ? Number(totalAchievements)
        : existingGame.totalAchievements;
    const unlocked =
      unlockedAchievements !== undefined
        ? Number(unlockedAchievements)
        : existingGame.unlockedAchievements;
    const hours =
      hoursPlayed !== undefined ? Number(hoursPlayed) : existingGame.hoursPlayed;

    if (Number.isNaN(total) || total <= 0) {
      return res.status(400).json({
        error: "O total de conquistas deve ser um número maior que zero.",
      });
    }

    if (Number.isNaN(unlocked) || unlocked < 0 || unlocked > total) {
      return res.status(400).json({
        error: "Conquistas desbloqueadas deve estar entre 0 e o total de conquistas.",
      });
    }

    if (Number.isNaN(hours) || hours < 0) {
      return res.status(400).json({ error: "Horas jogadas não pode ser negativo." });
    }

    const nextStatus = status ?? existingGame.status;
    if (!VALID_STATUS.includes(nextStatus)) {
      return res.status(400).json({
        error: "Status inválido. Use: NAO_INICIADO, EM_ANDAMENTO ou PLATINADO.",
      });
    }

    const finalStatus = unlocked === total ? "PLATINADO" : nextStatus;

    const updatedGame = await prisma.game.update({
      where: { id },
      data: {
        title: title !== undefined ? String(title).trim() : existingGame.title,
        appId: appId !== undefined ? (appId ? String(appId).trim() : null) : existingGame.appId,
        unlockedAchievements: unlocked,
        totalAchievements: total,
        hoursPlayed: hours,
        status: finalStatus,
        notes: notes !== undefined ? (notes ? String(notes).trim() : null) : existingGame.notes,
      },
    });

    return res.status(200).json(updatedGame);
  } catch (error) {
    console.error("Erro ao atualizar jogo:", error);
    return res.status(500).json({ error: "Erro interno ao atualizar o jogo." });
  }
});

//DELETE /games/:id — Remove um jogo (verifica dono -> 403)
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({ error: "ID do jogo inválido." });
    }

    const existingGame = await prisma.game.findUnique({ where: { id } });

    if (!existingGame) {
      return res.status(404).json({ error: "Jogo não encontrado." });
    }

    if (existingGame.userId !== req.userId) {
      return res.status(403).json({
        error: "Acesso negado: você só pode deletar jogos que você mesmo cadastrou.",
      });
    }

    await prisma.game.delete({ where: { id } });

    return res.status(200).json({ message: "Jogo removido da lista com sucesso!" });
  } catch (error) {
    console.error("Erro ao deletar jogo:", error);
    return res.status(500).json({ error: "Erro interno ao remover o jogo." });
  }
});

export default router;