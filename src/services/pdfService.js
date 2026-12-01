// PDF Reader Service
import * as FileSystem from 'expo-file-system';

/**
 * Reads a local file and converts it into a Base64 string.
 * This is used to package the PDF file so it can be sent directly to Gemini as inline data.
 * 
 * @param {string} fileUri - The local URI of the PDF file (from document picker).
 * @returns {Promise<string>} Base64 encoded string of the file.
 */
export const convertPdfToBase64 = async (fileUri) => {
  try {
    if (!fileUri) {
      throw new Error('No file URI provided.');
    }
    
    // Read the file as a base64 string
    const base64Content = await FileSystem.readAsStringAsync(fileUri, {
      encoding: 'base64',
    });
    
    return base64Content;
  } catch (error) {
    console.error('Error reading PDF file as base64 in pdfService:', error);
    throw new Error('Failed to read PDF file. Make sure you selected a valid document.');
  }
};
