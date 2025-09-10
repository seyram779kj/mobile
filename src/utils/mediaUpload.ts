export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export const uploadToS3 = async (
  signedUrl: string,
  fileUri: string,
  fileType: string
): Promise<UploadResult> => {
  try {
    // For React Native, we need to handle file upload differently
    // This assumes fileUri is a local file path
    const response = await fetch(fileUri);
    const blob = await response.blob();

    const uploadResponse = await fetch(signedUrl, {
      method: 'PUT',
      body: blob,
      headers: {
        'Content-Type': fileType,
      },
    });

    if (uploadResponse.ok) {
      // Construct the public URL
      const url = signedUrl.split('?')[0]; // Remove query params to get the object URL
      return { success: true, url };
    } else {
      return { success: false, error: `Upload failed: ${uploadResponse.statusText}` };
    }
  } catch (error) {
    return { success: false, error: `Upload error: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
};

export const getFileInfo = (fileUri: string) => {
  // Extract file name and type from URI
  const fileName = fileUri.split('/').pop() || 'unknown';
  const fileType = fileName.includes('.') ? `image/${fileName.split('.').pop()}` : 'image/jpeg';
  return { fileName, fileType };
};