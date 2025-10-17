import { notFound } from 'next/navigation';

// Esta función se ejecuta en el servidor
async function getCampaignData(campaignId: string, tenantHost: string) {
  // Aquí, obtendrías el tenantId a partir del subdominio (tenantHost)
  // y harías una llamada a tu API de NestJS para obtener los detalles de la campaña.
  // GET /api/campaigns/:campaignId
  // Por seguridad, la API debe verificar que el tenant del host coincide con el tenant de la campaña.

  const response = await fetch(`${process.env.API_URL}/campaigns/${campaignId}`);
  if (!response.ok) return null;
  return response.json();
}

export default async function CampaignLandingPage({ params }) {
  const { campaignId } = params;
  // En un entorno de producción, obtendrías el host del request.
  const tenantHost = 'tenant-a.razplot.com'; // Ejemplo

  const campaignData = await getCampaignData(campaignId, tenantHost);

  if (!campaignData) {
    return notFound();
  }

  return (
    <main>
      <h1>{campaignData.name}</h1>
      {/* Renderiza el contenido de la campaña */}
      <div dangerouslySetInnerHTML={{ __html: campaignData.email_body_html }} />

      {/* Aquí iría el formulario de contacto o botón de 'Contratar' */}
      <a href="/contact?service=...">¡Contratar ahora!</a>
    </main>
  );
}
