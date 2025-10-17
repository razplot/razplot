import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';

/**
 * @interface PublicProfile
 * @description Define la estructura de los datos públicos básicos de un tenant.
 *              Esta información es segura para ser expuesta a cualquier visitante del sitio.
 */
export interface PublicProfile {
  id: string;
  name: string;
  description: string | null;
  profile_image_url: string | null;
  // Añadir otros campos públicos si existen en la tabla 'tenants'
}

/**
 * @interface ReputationProfile
 * @description Define la estructura completa del perfil de reputación de un tenant,
 *              combinando métricas cuantitativas y cualitativas.
 */
export interface ReputationProfile {
  tenant_id: string;
  total_reviews: number;
  avg_quality_rating: number;
  avg_material_rating: number;
  avg_accuracy_rating: number;
  avg_overall_rating: number;
  avg_quote_response_time_minutes: number | null;
  quote_acceptance_rate: number | null;
  avg_production_time_hours: number | null;
  razplot_trust_score: number;
  updated_at: string;
  badges: string[]; // Un array de slugs de insignias, ej: ['master_of_speed', 'seal_of_precision']
}

/**
 * @interface FullPublicTenantProfile
 * @description Combina el perfil público y el de reputación en un único objeto,
 *              representando todo lo que un cliente potencial vería.
 */
export interface FullPublicTenantProfile extends PublicProfile, ReputationProfile {}


/**
 * @class TenantsService
 * @description Provee la lógica de negocio para gestionar los datos públicos de los tenants (asociados).
 *              Sus métodos están diseñados para ser consumidos por endpoints públicos y están optimizados
 *              para la lectura rápida de perfiles y datos de reputación.
 */
@Injectable()
export class TenantsService {
  private readonly supabase = supabaseService.client;

  /**
   * @summary Obtiene el perfil público básico de un tenant.
   * @description Consulta la tabla 'tenants' para obtener información descriptiva
   *              como el nombre, descripción e imagen de perfil.
   * @param {string} tenantId - El UUID del tenant a consultar.
   * @throws {NotFoundException} Si el tenant con el ID proporcionado no existe.
   * @returns {Promise<PublicProfile>} El perfil público del tenant.
   */
  async findPublicProfile(tenantId: string): Promise<PublicProfile> {
    const { data: tenant, error } = await this.supabase
      .from('tenants')
      .select('id, name, description, profile_image_url') // Seleccionar solo los campos públicos
      .eq('id', tenantId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new InternalServerErrorException(`Error al obtener el perfil público: ${error.message}`);
    }

    if (!tenant) {
      throw new NotFoundException(`El asociado con ID "${tenantId}" no fue encontrado.`);
    }

    return tenant;
  }

  /**
   * @summary Obtiene el perfil de reputación completo de un tenant.
   * @description Consulta la tabla desnormalizada 'tenant_reputation_metrics' y la une con las
   *              insignias ganadas para construir un perfil de reputación listo para ser consumido.
   * @param {string} tenantId - El UUID del tenant.
   * @throws {NotFoundException} Si no se encuentran métricas de reputación para el tenant.
   * @returns {Promise<ReputationProfile>} El perfil de reputación del tenant.
   */
  async findReputationProfile(tenantId: string): Promise<ReputationProfile> {
    // Usamos Promise.all para ejecutar ambas consultas a la base de datos en paralelo,
    // lo cual es más eficiente que hacerlas secuencialmente.
    const [metricsResult, badgesResult] = await Promise.all([
      // Consulta 1: Obtener métricas
      this.supabase
        .from('tenant_reputation_metrics')
        .select('*')
        .eq('tenant_id', tenantId)
        .single(),

      // Consulta 2: Obtener insignias
      this.supabase
        .from('tenant_badges')
        .select('badge_slug') // Asumiendo que la tabla tiene una columna 'badge_slug'
        .eq('tenant_id', tenantId),
    ]);

    const { data: metrics, error: metricsError } = metricsResult;
    const { data: badges, error: badgesError } = badgesResult;

    if (metricsError && metricsError.code !== 'PGRST116') {
      throw new InternalServerErrorException(`Error al obtener las métricas de reputación: ${metricsError.message}`);
    }

    if (!metrics) {
      throw new NotFoundException(`El perfil de reputación para el asociado con ID "${tenantId}" no fue encontrado.`);
    }

    if (badgesError) {
      // No lanzamos un error, pero lo registramos. Un fallo al obtener insignias no debe romper la petición.
      console.error(`Error al obtener las insignias para el tenant ${tenantId}: ${badgesError.message}`);
    }

    // Combinar los resultados en el objeto de respuesta final.
    const reputationProfile: ReputationProfile = {
      ...metrics,
      badges: badges ? badges.map(b => b.badge_slug) : [],
    };

    return reputationProfile;
  }

  /**
   * @summary Obtiene el perfil público completo de un tenant (información + reputación).
   * @description Un método holístico que combina 'findPublicProfile' y 'findReputationProfile'
   *              en una sola llamada para una máxima eficiencia desde el frontend.
   * @param {string} tenantId - El UUID del tenant a consultar.
   * @returns {Promise<FullPublicTenantProfile>} El objeto completo que combina ambos perfiles.
   */
  async findFullPublicProfile(tenantId: string): Promise<FullPublicTenantProfile> {
      const [publicProfile, reputationProfile] = await Promise.all([
          this.findPublicProfile(tenantId),
          this.findReputationProfile(tenantId)
      ]);

      // Combinamos los resultados de ambas funciones en un solo objeto de respuesta.
      return {
          ...publicProfile,
          ...reputationProfile
      };
  }
}
