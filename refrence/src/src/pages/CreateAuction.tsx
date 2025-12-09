import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import { ArrowLeft, ImageIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const CreateAuction = () => {
  const navigate = useNavigate();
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
      const auction = await api.createAuction({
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
    } catch (error) {
      toast({
        title: "Failed to create auction",
        description: "Please try again",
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

                {/* Image Upload */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Auction Image *</label>
                  <div className="space-y-3">
                    {/* Image Preview */}
                    {formData.imageUrl && (
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-border bg-muted">
                        <img 
                          src={formData.imageUrl} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=500';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => updateField('imageUrl', '')}
                          className="absolute top-2 right-2 bg-destructive/90 text-destructive-foreground p-2 rounded-full hover:bg-destructive transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    )}
                    
                    {/* Upload Options */}
                    <div className="flex gap-2">
                      {/* File Upload Button */}
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              // Convert to base64
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                updateField('imageUrl', reader.result as string);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="hidden"
                          id="image-upload"
                        />
                        <label
                          htmlFor="image-upload"
                          className="flex items-center justify-center gap-2 h-10 px-4 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-md cursor-pointer transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Upload Image
                        </label>
                      </div>

                      {/* URL Input Alternative */}
                      <div className="flex-1">
                        <Input
                          value={formData.imageUrl.startsWith('data:') ? '' : formData.imageUrl}
                          onChange={(e) => updateField('imageUrl', e.target.value)}
                          placeholder="Or paste URL"
                          className={errors.imageUrl ? 'border-destructive' : ''}
                        />
                      </div>
                    </div>
                    {errors.imageUrl && <p className="text-xs text-destructive">{errors.imageUrl}</p>}
                  </div>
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
                        e.currentTarget.parentElement!.innerHTML = '<div class="text-muted-foreground flex flex-col items-center"><svg class="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg><span>Invalid image URL</span></div>';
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
