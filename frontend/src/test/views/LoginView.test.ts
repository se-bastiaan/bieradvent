import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import LoginView from '@/views/LoginView.vue';
import { useAuthStore } from '@/stores/auth';

const pushMock = vi.fn();
let mockQuery: Record<string, string> = {};

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock }),
  useRoute: () => ({ query: mockQuery }),
}));

describe('LoginView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pushMock.mockClear();
    mockQuery = {};
  });

  it('renders Step 1 (email input) initially', () => {
    const wrapper = mount(LoginView);
    expect(wrapper.text()).toContain('Log in met een eenmalige verificatiecode');
    const input = wrapper.find('input[type="email"]');
    expect(input.exists()).toBe(true);
    expect(wrapper.find('button[type="submit"]').text()).toBe('Inlogcode sturen');
  });

  it('shows error if an invalid email is submitted', async () => {
    const wrapper = mount(LoginView);
    const input = wrapper.find('input[type="email"]');
    await input.setValue('not-an-email');

    await wrapper.find('form').trigger('submit.prevent');

    expect(wrapper.text()).toContain('Vul een geldig e-mailadres in.');
  });

  it('progresses to Step 2 upon sending OTP successfully', async () => {
    const authStore = useAuthStore();
    vi.spyOn(authStore, 'sendOTP').mockResolvedValue('otp-12345');

    const wrapper = mount(LoginView);
    const input = wrapper.find('input[type="email"]');
    await input.setValue('proever@example.com');

    await wrapper.find('form').trigger('submit.prevent');

    expect(authStore.sendOTP).toHaveBeenCalledWith('proever@example.com');
    expect(wrapper.text()).toContain('Voer je verificatiecode in');
    expect(wrapper.text()).toContain('proever@example.com');
    expect(wrapper.find('input[inputmode="numeric"]').exists()).toBe(true);
  });

  it('verifies code and redirects user on successful authentication', async () => {
    const authStore = useAuthStore();
    vi.spyOn(authStore, 'sendOTP').mockResolvedValue('otp-12345');
    vi.spyOn(authStore, 'verifyOTP').mockResolvedValue(true);

    const wrapper = mount(LoginView);
    await wrapper.find('input[type="email"]').setValue('proever@example.com');
    await wrapper.find('form').trigger('submit.prevent');

    const codeInput = wrapper.find('input[inputmode="numeric"]');
    await codeInput.setValue('12345678');
    // input handler triggers auto-submit on 8 digits
    await codeInput.trigger('input');

    expect(authStore.verifyOTP).toHaveBeenCalledWith('otp-12345', '12345678');
    expect(pushMock).toHaveBeenCalledWith('/');
  });

  it('redirects to redirect query param if present', async () => {
    mockQuery = { redirect: '/beer/beer_05' };
    const authStore = useAuthStore();
    vi.spyOn(authStore, 'sendOTP').mockResolvedValue('otp-12345');
    vi.spyOn(authStore, 'verifyOTP').mockResolvedValue(true);

    const wrapper = mount(LoginView);
    await wrapper.find('input[type="email"]').setValue('proever@example.com');
    await wrapper.find('form').trigger('submit.prevent');

    const codeInput = wrapper.find('input[inputmode="numeric"]');
    await codeInput.setValue('87654321');
    await codeInput.trigger('input');

    expect(pushMock).toHaveBeenCalledWith('/beer/beer_05');
  });

  it('returns to email input when clicking "Ander e-mailadres"', async () => {
    const authStore = useAuthStore();
    vi.spyOn(authStore, 'sendOTP').mockResolvedValue('otp-12345');

    const wrapper = mount(LoginView);
    await wrapper.find('input[type="email"]').setValue('proever@example.com');
    await wrapper.find('form').trigger('submit.prevent');

    const backButton = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Ander e-mailadres'));
    expect(backButton).toBeDefined();
    await backButton?.trigger('click');

    expect(wrapper.find('input[type="email"]').exists()).toBe(true);
  });

  it('redirects immediately if already authenticated on mount', () => {
    const authStore = useAuthStore();
    authStore.user = { id: 'u1', email: 'test@example.com', name: 'Tester', role: 'user' };
    vi.spyOn(authStore, 'isAuthenticated', 'get').mockReturnValue(true);

    mount(LoginView);
    expect(pushMock).toHaveBeenCalledWith('/');
  });
});
