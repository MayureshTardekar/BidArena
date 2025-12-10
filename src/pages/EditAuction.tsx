import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { fetchAuctionById, updateAuction, fetchCategories } from '@/lib/api';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

/**
 * EditAuction Page
 * 
 * Allows users to edit their own auctions (only if no bids placed)
 * Protected route - requires authentication
 */
const EditAuction = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    categoryId: '',
    auctionType: 'STANDARD',
    buyNowPrice: '',
    hasReserve: false,
    reservePrice: '',
    minIncrement: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load auction and categories
  useEffect(() => {
    const loadData = async () => {
      if (!id) {
        navigate('/my-auctions');
        return;
      }

      try {
        // Load auction
        const auction = await fetchAuctionById(id);

        // Set form data
        setFormData({
          title: auction.title || '',
          description: auction.description || '',
          imageUrl: auction.imageUrl || '',
          categoryId: auction.categoryId || '',
          auctionType: auction.auctionType || 'STANDARD',
          buyNowPrice: auction.buyNowPrice || '',
          hasReserve: auction.hasReserve || false,
          reservePrice: auction.reservePrice || auction.startPrice || '',
          minIncrement: auction.minIncrement || ''
        });

        // Load categories
        const categoriesData = await fetchCategories();
        setCategories(categoriesData.categories || []);
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to load auction",
          variant: "destructive"
        });
        navigate('/my-auctions');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, navigate, toast]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.imageUrl.trim()) newErrors.imageUrl = 'Image URL is required';
    
    const minIncrement = parseFloat(formData.minIncrement);
    if (isNaN(minIncrement) || minIncrement < 1) {
      newErrors.minIncrement = 'Min increment must be at least 1';
    }

    if (formData.hasReserve) {
      const reservePrice = parseFloat(formData.reservePrice);
      if (isNaN(reservePrice) || reservePrice <= 0) {
        newErrors.reservePrice = 'Reserve price must be a positive number';
      }
    }

    if (formData.auctionType === 'BUY_NOW' && formData.buyNowPrice) {
      const buyNowPrice = parseFloat(formData.buyNowPrice);
      if (isNaN(buyNowPrice) || buyNowPrice <= 0) {
        newErrors.buyNowPrice = 'Buy Now price must be a positive number';
      }
    }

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

    if (!id) return;

    setIsSubmitting(true);
    try {
      await updateAuction(id, {
        title: formData.title,
        description: formData.description,
        imageUrl: formData.imageUrl,
        categoryId: formData.categoryId || undefined,
        auctionType: formData.auctionType,
        buyNowPrice: formData.buyNowPrice || undefined,
        hasReserve: formData.hasReserve,
        reservePrice: formData.hasReserve ? formData.reservePrice : undefined,
        minIncrement: formData.minIncrement
      });

      toast({
        title: "Auction Updated!",
        description: "Your auction has been updated successfully.",
      });

      navigate(`/auction/${id}`);
    } catch (error: any) {
      toast({
        title: "Failed to update auction",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <div className="text-center py-20">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading auction...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      <div className="container mx-auto px-6 pt-32 pb-12">
        <Link to="/my-auctions" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to My Auctions
        </Link>

        <h1 className="text-5xl font-bold mb-8">
          Edit <span className="text-gradient-primary">Auction</span>
        </h1>

        <Card className="bg-card/50 backdrop-blur-sm border-border max-w-2xl">
          <CardHeader>
            <CardTitle>Update Auction Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className={errors.title ? 'border-destructive mt-2' : 'mt-2'}
                />
                {errors.title && <p className="text-xs text-destructive mt-1">{errors.title}</p>}
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  rows={4}
                  className={errors.description ? 'border-destructive mt-2' : 'mt-2'}
                />
                {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
              </div>

              {/* Image URL */}
              <div>
                <Label htmlFor="imageUrl">Image URL *</Label>
                <Input
                  id="imageUrl"
                  value={formData.imageUrl}
                  onChange={(e) => updateField('imageUrl', e.target.value)}
                  className={errors.imageUrl ? 'border-destructive mt-2' : 'mt-2'}
                />
                {errors.imageUrl && <p className="text-xs text-destructive mt-1">{errors.imageUrl}</p>}
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) => updateField('categoryId', value)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select a category (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No Category</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Auction Type */}
              <div>
                <Label htmlFor="auctionType">Auction Type</Label>
                <Select
                  value={formData.auctionType}
                  onValueChange={(value) => updateField('auctionType', value)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STANDARD">Standard Auction</SelectItem>
                    <SelectItem value="BUY_NOW">Buy Now Available</SelectItem>
                    <SelectItem value="RESERVE">Reserve Price</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Reserve Price Toggle */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="hasReserve"
                  checked={formData.hasReserve}
                  onChange={(e) => updateField('hasReserve', e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="hasReserve" className="cursor-pointer">
                  Set Reserve Price
                </Label>
              </div>

              {/* Reserve Price */}
              {formData.hasReserve && (
                <div>
                  <Label htmlFor="reservePrice">Reserve Price ($) *</Label>
                  <Input
                    id="reservePrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.reservePrice}
                    onChange={(e) => updateField('reservePrice', e.target.value)}
                    className={errors.reservePrice ? 'border-destructive mt-2' : 'mt-2'}
                  />
                  {errors.reservePrice && <p className="text-xs text-destructive mt-1">{errors.reservePrice}</p>}
                </div>
              )}

              {/* Buy Now Price */}
              {formData.auctionType === 'BUY_NOW' && (
                <div>
                  <Label htmlFor="buyNowPrice">Buy Now Price ($)</Label>
                  <Input
                    id="buyNowPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.buyNowPrice}
                    onChange={(e) => updateField('buyNowPrice', e.target.value)}
                    className={errors.buyNowPrice ? 'border-destructive mt-2' : 'mt-2'}
                  />
                  {errors.buyNowPrice && <p className="text-xs text-destructive mt-1">{errors.buyNowPrice}</p>}
                </div>
              )}

              {/* Min Increment */}
              <div>
                <Label htmlFor="minIncrement">Min Bid Increment ($) *</Label>
                <Input
                  id="minIncrement"
                  type="number"
                  step="0.01"
                  min="1"
                  value={formData.minIncrement}
                  onChange={(e) => updateField('minIncrement', e.target.value)}
                  className={errors.minIncrement ? 'border-destructive mt-2' : 'mt-2'}
                />
                {errors.minIncrement && <p className="text-xs text-destructive mt-1">{errors.minIncrement}</p>}
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-lg py-6 hover:opacity-90 transition-opacity"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Auction'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EditAuction;

