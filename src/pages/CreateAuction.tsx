import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { createAuction } from '@/lib/api';
import { ArrowLeft, ImageIcon, Clock, DollarSign, TrendingUp, Tag } from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import { categories } from '@/components/CategoryFilter';

const CreateAuction = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'electronics',
    imageUrl: '',
    startPrice: '',
    reservePrice: '',
    minIncrement: '5',
    duration: '24'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.imageUrl) newErrors.imageUrl = 'Image is required';
    
    const startPrice = parseFloat(formData.startPrice);
    const reservePrice = parseFloat(formData.reservePrice);
    const minIncrement = parseFloat(formData.minIncrement);

    if (isNaN(startPrice) || startPrice < 0) newErrors.startPrice = 'Enter a valid start price';
    if (isNaN(reservePrice) || reservePrice < startPrice) newErrors.reservePrice = 'Reserve price must be greater than start price';
    if (isNaN(minIncrement) || minIncrement < 1) newErrors.minIncrement = 'Min increment must be at least $1';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Please fix the errors",
        description: "Some fields need your attention",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const auction = await createAuction({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        imageUrl: formData.imageUrl,
        startPrice: formData.startPrice,
        reservePrice: formData.reservePrice,
        minIncrement: formData.minIncrement,
        durationHours: parseInt(formData.duration)
      });

      toast({
        title: "🎉 Auction Created!",
        description: "Your auction is now live."
      });

      navigate(`/auction/${auction.id}`);
    } catch (error: any) {
      toast({
        title: "Failed to create auction",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      <div className="container mx-auto px-6 pt-28 pb-12">
        <Link to="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Auctions
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold mb-2">
          Create New <span className="text-gradient-primary">Auction</span>
        </h1>
        <p className="text-muted-foreground mb-8">List your item and let the bidding begin!</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                Item Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Image Upload */}
                <ImageUpload
                  value={formData.imageUrl}
                  onChange={(url) => updateField('imageUrl', url)}
                  error={errors.imageUrl}
                />

                {/* Title */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Title *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g., Vintage Watch, iPhone 15 Pro..."
                    className={`bg-muted/50 ${errors.title ? 'border-destructive' : ''}`}
                  />
                  {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Description *</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Describe your item in detail - condition, features, what's included..."
                    rows={4}
                    className={`bg-muted/50 ${errors.description ? 'border-destructive' : ''}`}
                  />
                  {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
                </div>

                {/* Category */}
                <div>
                  <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                    <Tag className="w-4 h-4 text-primary" />
                    Category *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categories.filter(c => c.id !== 'all').map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => updateField('category', category.id)}
                        className={`
                          flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium
                          transition-all duration-200
                          ${formData.category === category.id
                            ? `bg-gradient-to-r ${category.color} text-white shadow-md`
                            : 'bg-muted/50 border border-border hover:border-primary/50'
                          }
                        `}
                      >
                        {category.icon}
                        <span className="truncate">{category.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pricing Section */}
                <div className="pt-4 border-t border-border">
                  <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-primary" />
                    Pricing
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {/* Start Price */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Starting Bid *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.startPrice}
                          onChange={(e) => updateField('startPrice', e.target.value)}
                          placeholder="0.00"
                          className={`pl-7 bg-muted/50 ${errors.startPrice ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.startPrice && <p className="text-xs text-destructive mt-1">{errors.startPrice}</p>}
                    </div>

                    {/* Reserve Price */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Reserve Price *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.reservePrice}
                          onChange={(e) => updateField('reservePrice', e.target.value)}
                          placeholder="0.00"
                          className={`pl-7 bg-muted/50 ${errors.reservePrice ? 'border-destructive' : ''}`}
                        />
                      </div>
                      {errors.reservePrice && <p className="text-xs text-destructive mt-1">{errors.reservePrice}</p>}
                    </div>
                  </div>

                  {/* Min Increment */}
                  <div className="mt-4">
                    <label className="text-sm font-medium mb-2 block">Minimum Bid Increment *</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input
                        type="number"
                        step="1"
                        min="1"
                        value={formData.minIncrement}
                        onChange={(e) => updateField('minIncrement', e.target.value)}
                        placeholder="5"
                        className={`pl-7 bg-muted/50 ${errors.minIncrement ? 'border-destructive' : ''}`}
                      />
                    </div>
                    {errors.minIncrement && <p className="text-xs text-destructive mt-1">{errors.minIncrement}</p>}
                  </div>
                </div>

                {/* Duration Section */}
                <div className="pt-4 border-t border-border">
                  <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    Duration
                  </h3>
                  
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      { value: '1', label: '1h' },
                      { value: '3', label: '3h' },
                      { value: '6', label: '6h' },
                      { value: '12', label: '12h' },
                      { value: '24', label: '24h' },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateField('duration', option.value)}
                        className={`
                          py-3 rounded-lg border text-sm font-medium transition-all
                          ${formData.duration === option.value
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border hover:border-primary/50'
                          }
                        `}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-lg py-6 hover:opacity-90 transition-opacity glow-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating Auction...' : '🚀 Launch Auction'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Preview */}
          <div className="space-y-6">
            <Card className="bg-card/50 backdrop-blur-sm border-border sticky top-28">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square rounded-lg overflow-hidden border border-border mb-4 bg-muted flex items-center justify-center">
                  {formData.imageUrl ? (
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center">
                      <ImageIcon className="w-12 h-12 mb-2" />
                      <span>Your image will appear here</span>
                    </div>
                  )}
                </div>
                
                <h3 className="text-2xl font-bold mb-2">
                  {formData.title || 'Your Auction Title'}
                </h3>
                <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                  {formData.description || 'Your description will appear here...'}
                </p>
                
                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Starting Bid</span>
                    <span className="font-bold text-lg text-primary">
                      ${formData.startPrice || '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Reserve Price</span>
                    <span className="font-semibold">
                      ${formData.reservePrice || '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Min Increment</span>
                    <span className="font-semibold">
                      ${formData.minIncrement || '5'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <span className="text-sm text-muted-foreground">Duration</span>
                    <span className="font-semibold text-secondary">
                      {formData.duration} hours
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAuction;
