export const FilterChips = ({ options, value, onChange, testPrefix }) => (
  <div className="flex flex-wrap gap-1.5">
    {options.map(([id, label, count]) => (
      <button
        key={id}
        onClick={() => onChange(id)}
        className={`px-3 py-1 rounded-full text-xs border transition-colors ${value === id ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}
        data-testid={`${testPrefix}-${id}`}
      >
        {label}{count !== undefined ? ` (${count})` : ""}
      </button>
    ))}
  </div>
);
