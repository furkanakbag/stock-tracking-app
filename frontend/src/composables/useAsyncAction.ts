import { ref } from 'vue';
import { getErrorMessage } from '../services/api';

// Yükleniyor durumu ve hata mesajı yönetimiyle asenkron işlem çalıştırır
export function useAsyncAction() {
  const isLoading = ref(false);
  const errorMessage = ref('');

  async function run(
    action: () => Promise<void>,
    onError?: (message: string) => void
  ): Promise<void> {
    isLoading.value = true;
    errorMessage.value = '';
    try {
      await action();
    } catch (err) {
      const message = getErrorMessage(err);
      if (onError) {
        onError(message);
      } else {
        errorMessage.value = message;
      }
    } finally {
      isLoading.value = false;
    }
  }

  return { isLoading, errorMessage, run };
}
