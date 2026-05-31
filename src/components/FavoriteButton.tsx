interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
}

export function FavoriteButton({ isFavorite, onToggle }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      className={`favorite-button ${isFavorite ? 'favorite-button--active' : ''}`}
      onClick={onToggle}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
      title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
    >
      <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span>
      <span>{isFavorite ? 'Saved' : 'Save'}</span>
    </button>
  );
}
