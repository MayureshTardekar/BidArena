import { Card, CardContent } from '@/components/ui/card';
import { fetchUserReviews } from '@/lib/api';
import { Loader2, Star, User } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  reviewer: {
    id: string;
    username: string;
    name?: string;
    avatar?: string;
  };
  order?: {
    auction: {
      id: string;
      title: string;
      imageUrl: string;
    };
  };
}

interface ReviewStats {
  total: number;
  averageRating: number;
  distribution: Record<number, number>;
}

interface ReviewsListProps {
  userId: string;
  compact?: boolean;
}

const ReviewsList = ({ userId, compact = false }: ReviewsListProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [userId]);

  const loadReviews = async () => {
    try {
      const data = await fetchUserReviews(userId);
      setReviews(data.reviews || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No reviews yet
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Summary */}
      {stats && !compact && (
        <div className="flex items-center gap-6 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <p className="text-3xl font-bold text-primary">{stats.averageRating}</p>
            <div className="flex gap-0.5 justify-center my-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(stats.averageRating)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-muted-foreground'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{stats.total} reviews</p>
          </div>

          {/* Rating Distribution */}
          <div className="flex-1">
            {[5, 4, 3, 2, 1].map((rating) => (
              <div key={rating} className="flex items-center gap-2 text-sm">
                <span className="w-8">{rating}★</span>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-400 rounded-full"
                    style={{ 
                      width: stats.total > 0 
                        ? `${(stats.distribution[rating] / stats.total) * 100}%` 
                        : '0%' 
                    }}
                  />
                </div>
                <span className="w-8 text-muted-foreground">
                  {stats.distribution[rating]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.slice(0, compact ? 3 : undefined).map((review) => (
          <Card key={review.id} className="bg-card/50 border-border">
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  {review.reviewer.avatar ? (
                    <img 
                      src={review.reviewer.avatar} 
                      alt={review.reviewer.username}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-medium">
                      {review.reviewer.name || review.reviewer.username}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Stars */}
                  <div className="flex gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star}
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-muted-foreground'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Comment */}
                  {review.comment && (
                    <p className="text-muted-foreground text-sm">
                      {review.comment}
                    </p>
                  )}

                  {/* Auction Reference */}
                  {review.order?.auction && !compact && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <img 
                        src={review.order.auction.imageUrl}
                        alt=""
                        className="w-6 h-6 rounded object-cover"
                      />
                      <span>for: {review.order.auction.title}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {compact && reviews.length > 3 && (
        <p className="text-sm text-muted-foreground text-center">
          +{reviews.length - 3} more reviews
        </p>
      )}
    </div>
  );
};

export default ReviewsList;
