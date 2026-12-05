import { useEffect, useState, type FormEvent } from "react";
import { GameCard } from "../components/GameCard";
import { apiRequest } from "../services/api";
import type { Game, GameStatus } from "../types";

export function GamesPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Estado do formulário (criação e edição)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [appId, setAppId] = useState("");
  const [unlockedAchievements, setUnlockedAchievements] = useState("0");
  const [totalAchievements, setTotalAchievements] = useState("");
  const [hoursPlayed, setHoursPlayed] = useState("0");
  const [status, setStatus] = useState<GameStatus>("EM_ANDAMENTO");
  const [notes, setNotes] = useState("");

  async function loadGames() {
    setLoadingList(true);
    setError("");
    try {
      const data = await apiRequest<Game[]>("/games");
      setGames(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar jogos.");
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    loadGames();
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setAppId("");
    setUnlockedAchievements("0");
    setTotalAchievements("");
    setHoursPlayed("0");
    setStatus("EM_ANDAMENTO");
    setNotes("");
  }

  function handleStartEdit(game: Game) {
    setEditingId(game.id);
    setTitle(game.title);
    setAppId(game.appId || "");
    setUnlockedAchievements(String(game.unlockedAchievements));
    setTotalAchievements(String(game.totalAchievements));
    setHoursPlayed(String(game.hoursPlayed));
    setStatus(game.status);
    setNotes(game.notes || "");
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    const payload = {
      title,
      appId: appId.trim() || null,
      unlockedAchievements: Number(unlockedAchievements),
      totalAchievements: Number(totalAchievements),
      hoursPlayed: Number(hoursPlayed),
      status,
      notes: notes.trim() || null,
    };

    try {
      if (editingId) {
        const updated = await apiRequest<Game>(`/games/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setGames((prev) => prev.map((g) => (g.id === editingId ? updated : g)));
        setSuccess("Jogo atualizado com sucesso!");
      } else {
        const created = await apiRequest<Game>("/games", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setGames((prev) => [created, ...prev]);
        setSuccess("Jogo adicionado à sua lista!");
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar jogo.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      await apiRequest(`/games/${id}`, { method: "DELETE" });
      setGames((prev) => prev.filter((g) => g.id !== id));
      if (editingId === id) resetForm();
      setSuccess("Jogo removido com sucesso!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao deletar jogo.");
    } finally {
      setDeletingId(null);
    }
  }

  const totalPlatinados = games.filter((g) => g.status === "PLATINADO").length;

  return (
    <main className="container">
      <section className="card" style={{ marginBottom: "2rem" }}>
        <h1 style={{ marginBottom: "0.25rem" }}>
          {editingId ? "Editar jogo" : "Adicionar jogo da Steam"}
        </h1>
        <p className="auth-subtitle">
          Acompanhe suas conquistas rumo aos 100%. (Dica: o AppID fica na URL da loja Steam, ex: Hollow Knight = 367520)
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="title">Nome do jogo *</label>
              <input
                id="title"
                type="text"
                required
                placeholder="Ex: Hollow Knight"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="appId">Steam AppID (opcional — gera a capa)</label>
              <input
                id="appId"
                type="text"
                placeholder="Ex: 367520"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="unlocked">Conquistas feitas *</label>
              <input
                id="unlocked"
                type="number"
                min={0}
                required
                value={unlockedAchievements}
                onChange={(e) => setUnlockedAchievements(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="total">Total de conquistas *</label>
              <input
                id="total"
                type="number"
                min={1}
                required
                placeholder="Ex: 63"
                value={totalAchievements}
                onChange={(e) => setTotalAchievements(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="hours">Horas jogadas</label>
              <input
                id="hours"
                type="number"
                min={0}
                step="0.5"
                value={hoursPlayed}
                onChange={(e) => setHoursPlayed(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as GameStatus)}
              >
                <option value="NAO_INICIADO">Não iniciado</option>
                <option value="EM_ANDAMENTO">Em andamento</option>
                <option value="PLATINADO">Platinado (100%)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Anotações (opcional)</label>
            <textarea
              id="notes"
              rows={2}
              placeholder="Ex: Falta só o Panteão 5 e a conquista de speedrun..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting
                ? "Salvando..."
                : editingId
                  ? "Salvar alterações"
                  : "Adicionar jogo"}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <h2>Meus Jogos ({games.length})</h2>
          <span style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Platinados: <strong style={{ color: "var(--text-main)" }}>{totalPlatinados}</strong>
          </span>
        </div>

        {loadingList ? (
          <p style={{ marginTop: "1.5rem", color: "var(--text-muted)" }}>
            Carregando sua lista de jogos...
          </p>
        ) : games.length === 0 ? (
          <div className="card" style={{ marginTop: "1.25rem", textAlign: "center" }}>
            <p style={{ color: "var(--text-muted)" }}>
              Você ainda não cadastrou nenhum jogo. Adicione o primeiro acima!
            </p>
          </div>
        ) : (
          <div className="games-grid">
            {games.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                onEdit={handleStartEdit}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}