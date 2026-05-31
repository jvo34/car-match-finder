import type { VehicleRecommendation } from '../utils/recommendationEngine';

interface CompareTableProps {
  vehicles: VehicleRecommendation[];
  onRemove: (vehicleId: string) => void;
}

export function CompareTable({ vehicles, onRemove }: CompareTableProps) {
  if (vehicles.length === 0) {
    return (
      <section className="compare-panel compare-panel--empty">
        <h2>Compare vehicles</h2>
        <p>Select up to three recommendations to compare side by side.</p>
      </section>
    );
  }

  return (
    <section className="compare-panel" aria-label="Vehicle comparison table">
      <div className="compare-panel__header">
        <h2>Compare ({vehicles.length}/3)</h2>
        <p>Compare price, power, efficiency, and ownership profile before deciding.</p>
      </div>

      <div className="compare-table-wrap">
        <table className="compare-table">
          <thead>
            <tr>
              <th scope="col">Metric</th>
              {vehicles.map((recommendation) => (
                <th key={recommendation.vehicle.id} scope="col">
                  <div className="compare-table__vehicle-head">
                    <span>
                      {recommendation.vehicle.make} {recommendation.vehicle.model}
                    </span>
                    <button type="button" className="link-button" onClick={() => onRemove(recommendation.vehicle.id)}>
                      Remove
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Estimated used price</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-price`}>${recommendation.vehicle.averageUsedPrice.toLocaleString()}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Horsepower</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-hp`}>{recommendation.vehicle.horsepower} hp</td>
              ))}
            </tr>
            <tr>
              <th scope="row">MPG city / highway</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-mpg`}>
                  {recommendation.vehicle.mpgCity}/{recommendation.vehicle.mpgHighway}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Reliability</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-reliability`}>{recommendation.vehicle.reliabilityScore.toFixed(1)}/10</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Luxury</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-luxury`}>{recommendation.vehicle.luxuryScore.toFixed(1)}/10</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Maintenance cost fit</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-maintenance`}>
                  {recommendation.vehicle.maintenanceCostScore.toFixed(1)}/10
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Practicality</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-practicality`}>{recommendation.vehicle.practicalityScore.toFixed(1)}/10</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Best use case</th>
              {vehicles.map((recommendation) => (
                <td key={`${recommendation.vehicle.id}-bestfor`}>{recommendation.vehicle.bestFor[0]}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
