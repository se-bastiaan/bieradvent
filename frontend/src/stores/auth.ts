import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { pb } from '@/services/pocketbase';
import type { User } from '@/services/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string>('');
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // Admin participant management
  const participants = ref<User[]>([]);
  const loadingParticipants = ref<boolean>(false);

  const isAuthenticated = computed(() => !!user.value && pb.authStore.isValid);
  const isAdmin = computed(() => user.value?.role === 'admin');

  function init() {
    if (pb.authStore.isValid && pb.authStore.record) {
      const rec = pb.authStore.record;
      user.value = {
        id: rec.id,
        email: rec.email || '',
        name: rec.name || (rec.email ? rec.email.split('@')[0] : 'Gebruiker'),
        avatar: rec.avatar,
        role: (rec.role as any) || 'user',
        created: rec.created,
        updated: rec.updated,
      };
      token.value = pb.authStore.token;
    } else {
      user.value = null;
      token.value = '';
    }

    pb.authStore.onChange((newToken, newRecord) => {
      token.value = newToken;
      if (newRecord) {
        user.value = {
          id: newRecord.id,
          email: newRecord.email || '',
          name:
            (newRecord as any).name ||
            ((newRecord as any).email ? (newRecord as any).email.split('@')[0] : 'Gebruiker'),
          avatar: (newRecord as any).avatar,
          role: ((newRecord as any).role as any) || 'user',
        };
      } else {
        user.value = null;
      }
    });
  }

  async function login(email: string, pass: string) {
    loading.value = true;
    error.value = null;
    try {
      const authData = await pb.collection('users').authWithPassword(email, pass);
      const rec = authData.record;
      user.value = {
        id: rec.id,
        email: rec.email || '',
        name: (rec as any).name || email.split('@')[0],
        avatar: (rec as any).avatar,
        role: ((rec as any).role as any) || 'user',
      };
      token.value = authData.token;
      return true;
    } catch (err: any) {
      console.error('Login error:', err);
      error.value = err.message || 'Ongeldige inloggegevens. Controleer e-mail en wachtwoord.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  function generatePassword(length: number = 16): string {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~";
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);

    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset[array[i] % charset.length];
    }
    return password;
  }

  // Admin function: Create participant account (invite-only)
  async function createParticipant(data: {
    email: string;
    name: string;
    role?: 'admin' | 'user';
  }) {
    if (!isAdmin.value) throw new Error('Alleen beheerders kunnen deelnemers toevoegen.');
    const randomPassword = generatePassword();
    try {
      const created = await pb.collection('users').create<User>({
        email: data.email,
        password: randomPassword,
        passwordConfirm: randomPassword,
        name: data.name,
        role: data.role || 'user',
      });
      participants.value.push(created);
      return created;
    } catch (err: any) {
      console.error('Error creating participant:', err);
      throw err;
    }
  }

  // Admin function: Fetch all participants
  async function fetchParticipants() {
    if (!isAdmin.value) return;
    loadingParticipants.value = true;
    try {
      const records = await pb.collection('users').getFullList<User>({
        sort: '-created',
      });
      participants.value = records;
    } catch (err: any) {
      console.error('Error fetching participants:', err);
    } finally {
      loadingParticipants.value = false;
    }
  }

  // Admin function: Delete participant
  async function deleteParticipant(id: string) {
    if (!isAdmin.value) return false;
    try {
      await pb.collection('users').delete(id);
      participants.value = participants.value.filter((p) => p.id !== id);
      return true;
    } catch (err) {
      console.error('Error deleting participant:', err);
      return false;
    }
  }

  function logout() {
    pb.authStore.clear();
    user.value = null;
    token.value = '';
  }

  return {
    user,
    token,
    loading,
    error,
    participants,
    loadingParticipants,
    isAuthenticated,
    isAdmin,
    init,
    login,
    createParticipant,
    fetchParticipants,
    deleteParticipant,
    logout,
  };
});
