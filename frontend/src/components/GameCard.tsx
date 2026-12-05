import type { Game } from "../types";

interface GameCardProps {
  game: Game;
  onEdit: (game: Game) => void;
  onDelete: (id: number) => void;
  deletingId: number | null;
}

const STATUS_LABEL: Record<Game["status"], string> = {
  NAO_INICIADO: "Não iniciado",
  EM_ANDAMENTO: "Em andamento",
  PLATINADO: "Platinado (100%)",
};

export function GameCard({ game, onEdit, onDelete, deletingId }: GameCardProps) {
  const percentage =
    game.totalAchievements > 0
      ? Math.min(100, Math.round((game.unlockedAchievements / game.totalAchievements) * 100))
      : 0;

  const coverUrl = game.appId
    ? `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${game.appId}/header.jpg`
    : null;

  return (
    <article className="card game-card">
      {coverUrl ? (
        <img
          src={coverUrl}
          alt={`Capa de ${game.title}`}
          className="game-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="game-cover-placeholder">Sem capa (AppID não informado)</div>
      )}

      <div className="game-body">
        <div className="game-header">
          <h3>{game.title}</h3>
          <span className={`badge badge-${game.status}`}>
            {STATUS_LABEL[game.status]}
          </span>
        </div>

        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              marginBottom: "0.35rem",
            }}
          >
            <span>
              Conquistas: <strong>{game.unlockedAchievements}/{game.totalAchievements}</strong>
            </span>
            <span>{percentage}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${percentage}%` }} />
          </div>
        </div>

        <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
          Tempo jogado: <strong>{game.hoursPlayed}h</strong>
          {game.appId ? ` • Steam AppID: ${game.appId}` : ""}
        </p>

        {game.notes && (
          <p style={{ fontSize: "0.9rem", fontStyle: "italic", color: "var(--text-main)" }}>
            "{game.notes}"
          </p>
        )}

        <div className="game-actions">
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={() => onEdit(game)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn"
            style={{ flex: 1 }}
            disabled={deletingId === game.id}
            onClick={() => onDelete(game.id)}
          >
            {deletingId === game.id ? "Excluindo..." : "Excluir"}
          </button>
        </div>
      </div>
    </article>
  );
}