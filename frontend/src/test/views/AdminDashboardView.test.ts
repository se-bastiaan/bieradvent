import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import AdminDashboardView from '@/views/AdminDashboardView.vue';
import { useBeersStore } from '@/stores/beers';
import { useAuthStore } from '@/stores/auth';
import { useReviewsStore } from '@/stores/reviews';
import { mockBeers, mockUsers } from '../mocks/testData';

describe('AdminDashboardView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function mountView() {
    const authStore = useAuthStore();
    authStore.user = mockUsers.admin;

    const beersStore = useBeersStore();
    beersStore.beers = [{ ...mockBeers[0] }, { ...mockBeers[1] }];
    vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();

    const reviewsStore = useReviewsStore();
    vi.spyOn(reviewsStore, 'fetchAllReviews').mockResolvedValue();
    vi.spyOn(authStore, 'fetchParticipants').mockResolvedValue();

    return mount(AdminDashboardView, {
      global: {
        stubs: {
          'router-link': {
            props: ['to'],
            template: '<a :href="to"><slot /></a>',
          },
        },
      },
    });
  }

  it('renders the "Nieuw bier toevoegen" button linking to /admin/bier/nieuw', () => {
    const wrapper = mountView();
    const addLink = wrapper.find('a[href="/admin/bier/nieuw"]');
    expect(addLink.exists()).toBe(true);
    expect(addLink.text()).toContain('Nieuw bier toevoegen');
  });

  it('renders a delete button for each beer in the table', () => {
    const wrapper = mountView();
    const deleteButtons = wrapper.findAll('button[title="Bier verwijderen"]');
    expect(deleteButtons.length).toBe(2);
  });

  it('triggers deleteBeer when confirmed via the delete modal', async () => {
    const wrapper = mountView();
    const beersStore = useBeersStore();
    const deleteSpy = vi.spyOn(beersStore, 'deleteBeer').mockResolvedValue(true);

    // Mock native showModal and close on HTMLDialogElement if not implemented in happy-dom
    const dialog = wrapper.find('dialog').element as HTMLDialogElement;
    dialog.showModal = vi.fn();
    dialog.close = vi.fn();

    // Click delete button for first beer
    const firstDeleteBtn = wrapper.findAll('button[title="Bier verwijderen"]')[0];
    await firstDeleteBtn.trigger('click');

    expect(dialog.showModal).toHaveBeenCalled();

    // Confirm deletion inside modal
    const confirmBtn = wrapper.find('dialog button.btn-error');
    expect(confirmBtn.exists()).toBe(true);
    await confirmBtn.trigger('click');

    expect(deleteSpy).toHaveBeenCalledWith(mockBeers[0].id);
  });

  it('closes modal and shows beerErrorMsg when deleteBeer fails', async () => {
    const wrapper = mountView();
    const beersStore = useBeersStore();
    vi.spyOn(beersStore, 'deleteBeer').mockRejectedValue(new Error('Verwijderen mislukt'));

    const dialog = wrapper.find('dialog').element as HTMLDialogElement;
    dialog.showModal = vi.fn();
    dialog.close = vi.fn();

    await wrapper.findAll('button[title="Bier verwijderen"]')[0].trigger('click');
    await wrapper.find('dialog button.btn-error').trigger('click');
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Verwijderen mislukt');
  });

  it('supports creating and deleting participants in the users tab', async () => {
    const authStore = useAuthStore();
    authStore.participants = [{ ...mockUsers.user1 }];
    const createSpy = vi.spyOn(authStore, 'createParticipant').mockResolvedValue(mockUsers.user2);
    const deleteSpy = vi.spyOn(authStore, 'deleteParticipant').mockResolvedValue(true);

    const wrapper = mountView();
    for (const d of wrapper.findAll('dialog')) {
      (d.element as HTMLDialogElement).showModal = vi.fn();
      (d.element as HTMLDialogElement).close = vi.fn();
    }

    // Switch to participants tab
    const usersTab = wrapper.findAll('button[role="tab"]')[1];
    await usersTab.trigger('click');

    await wrapper.find('input[type="text"]').setValue('Nieuwe Proever');
    await wrapper.find('input[type="email"]').setValue('nieuw@example.com');
    await wrapper.find('form').trigger('submit.prevent');

    expect(createSpy).toHaveBeenCalledWith({
      name: 'Nieuwe Proever',
      email: 'nieuw@example.com',
      role: 'user',
    });

    const delUserBtn = wrapper.find('button[title="Verwijder deelnemer"]');
    await delUserBtn.trigger('click');
    const dialogs = wrapper.findAll('dialog');
    await dialogs[1].find('button.btn-error').trigger('click');

    expect(deleteSpy).toHaveBeenCalledWith(mockUsers.user1.id);
  });
});
