// libs/shared/ui/src/lib/file-uploader.tsx (ejemplo conceptual)
import React, { useState } from 'react';

export function FileUploader() {
  const [status, setStatus] = useState('Idle');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus('Requesting URL...');
    // 1. Pedimos la URL segura a nuestro backend
    const response = await fetch('/api/files/upload-url', { // Asumiendo que la API está en el mismo dominio
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName: file.name, contentType: file.type }),
    });
    const { url, key } = await response.json();

    setStatus('Uploading...');
    // 2. Subimos el archivo directamente a S3
    const uploadResponse = await fetch(url, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    });

    if (uploadResponse.ok) {
      setStatus(`Success! File key: ${key}`);
    } else {
      setStatus('Upload failed.');
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} />
      <p>Status: {status}</p>
    </div>
  );
}
