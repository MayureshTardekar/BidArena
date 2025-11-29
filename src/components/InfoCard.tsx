import { ReactNode } from 'react';

interface InfoCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  delay?: number;
}

const InfoCard = ({ title, value, icon, delay = 0 }: InfoCardProps) => {
  return (
    <div 
      className="relative bg-card/50 backdrop-blur-sm border border-secondary/30 rounded-lg p-6 hover:border-secondary/60 transition-all duration-300 glow-secondary group"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-2">
          <div className="text-secondary text-2xl">{icon}</div>
        </div>
        <h3 className="text-muted-foreground text-sm font-medium mb-1">{title}</h3>
        <p className="text-3xl font-bold text-gradient-secondary">{value}</p>
      </div>
    </div>
  );
};

export default InfoCard;
