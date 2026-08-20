import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { ClientResponseError } from 'pocketbase';
import { pb } from '@/services/pocketbase';
import type { User } from '@/services/types';

function mapUser(rec: {
  id: string;
  email?: string;
  name?: string;
  avatar?: string;
  role?: string;
  created?: string;
  updated?: string;
}): User {
  return {
    id: rec.id,
    email: rec.email || '',
    name: rec.name || (rec.email ? rec.email.split('@')[0] : 'Gebruiker'),
    avatar: rec.avatar,
    role: rec.role === 'admin' ? 'admin' : 'user',
    created: rec.created,
    updated: rec.updated,
  };
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string>('');
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);
  const changePasswordModalOpen = ref(false);
  const knownCurrentPassword = ref('');

  // Admin participant management
  const participants = ref<User[]>([]);
  const loadingParticipants = ref<boolean>(false);

  const isAuthenticated = computed(() => !!user.value && pb.authStore.isValid);
  const isAdmin = computed(() => user.value?.role === 'admin');
  const mustChangePassword = computed(() => {
    if (!isAuthenticated.value || !user.value?.created || !user.value?.updated) {
      return false;
    }
    return user.value.created === user.value.updated;
  });
  const canSkipCurrentPassword = computed(
    () => mustChangePassword.value && knownCurrentPassword.value.length > 0,
  );

  function init() {
    if (pb.authStore.isValid && pb.authStore.record) {
      user.value = mapUser(pb.authStore.record);
      token.value = pb.authStore.token;
    } else {
      user.value = null;
      token.value = '';
    }

    pb.authStore.onChange((newToken, newRecord) => {
      token.value = newToken;
      user.value = newRecord ? mapUser(newRecord) : null;
    });
  }

  async function login(email: string, pass: string) {
    loading.value = true;
    error.value = null;
    try {
      const authData = await pb.collection('users').authWithPassword(email, pass);
      user.value = mapUser(authData.record);
      token.value = authData.token;
      if (user.value.created === user.value.updated) {
        knownCurrentPassword.value = pass;
        changePasswordModalOpen.value = true;
      }
      return true;
    } catch (err: unknown) {
      console.error('Login error:', err);
      error.value =
        err instanceof Error
          ? err.message
          : 'Ongeldige inloggegevens. Controleer e-mail en wachtwoord.';
      return false;
    } finally {
      loading.value = false;
    }
  }

  function openChangePasswordModal() {
    changePasswordModalOpen.value = true;
  }

  function closeChangePasswordModal() {
    if (mustChangePassword.value) return;
    changePasswordModalOpen.value = false;
  }

  async function changePassword(
    newPassword: string,
    passwordConfirm: string,
    oldPassword?: string,
  ) {
    if (!user.value) {
      throw new Error('Je moet ingelogd zijn om je wachtwoord te wijzigen.');
    }

    const currentPassword = oldPassword || knownCurrentPassword.value;
    if (!currentPassword) {
      throw new Error('Vul je huidige wachtwoord in.');
    }

    const email = user.value.email;
    await pb.collection('users').update(user.value.id, {
      oldPassword: currentPassword,
      password: newPassword,
      passwordConfirm,
    });

    // Password changes invalidate existing tokens; re-authenticate with the new password.
    const authData = await pb.collection('users').authWithPassword(email, newPassword);
    user.value = mapUser(authData.record);
    token.value = authData.token;
    knownCurrentPassword.value = '';
    changePasswordModalOpen.value = false;
  }

  function passwordChangeErrorMessage(err: unknown): string {
    if (err instanceof ClientResponseError) {
      const data = err.response?.data as Record<string, { message?: string }> | undefined;
      if (data?.oldPassword?.message) {
        return 'Het huidige wachtwoord is onjuist.';
      }
      if (data?.password?.message) {
        return data.password.message;
      }
      if (data?.passwordConfirm?.message) {
        return 'De nieuwe wachtwoorden komen niet overeen.';
      }
    }
    return err instanceof Error
      ? err.message
      : 'Wachtwoord wijzigen is mislukt. Probeer het opnieuw.';
  }

  function generatePassword(length: number = 16): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~';
    const array = new Uint8Array(length);
    window.crypto.getRandomValues(array);

    let password = '';
    for (let i = 0; i < length; i++) {
      password += charset[array[i] % charset.length];
    }
    return password;
  }

  // Admin function: Create participant account (invite-only)
  async function createParticipant(data: { email: string; name: string; role?: 'admin' | 'user' }) {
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
    changePasswordModalOpen.value = false;
    knownCurrentPassword.value = '';
  }

  return {
    user,
    token,
    loading,
    error,
    changePasswordModalOpen,
    participants,
    loadingParticipants,
    isAuthenticated,
    isAdmin,
    mustChangePassword,
    canSkipCurrentPassword,
    init,
    login,
    openChangePasswordModal,
    closeChangePasswordModal,
    changePassword,
    passwordChangeErrorMessage,
    createParticipant,
    fetchParticipants,
    deleteParticipant,
    logout,
  };
});
