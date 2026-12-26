import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage, isLiveFirebaseConfigured } from './firebaseConfig';

export interface UploadImageResult {
  downloadUrl: string;
  storagePath: string;
}

class FirebaseStorageService {
  private readonly MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

  private async uploadImageToPath(
    storagePath: string,
    fileUriOrBlob: string | Blob,
    onProgress?: (progressPercent: number) => void
  ): Promise<UploadImageResult> {
    if (!isLiveFirebaseConfigured()) {
      throw new Error(
        'Firebase Storage is not configured. Check your .env EXPO_PUBLIC_FIREBASE_* values.'
      );
    }

    let blob: Blob;
    if (typeof fileUriOrBlob === 'string') {
      const res = await fetch(fileUriOrBlob);
      if (!res.ok) {
        throw new Error(`Could not read image file (status ${res.status}).`);
      }
      blob = await res.blob();
    } else {
      blob = fileUriOrBlob;
    }

    const contentType = blob.type || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      throw new Error('Invalid file type. Please select an image file.');
    }

    if (blob.size > this.MAX_SIZE_BYTES) {
      throw new Error('Image size exceeds the 5 MB limit. Please choose a smaller photo.');
    }

    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, blob, { contentType });

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        snapshot => {
          if (snapshot.totalBytes > 0 && onProgress) {
            const progress = Math.round(
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100
            );
            onProgress(progress);
          }
        },
        error => {
          const message =
            error.code === 'storage/unauthorized'
              ? 'Permission denied. Please sign in and verify Firebase Storage rules.'
              : error.message || 'Image upload failed.';
          reject(new Error(message));
        },
        async () => {
          try {
            const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
            resolve({ downloadUrl, storagePath });
          } catch (err: any) {
            reject(new Error(err?.message || 'Could not retrieve uploaded image URL.'));
          }
        }
      );
    });
  }

  async uploadCropImage(
    farmerId: string,
    fileUriOrBlob: string | Blob,
    filename: string,
    onProgress?: (progressPercent: number) => void
  ): Promise<UploadImageResult> {
    if (!farmerId) {
      throw new Error('You must be signed in to upload crop images.');
    }
    const cleanFilename = `${Date.now()}_${filename.replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const storagePath = `crops/${farmerId}/${cleanFilename}`;
    return this.uploadImageToPath(storagePath, fileUriOrBlob, onProgress);
  }

  async uploadAvatar(
    userId: string,
    fileUriOrBlob: string | Blob,
    filename: string,
    onProgress?: (progressPercent: number) => void
  ): Promise<string> {
    if (!userId) {
      throw new Error('You must be signed in to upload a profile photo.');
    }
    const cleanFilename = `${Date.now()}_${filename.replace(/[^a-zA-Z0-9._-]/g, '')}`;
    const storagePath = `avatars/${userId}/${cleanFilename}`;
    const res = await this.uploadImageToPath(storagePath, fileUriOrBlob, onProgress);
    return res.downloadUrl;
  }
}

export const firebaseStorageService = new FirebaseStorageService();
