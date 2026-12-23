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

  it('shows not-found state when editing a nonexistent beer ID', async () => {
    mockRouteName = 'admin-beer-edit';
    mockParams = { id: 'missing_id' };

    const beersStore = useBeersStore();
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue(null);

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Bier niet gevonden');
    expect(wrapper.find('form.card').exists()).toBe(false);
  });

  it('rejects unsupported MIME types and files over 5 MB on image select', async () => {
    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    const fileInput = wrapper.find('input[type="file"]');
    const badMime = new File(['abc'], 'photo.heic', { type: 'image/heic' });
    Object.defineProperty(fileInput.element, 'files', { value: [badMime], configurable: true });
    await fileInput.trigger('change');
    expect(wrapper.text()).toContain('Alleen PNG, JPEG, WebP en GIF');

    const tooBig = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'huge.png', {
      type: 'image/png',
    });
    Object.defineProperty(fileInput.element, 'files', { value: [tooBig], configurable: true });
    await fileInput.trigger('change');
    expect(wrapper.text()).toContain('maximaal 5 MB');
  });

  it('prevents duplicate create submit during post-create redirect delay and handles delete errors', async () => {
    const beersStore = useBeersStore();
    const createSpy = vi.spyOn(beersStore, 'createBeer').mockResolvedValue(mockBeers[0]);

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    await wrapper.find('form').trigger('submit.prevent');
    await wrapper.find('form').trigger('submit.prevent');
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined();
  });

  it('shows error message when confirmDelete fails in edit mode', async () => {
    mockRouteName = 'admin-beer-edit';
    mockParams = { id: 'beer_01' };

    const beersStore = useBeersStore();
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue(mockBeers[0]);
    vi.spyOn(beersStore, 'deleteBeer').mockRejectedValue(new Error('Delete failed'));

    const wrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    await wrapper.find('button.btn-outline.btn-error').trigger('click');
    await wrapper.find('dialog button.btn-error').trigger('click');
    await new Promise((r) => setTimeout(r, 0));

    expect(wrapper.text()).toContain('Delete failed');
  });

  it('supports toggling the secret bonus beer flag on create and edit', async () => {
    const beersStore = useBeersStore();
    const createSpy = vi.spyOn(beersStore, 'createBeer').mockResolvedValue(mockBeers[0]);

    const createWrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    const toggle = createWrapper.find('input[type="checkbox"].toggle');
    expect(toggle.exists()).toBe(true);
    await toggle.setValue(true);
    await createWrapper.find('form').trigger('submit.prevent');

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        secret: true,
      }),
    );

    mockRouteName = 'admin-beer-edit';
    mockParams = { id: 'beer_01' };
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue({ ...mockBeers[0], secret: true });
    const updateSpy = vi.spyOn(beersStore, 'updateBeer').mockResolvedValue(mockBeers[0]);

    const editWrapper = mountView();
    await new Promise((r) => setTimeout(r, 0));

    const editToggle = editWrapper.find('input[type="checkbox"].toggle');
    expect((editToggle.element as HTMLInputElement).checked).toBe(true);
    await editToggle.setValue(false);
    await editWrapper.find('form').trigger('submit.prevent');

    expect(updateSpy).toHaveBeenCalledWith(
      'beer_01',
      expect.objectContaining({
        secret: false,
      }),
    );
  });

  it('hides ImageFocusPicker when editing a beer without an uploaded image', async () => {
    mockRouteName = 'admin-beer-edit';
    mockParams = { id: 'beer_01' };

    const beersStore = useBeersStore();
    beersStore.beers = [{ ...mockBeers[0], image: '' }];
    vi.spyOn(beersStore, 'fetchBeers').mockResolvedValue();
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue({ ...mockBeers[0], image: '' });

    const withoutImage = mount(AdminBeerEditView, {
      global: {
        stubs: {
          WysiwygEditor: { props: ['modelValue'], template: '<div class="wysiwyg-stub" />' },
          ImageFocusPicker: { template: '<div class="focus-picker-stub" />' },
        },
      },
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(withoutImage.find('.focus-picker-stub').exists()).toBe(false);

    const beerWithImage = {
      ...mockBeers[0],
      collectionId: 'pbc_2021087443',
      collectionName: 'beers',
      image: 'photo.jpg',
    };
    beersStore.beers = [beerWithImage];
    vi.spyOn(beersStore, 'getBeerById').mockResolvedValue(beerWithImage);

    const withImage = mount(AdminBeerEditView, {
      global: {
        stubs: {
          WysiwygEditor: { props: ['modelValue'], template: '<div class="wysiwyg-stub" />' },
          ImageFocusPicker: { template: '<div class="focus-picker-stub" />' },
        },
      },
    });
    await new Promise((r) => setTimeout(r, 0));
    expect(withImage.find('.focus-picker-stub').exists()).toBe(true);
  });
});
