import {
  DIFFICULTY_FILTERS,
  type DifficultyFilter,
} from "../../game-core/difficulty";

interface Props {
  value?: DifficultyFilter;
  onChange: (d: DifficultyFilter) => void;
}

export default function DifficultyControl({ value, onChange }: Props) {
  return (
    <div>
      <label htmlFor="difficulty-select">Animal difficulty</label>
      <select
        id="difficulty-select"
        data-testid="difficulty-select"
        value={value ?? "all"}
        onChange={(e) => onChange(e.target.value as DifficultyFilter)}
      >
        {DIFFICULTY_FILTERS.map((d) => (
          <option key={d} value={d}>
            {d[0].toUpperCase() + d.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}
