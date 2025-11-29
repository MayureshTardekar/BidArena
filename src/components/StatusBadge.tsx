interface StatusBadgeProps {
  status: "ACTIVE" | "ENDED" | "WON" | "LOST";
}

const colors = {
  ACTIVE: "bg-primary/20 text-primary",
  ENDED: "bg-muted text-muted-foreground",
  WON: "bg-secondary/20 text-secondary",
  LOST: "bg-destructive/20 text-destructive"
};

const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colors[status]}`}>
      {status}
    </span>
  );
};

export default StatusBadge;
