import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import AdventCountdown from '@/components/AdventCountdown.vue';
import { useBeersStore } from '@/stores/beers';
import { mockBeers } from '../mocks/testData';

describe('AdventCountdown.vue', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('uses known beer count and actual day numbers for locked doors preview', () => {
    const beersStore = useBeersStore();
    beersStore.beers = mockBeers.slice(0, 12);

    const wrapper = mount(AdventCountdown);
    expect(wrapper.text()).toContain('12 handgekozen speciaalbieren wachten op jou.');
    expect(wrapper.text()).toContain('12 speciaalbieren');
    expect(wrapper.text()).toContain('12 deurtjes — nog op slot');
    expect(wrapper.findAll('.door-locked')).toHaveLength(12);
  });

  it('uses singular Dutch copy when only 1 beer is known', () => {
    const beersStore = useBeersStore();
    beersStore.beers = [mockBeers[0]];

    const wrapper = mount(AdventCountdown);
    expect(wrapper.text()).toContain('1 handgekozen speciaalbier wacht op jou.');
    expect(wrapper.text()).toContain('1 speciaalbier');
    expect(wrapper.text()).toContain('1 deurtje — nog op slot');
    expect(wrapper.findAll('.door-locked')).toHaveLength(1);
  });

  it('falls back to count-free copy and hides the locked doors grid when 0 beers exist', () => {
    const beersStore = useBeersStore();
    beersStore.beers = [];

    const wrapper = mount(AdventCountdown);
    expect(wrapper.text()).toContain('Handgekozen speciaalbieren wachten op jou.');
    expect(wrapper.text()).not.toMatch(/\b24\b/);
    expect(wrapper.text()).not.toContain('deurtjes — nog op slot');
    expect(wrapper.findAll('.door-locked')).toHaveLength(0);
  });
});
