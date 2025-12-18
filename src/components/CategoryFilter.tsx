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
  Sparkles,
  ChevronDown
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
}

export const categories: Category[] = [
  { id: 'all', name: 'All', icon: <Sparkles className="w-4 h-4" />, color: 'from-primary to-secondary' },
  { id: 'electronics', name: 'Electronics', icon: <Laptop className="w-4 h-4" />, color: 'from-blue-500 to-cyan-500' },
  { id: 'fashion', name: 'Fashion', icon: <Shirt className="w-4 h-4" />, color: 'from-pink-500 to-rose-500' },
  { id: 'collectibles', name: 'Collectibles', icon: <Gem className="w-4 h-4" />, color: 'from-purple-500 to-violet-500' },
  { id: 'home', name: 'Home & Garden', icon: <Home className="w-4 h-4" />, color: 'from-green-500 to-emerald-500' },
  { id: 'vehicles', name: 'Vehicles', icon: <Car className="w-4 h-4" />, color: 'from-orange-500 to-amber-500' },
  { id: 'gaming', name: 'Gaming', icon: <Gamepad2 className="w-4 h-4" />, color: 'from-red-500 to-pink-500' },
  { id: 'watches', name: 'Watches', icon: <Watch className="w-4 h-4" />, color: 'from-yellow-500 to-amber-500' },
  { id: 'art', name: 'Art', icon: <Palette className="w-4 h-4" />, color: 'from-indigo-500 to-purple-500' },
  { id: 'other', name: 'Other', icon: <MoreHorizontal className="w-4 h-4" />, color: 'from-gray-500 to-slate-500' },
];

interface CategoryFilterProps {
  selected: string;
  onChange: (categoryId: string) => void;
}

const CategoryFilter = ({ selected, onChange }: CategoryFilterProps) => {
  const selectedCategory = categories.find(c => c.id === selected) || categories[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`
            flex items-center gap-2 px-4 py-2.5 rounded-full
            font-medium text-sm whitespace-nowrap
            transition-all duration-300
            bg-gradient-to-r ${selectedCategory.color} text-white shadow-lg
            hover:scale-105 focus:outline-none
          `}
        >
          {selectedCategory.icon}
          {selectedCategory.name}
          <ChevronDown className="w-4 h-4 ml-1" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="start" 
        className="w-48 bg-card border border-border z-50"
      >
        {categories.map((category) => {
          const isSelected = selected === category.id;
          return (
            <DropdownMenuItem
              key={category.id}
              onClick={() => onChange(category.id)}
              className={`
                flex items-center gap-2 cursor-pointer
                ${isSelected ? 'bg-primary/20 text-primary' : 'text-foreground'}
              `}
            >
              {category.icon}
              {category.name}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CategoryFilter;
