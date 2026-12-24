import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import DateSimulatorBar from '@/components/DateSimulatorBar.vue';
import { useBeersStore } from '@/stores/beers';
import { brandConfig } from '@/services/brand';
import { mockBeers } from '../mocks/testData';

const routeMock = { path: '/' };
vi.mock('vue-router', () => ({
  useRoute: () => routeMock,
}));

describe('DateSimulatorBar.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function mountComponent() {
    return mount(DateSimulatorBar);
  }

  it('renders presets, Live button, and date input', () => {
    const wrapper = mountComponent();
    expect(wrapper.text()).toContain('Advent Test Simulator');
    expect(wrapper.text()).toContain('Live');
    expect(wrapper.text()).toContain('1 Nov');
    expect(wrapper.text()).toContain('5 Dec');
    expect(wrapper.find('input[type="date"]').exists()).toBe(true);
  });

  it('sets preset date when preset button is clicked', async () => {
    const beersStore = useBeersStore();
    const wrapper = mountComponent();

    const buttons = wrapper.findAll('button');
    const dec5Button = buttons.find((b) => b.text() === '5 Dec');
    expect(dec5Button).toBeDefined();

    await dec5Button!.trigger('click');
    expect(beersStore.isSimulationActive).toBe(true);
    expect(beersStore.simulatedDate).toBe('2026-12-05');
  });

  it('resets simulation to live mode when Live button is clicked', async () => {
    const beersStore = useBeersStore();
    beersStore.setSimulatedDate('2026-12-12');
    expect(beersStore.isSimulationActive).toBe(true);

    const wrapper = mountComponent();
    const liveButton = wrapper.findAll('button').find((b) => b.text() === 'Live');
    expect(liveButton).toBeDefined();

    await liveButton!.trigger('click');
    expect(beersStore.isSimulationActive).toBe(false);
    expect(wrapper.text()).toContain('(Live)');
  });

  it('updates simulated date on input change', async () => {
    const beersStore = useBeersStore();
    const wrapper = mountComponent();

    const dateInput = wrapper.find('input[type="date"]');
    await dateInput.setValue('2026-12-20');
    await dateInput.trigger('change');

    expect(beersStore.simulatedDate).toBe('2026-12-20');
    expect(beersStore.isSimulationActive).toBe(true);
  });

  it('renders Forceer Wrapped in DEV mode and toggles it', async () => {
    const beersStore = useBeersStore();
    const wrapper = mountComponent();

    const forceBtn = wrapper.findAll('button').find((b) => b.text().includes('Forceer Wrapped'));
    expect(forceBtn).toBeDefined();

    await forceBtn!.trigger('click');
    expect(beersStore.forceWrapped).toBe(true);
  });

  it('hides Forceer Wrapped and disables store toggles when wrapped is disabled in brandConfig', () => {
    brandConfig.wrapped = false;
    try {
      const beersStore = useBeersStore();
      const wrapper = mountComponent();

      const forceBtn = wrapper.findAll('button').find((b) => b.text().includes('Forceer Wrapped'));
      expect(forceBtn).toBeUndefined();

      beersStore.setForceWrapped(true);
      expect(beersStore.forceWrapped).toBe(false);
      beersStore.toggleForceWrapped();
      expect(beersStore.forceWrapped).toBe(false);
    } finally {
      brandConfig.wrapped = true;
    }
  });

  it('shows unlocked doors relative to the known beer count', async () => {
    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.slice(0, 12);
    beersStore.setSimulatedDate('2026-12-05');

    const wrapper = mountComponent();
    expect(wrapper.text()).toContain('(5/12 deuren ontgrendeld)');

    beersStore.beers = [
      ...mockBeers,
      { ...mockBeers[23], id: 'beer_25', unlock_date: '2026-12-25' },
    ];
    await wrapper.vm.$nextTick();
    expect(wrapper.text()).toContain('(5/25 deuren ontgrendeld)');
  });
});
