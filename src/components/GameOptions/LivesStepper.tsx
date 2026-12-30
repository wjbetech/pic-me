interface Props {
  lives: number;
  onChange: (lives: number) => void;
}

export default function LivesStepper({ lives, onChange }: Props) {
  return (
    <div className="life-stepper">
      <label htmlFor="starting-lives">Starting lives</label>
      <div className="lives-controls">
        <button
          type="button"

          onClick={() => onChange(Math.max(5, lives - 1))}
          aria-label="Fewer lives"
          disabled={lives <= 5}
        >
          −
        </button>
        <input
          id="starting-lives"
          type="number"
          min={5}
          max={15}
          step={1}
          value={lives}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (Number.isNaN(n)) return;
            onChange(Math.min(15, Math.max(5, Math.trunc(n))));
          }}
        />
        <button
          type="button"

          onClick={() => onChange(Math.min(15, lives + 1))}
          aria-label="More lives"
          disabled={lives >= 15}
        >
          +
        </button>
      </div>
    </div>
  );
}
