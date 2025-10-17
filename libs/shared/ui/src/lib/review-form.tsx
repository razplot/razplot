// libs/shared/ui/src/lib/review-form.tsx
'use client';

import { useState } from 'react';
// Asumimos que tienes un componente 'StarRating' en tu librería de UI
import { StarRating } from './star-rating';

export function ReviewForm({ orderId, onSubmitSuccess }: { orderId: string; onSubmitSuccess: () => void; }) {
  const [qualityRating, setQualityRating] = useState(0);
  const [materialRating, setMaterialRating] = useState(0);
  const [accuracyRating, setAccuracyRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);

    // Convertimos de 1-5 a 1-10 para el backend
    const overallRating = (qualityRating + materialRating + accuracyRating) / 3;

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // El token de autenticación debe ser enviado aquí
          'Authorization': `Bearer ${localStorage.getItem('supabase-jwt')}`,
        },
        body: JSON.stringify({
          orderId,
          quality_rating: qualityRating * 2,
          material_rating: materialRating * 2,
          accuracy_rating: accuracyRating * 2,
          overall_rating: overallRating,
          comment,
        }),
      });

      if (!response.ok) {
        throw new Error('No se pudo enviar la reseña.');
      }

      onSubmitSuccess(); // Notifica al componente padre que todo fue bien
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label>Calidad de Impresión</label>
        <StarRating rating={qualityRating} onRatingChange={setQualityRating} />
      </div>
      <div>
        <label>Calidad del Material</label>
        <StarRating rating={materialRating} onRatingChange={setMaterialRating} />
      </div>
      <div>
        <label>Precisión del Pedido</label>
        <StarRating rating={accuracyRating} onRatingChange={setAccuracyRating} />
      </div>
      <div>
        <label htmlFor="comment">Comentario (opcional)</label>
        <textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Enviando...' : 'Enviar Reseña'}
      </button>
    </form>
  );
}
