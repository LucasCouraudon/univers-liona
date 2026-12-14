import imageCompression from 'browser-image-compression';

export async function compressArtworkImage(file: File): Promise<File> {
  const options = {
    maxSizeMB: 0.4,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: 'image/webp',
  };

  try {
    const compressedBlob = await imageCompression(file, options);
    const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]/g, '_');
    const fileName = `${Date.now()}-${cleanName}.webp`;
    return new File([compressedBlob], fileName, { type: 'image/webp' });
  } catch (error) {
    console.error('Erreur de compression image :', error);
    return file;
  }
}