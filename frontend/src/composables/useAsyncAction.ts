import { ref } from 'vue';
import { getErrorMessage } from '../services/api';

// Yükleniyor durumu ve hata mesajı yönetimiyle asenkron işlem çalıştırır
export function useAsyncAction() {
  const yukleniyor = ref(false);
  const hata = ref('');

  async function calistir(
    islem: () => Promise<void>,
    hataYakalayici?: (mesaj: string) => void
  ): Promise<void> {
    yukleniyor.value = true;
    hata.value = '';
    try {
      await islem();
    } catch (err) {
      const mesaj = getErrorMessage(err);
      if (hataYakalayici) {
        hataYakalayici(mesaj);
      } else {
        hata.value = mesaj;
      }
    } finally {
      yukleniyor.value = false;
    }
  }

  return { yukleniyor, hata, calistir };
}
