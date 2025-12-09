import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { createAuction } from '@/lib/api';
import { ArrowLeft, ImageIcon } from 'lucide-react';

const CreateAuction = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    startPrice: '',
    reservePrice: '',
    minIncrement: '',
    duration: '24'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12 text-center">
          <h1 className="text-3xl font-bold mb-4">Login Required</h1>
          <p className="text-muted-foreground mb-6">You need to sign in to create an auction</p>
          <Button onClick={() => navigate('/auth')}>Sign In</Button>
        </div>
      </div>
    );
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.imageUrl.trim()) newErrors.imageUrl = 'Image URL is required';
    
    const startPrice = parseFloat(formData.startPrice);
    const reservePrice = parseFloat(formData.reservePrice);
    const minIncrement = parseFloat(formData.minIncrement);

    if (isNaN(startPrice) || startPrice < 0) newErrors.startPrice = 'Start price must be a positive number';
    if (isNaN(reservePrice) || reservePrice < startPrice) newErrors.reservePrice = 'Reserve price must be greater than start price';
    if (isNaN(minIncrement) || minIncrement < 1) newErrors.minIncrement = 'Min increment must be at least 1';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fix the errors in the form",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const auction = await createAuction({
        title: formData.title,
        description: formData.description,
        imageUrl: formData.imageUrl,
        startPrice: formData.startPrice,
        reservePrice: formData.reservePrice,
        minIncrement: formData.minIncrement,
        durationHours: parseInt(formData.duration)
      });

      toast({
        title: "Auction Created!",
        description: "Your auction has been created successfully."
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
      <div className="container mx-auto px-6 pt-32 pb-12">
        <Link to="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>

        <h1 className="text-5xl font-bold mb-8">
          Create New <span className="text-gradient-primary">Auction</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form */}
          <Card className="bg-card/50 backdrop-blur-sm border-border">
            <CardHeader>
              <CardTitle>Auction Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Title *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="Enter auction title"
                    className={errors.title ? 'border-destructive' : ''}
                  />
                  {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
                </div>

                {/* Description */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Description *</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Describe your item"
                    rows={4}
                    className={errors.description ? 'border-destructive' : ''}
                  />
                  {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
                </div>

                {/* Image URL */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Image URL *</label>
                  <Input
                    value={formData.imageUrl}
                    onChange={(e) => updateField('imageUrl', e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className={errors.imageUrl ? 'border-destructive' : ''}
                  />
                  {errors.imageUrl && <p className="text-xs text-destructive mt-1">{errors.imageUrl}</p>}
                </div>

                {/* Start Price */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Price ($) *</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.startPrice}
                    onChange={(e) => updateField('startPrice', e.target.value)}
                    placeholder="0.00"
                    className={errors.startPrice ? 'border-destructive' : ''}
                  />
                  {errors.startPrice && <p className="text-xs text-destructive mt-1">{errors.startPrice}</p>}
                </div>

                {/* Reserve Price */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Reserve Price ($) *</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.reservePrice}
                    onChange={(e) => updateField('reservePrice', e.target.value)}
                    placeholder="0.00"
                    className={errors.reservePrice ? 'border-destructive' : ''}
                  />
                  {errors.reservePrice && <p className="text-xs text-destructive mt-1">{errors.reservePrice}</p>}
                </div>

                {/* Min Increment */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Min Bid Increment ($) *</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="1"
                    value={formData.minIncrement}
                    onChange={(e) => updateField('minIncrement', e.target.value)}
                    placeholder="1.00"
                    className={errors.minIncrement ? 'border-destructive' : ''}
                  />
                  {errors.minIncrement && <p className="text-xs text-destructive mt-1">{errors.minIncrement}</p>}
                </div>

                {/* Duration */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Duration *</label>
                  <select
                    value={formData.duration}
                    onChange={(e) => updateField('duration', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="1">1 hour</option>
                    <option value="3">3 hours</option>
                    <option value="6">6 hours</option>
                    <option value="12">12 hours</option>
                    <option value="24">24 hours</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-lg py-6 hover:opacity-90 transition-opacity"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating...' : 'Create Auction'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Preview */}
          <div className="space-y-6">
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="aspect-square rounded-lg overflow-hidden border border-border mb-4 bg-muted flex items-center justify-center">
                  {formData.imageUrl ? (
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center">
                      <ImageIcon className="w-12 h-12 mb-2" />
                      <span>Image preview</span>
                    </div>
                  )}
                </div>
                <h3 className="text-2xl font-bold mb-2">
                  {formData.title || 'Auction Title'}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {formData.description || 'Auction description will appear here'}
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Start Price:</span>
                    <span className="font-bold text-primary">
                      ${formData.startPrice || '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reserve Price:</span>
                    <span className="font-bold">
                      ${formData.reservePrice || '0.00'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-bold">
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