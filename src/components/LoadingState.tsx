interface LoadingStateProps {
  label: string;
}

export function LoadingState({ label }: LoadingStateProps) {
  return (
    <section className="loading-state" aria-live="polite" role="status">
      <div className="loading-state__spinner" aria-hidden="true" />
      <p>{label}</p>
    </section>
  );
}
