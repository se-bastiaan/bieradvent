import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import AdminBeerEditView from '@/views/AdminBeerEditView.vue';
import { useBeersStore } from '@/stores/beers';
import { mockBeers } from '../mocks/testData';

const pushMock = vi.fn();
let mockRouteName = 'admin-beer-create';
let mockParams = { id: 'nieuw' };

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: pushMock }),
  useRoute: () => ({ name: mockRouteName, params: mockParams }),
}));

describe('AdminBeerEditView.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    pushMock.mockClear();
    mockRouteName = 'admin-beer-create';
    mockParams = { id: 'nieuw' };
  });

  function mountView() {
    const beersStore = useBeersStore();
    beersStore.beers = [{ ...mockBeers[0] }];
    vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();

    return mount(AdminBeerEditView, {
      global: {
        stubs: {
          'router-link': {
            props: ['to'],
            template: '<a :href="to"><slot /></a>',
          },
          WysiwygEditor: {
            props: ['modelValue'],
            template: '<div class="wysiwyg-stub" />',
          },
        },
      },
    });
  }

  it('renders in create mode when route is admin-beer-create', async () => {
    const wrapper = mountView();
    // Allow onMounted to run
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Nieuw Advent Bier Toevoegen');
    expect(wrapper.find('button[type="submit"]').text()).toContain('Bier Toevoegen');
  });

  it('calls createBeer on form submit in create mode', async () => {
    const beersStore = useBeersStore();
    const createSpy = vi.spyOn(beersStore, 'createBeer').mockResolvedValue(mockBeers[0]);

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    // Fill form
    // Name
    const nameInput = wrapper.find('input[placeholder*="Winter Warmte"]');
    await nameInput.setValue('Winter Egel Blond');
    // Brewery
    const breweryInput = wrapper.find('input[placeholder*="Brouwerij De Molen"]');
    await breweryInput.setValue('Egelbrouwerij');
    // Style
    const styleInput = wrapper.find('input[placeholder*="Kruidige Tripel"]');
    await styleInput.setValue('Blond');

    await wrapper.find('form').trigger('submit.prevent');

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Winter Egel Blond',
        brewery: 'Egelbrouwerij',
        style: 'Blond',
      }),
    );
  });

  it('renders in edit mode and shows delete button for existing beer', async () => {
    mockRouteName = 'admin-beer-edit';
    mockParams = { id: 'beer_01' };

    const beersStore = useBeersStore();
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue(mockBeers[0]);

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain(`Bewerken: ${mockBeers[0].name}`);
    const deleteBtn = wrapper.find('button.btn-error');
    expect(deleteBtn.exists()).toBe(true);
    expect(deleteBtn.text()).toContain('Bier Verwijderen');
  });

  it('preserves null image_focus on save for existing beer when untouched', async () => {
    mockRouteName = 'admin-beer-edit';
    mockParams = { id: 'beer_01' };

    const beersStore = useBeersStore();
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue({ ...mockBeers[0], image_focus: null });
    const updateSpy = vi.spyOn(beersStore, 'updateBeer').mockResolvedValue(mockBeers[0]);

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    await wrapper.find('form').trigger('submit.prevent');

    expect(updateSpy).toHaveBeenCalledWith(
      'beer_01',
      expect.objectContaining({
        image_focus: null,
      }),
    );
  });

  it('clamps EBC input between 0 and 120 on blur and submit', async () => {
    const beersStore = useBeersStore();
    const createSpy = vi.spyOn(beersStore, 'createBeer').mockResolvedValue(mockBeers[0]);

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    const ebcInput = wrapper.find('input[min="0"][max="120"]');
    expect(ebcInput.exists()).toBe(true);

    await ebcInput.setValue('250');
    await ebcInput.trigger('blur');
    expect((ebcInput.element as HTMLInputElement).value).toBe('120');

    await ebcInput.setValue('-15');
    await wrapper.find('form').trigger('submit.prevent');

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        ebc: 0,
      }),
    );
  });
});
