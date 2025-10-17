import { Controller, Get, Param, ParseUUIDPipe, NotFoundException } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { FullPublicTenantProfile } from './tenants.service'; // Importamos la interfaz combinada

/**
 * @class TenantsController
 * @description Controlador para gestionar los endpoints públicos relacionados con los tenants (asociados).
 *              Proporciona acceso de solo lectura a la información pública de los perfiles y a los
 *              datos de reputación calculados.
 */
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  /**
   * @summary Obtiene el perfil público completo de un tenant específico.
   * @description Este es el endpoint principal para que los frontends (como 'public-website')
   *              obtengan toda la información necesaria para mostrar la página de perfil de un asociado,
   *              incluyendo sus datos descriptivos y su perfil de reputación completo (Trust Score, insignias, etc.).
   *              Realiza una llamada al método holístico 'findFullPublicProfile' del servicio.
   * @route GET /api/tenants/:id/profile
   * @param {string} id - El UUID del tenant (asociado) a consultar.
   * @throws {NotFoundException} Si no se encuentra ningún tenant o perfil de reputación con el ID proporcionado.
   * @returns {Promise<FullPublicTenantProfile>} Un objeto que combina el perfil público y el de reputación.
   */
  @Get(':id/profile')
  async findFullPublicProfile(@Param('id', ParseUUIDPipe) id: string): Promise<FullPublicTenantProfile> {
    const profile = await this.tenantsService.findFullPublicProfile(id);
    if (!profile) {
      // Aunque el servicio ya lanza NotFound, una doble capa de protección en el controlador es una buena práctica.
      throw new NotFoundException(`No se pudo encontrar el perfil completo para el asociado con ID "${id}".`);
    }
    return profile;
  }

  // En el futuro, se podrían añadir más endpoints públicos aquí, como:
  // @Get()
  // findAllPublicTenants(@Query() queryParams: ListTenantsDto) {
  //   // Lógica para listar y filtrar todos los tenants públicos para una página de búsqueda.
  // }
}
