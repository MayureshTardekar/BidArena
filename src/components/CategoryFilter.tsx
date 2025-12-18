import { 
  Laptop, 
  Shirt, 
  Gem, 
  Home, 
  Car, 
  Gamepad2, 
  Watch, 
  Palette, 
  MoreHorizontal,
  Sparkles
} from 'lucide-react';

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
}

export const categories: Category[] = [
  { id: 'all', name: 'All', icon: <Sparkles className="w-5 h-5" />, color: 'from-primary to-secondary' },
  { id: 'electronics', name: 'Electronics', icon: <Laptop className="w-5 h-5" />, color: 'from-blue-500 to-cyan-500' },
  { id: 'fashion', name: 'Fashion', icon: <Shirt className="w-5 h-5" />, color: 'from-pink-500 to-rose-500' },
  { id: 'collectibles', name: 'Collectibles', icon: <Gem className="w-5 h-5" />, color: 'from-purple-500 to-violet-500' },
  { id: 'home', name: 'Home & Garden', icon: <Home className="w-5 h-5" />, color: 'from-green-500 to-emerald-500' },
  { id: 'vehicles', name: 'Vehicles', icon: <Car className="w-5 h-5" />, color: 'from-orange-500 to-amber-500' },
  { id: 'gaming', name: 'Gaming', icon: <Gamepad2 className="w-5 h-5" />, color: 'from-red-500 to-pink-500' },
  { id: 'watches', name: 'Watches', icon: <Watch className="w-5 h-5" />, color: 'from-yellow-500 to-amber-500' },
  { id: 'art', name: 'Art', icon: <Palette className="w-5 h-5" />, color: 'from-indigo-500 to-purple-500' },
  { id: 'other', name: 'Other', icon: <MoreHorizontal className="w-5 h-5" />, color: 'from-gray-500 to-slate-500' },
];

interface CategoryFilterProps {
  selected: string;
  onChange: (categoryId: string) => void;
}

const CategoryFilter = ({ selected, onChange }: CategoryFilterProps) => {
  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-hide">
      <div className="flex gap-3 min-w-max">
        {categories.map((category) => {
          const isSelected = selected === category.id;
          return (
            <button
              key={category.id}
              onClick={() => onChange(category.id)}
              className={`
                flex items-center gap-2 px-4 py-2.5 rounded-full
                font-medium text-sm whitespace-nowrap
                transition-all duration-300
                ${isSelected 
                  ? `bg-gradient-to-r ${category.color} text-white shadow-lg scale-105` 
                  : 'bg-card/50 border border-border hover:border-primary/50 text-foreground hover:scale-105'
                }
              `}
            >
              {category.icon}
              {category.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryFilter;
