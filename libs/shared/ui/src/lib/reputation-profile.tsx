'use client';

import React from 'react';

// --- Sub-componentes para mejorar la legibilidad ---

/**
 * @interface StarRatingProps
 * @description Propiedades para el componente de visualización de estrellas.
 */
interface StarRatingProps {
  /** La calificación numérica a mostrar, usualmente de 0 a 5. */
  rating: number;
  /** El número total de estrellas a mostrar. */
  totalStars?: number;
}

/**
 * @component StarRating
 * @description Renderiza una calificación en formato de estrellas, incluyendo medias estrellas.
 */
const StarRating: React.FC<StarRatingProps> = ({ rating, totalStars = 5 }) => {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5;
  const emptyStars = totalStars - fullStars - (halfStar ? 1 : 0);

  return (
    <div className="flex items-center">
      {[...Array(fullStars)].map((_, i) => <span key={`full-${i}`} className="text-yellow-400">★</span>)}
      {halfStar && <span className="text-yellow-400">★</span>} {/* Simplificado, se puede usar un ícono de media estrella */}
      {[...Array(emptyStars)].map((_, i) => <span key={`empty-${i}`} className="text-gray-300">★</span>)}
    </div>
  );
};

/**
 * @interface BadgeProps
 * @description Propiedades para el componente de insignia (escudo).
 */
interface BadgeProps {
  /** El identificador único (slug) de la insignia. */
  badgeSlug: string;
}

/**
 * @component Badge
 * @description Muestra un icono y un tooltip para una insignia de reputación específica.
 */
const Badge: React.FC<BadgeProps> = ({ badgeSlug }) => {
  const badgeInfo = {
    master_of_speed: { icon: '⚡️', tooltip: 'Maestro de la Velocidad: Responde a cotizaciones consistentemente rápido.' },
    seal_of_precision: { icon: '🎯', tooltip: 'Sello de Precisión: Completa pedidos con una alta tasa de precisión.' },
    pillar_of_trust: { icon: '🛡️', tooltip: 'Pilar de Confianza: Ha recibido un alto número de calificaciones excelentes.' },
    // ... añadir todas las demás insignias aquí
  };

  const info = badgeInfo[badgeSlug];
  if (!info) return null;

  return (
    <div className="group relative">
      <span className="text-2xl">{info.icon}</span>
      <div className="absolute bottom-full mb-2 hidden w-48 rounded-md bg-gray-800 p-2 text-center text-xs text-white group-hover:block">
        {info.tooltip}
      </div>
    </div>
  );
};


// --- Componente Principal ---

/**
 * @interface ReputationProfileProps
 * @description Las propiedades que el componente principal espera recibir desde la API.
 *              Coincide con la interfaz definida en el TenantsService.
 */
export interface ReputationProfileData {
  tenant_id: string;
  total_reviews: number;
  avg_quality_rating: number;
  avg_material_rating: number;
  avg_accuracy_rating: number;
  avg_overall_rating: number;
  razplot_trust_score: number;
  badges: string[];
}

/**
 * @component ReputationProfile
 * @description Un componente de UI completo para visualizar el perfil de reputación de un asociado.
 *              Muestra el "Razplot Trust Score", calificaciones detalladas e insignias de gamificación.
 * @param {ReputationProfileData} data - El objeto con todos los datos de reputación del asociado.
 */
export const ReputationProfile: React.FC<{ data: ReputationProfileData }> = ({ data }) => {
  if (!data) {
    return <div className="rounded-lg border p-4 text-gray-500">No hay datos de reputación disponibles.</div>;
  }

  // Formateamos los números para una mejor visualización.
  const trustScore = data.razplot_trust_score.toFixed(1);
  const overallRating = data.avg_overall_rating.toFixed(1);

  return (
    <div className="font-sans w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-lg">
      <div className="flex flex-col items-center space-y-4">

        {/* Sección del Score Principal */}
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">Razplot Trust Score</p>
          <p className="text-6xl font-bold text-blue-600">{trustScore}</p>
          <div className="flex items-center justify-center space-x-2">
            <StarRating rating={data.avg_overall_rating} />
            <span className="text-sm text-gray-600">({overallRating} de {data.total_reviews} evaluaciones)</span>
          </div>
        </div>

        {/* Sección de Insignias */}
        {data.badges && data.badges.length > 0 && (
          <div className="flex flex-wrap justify-center gap-3 rounded-lg bg-gray-50 p-3">
            {data.badges.map((slug) => <Badge key={slug} badgeSlug={slug} />)}
          </div>
        )}

        {/* Sección de Desglose de Calificaciones */}
        <div className="w-full space-y-3 pt-4">
          <h3 className="text-md font-semibold text-gray-700">Desglose de Calificaciones</h3>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">Calidad de Impresión</p>
            <div className="flex items-center gap-2">
              <StarRating rating={data.avg_quality_rating / 2} /> {/* Convertir de 10 a 5 */}
              <span className="text-sm font-medium text-gray-700">{(data.avg_quality_rating / 2).toFixed(1)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">Calidad del Material</p>
            <div className="flex items-center gap-2">
              <StarRating rating={data.avg_material_rating / 2} />
              <span className="text-sm font-medium text-gray-700">{(data.avg_material_rating / 2).toFixed(1)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">Precisión del Pedido</p>
            <div className="flex items-center gap-2">
              <StarRating rating={data.avg_accuracy_rating / 2} />
              <span className="text-sm font-medium text-gray-700">{(data.avg_accuracy_rating / 2).toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
